import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApi } from '../src/app.js';
import { ApiError } from '../src/identity.js';
import { database, checkSchema, schemaVersion } from '../src/database.js';
import { capacityForDay } from '../../frontend/src/features/workspace/calculations.js';

let db, api;
before(async () => {
  db = await database({ memory:true });
  api = request(createApi(db, async id => {
    if (!id) throw new ApiError(401,'Sesi diperlukan');
    return {id, name:id, email:id.toLowerCase()+'@example.test'};
  }));
});
after(() => db.close());

async function create() {
  const response = await api.post('/api/businesses').set('Authorization','Rina').send({name:'Dapur Rina'}).expect(201);
  return response.body;
}
function write(state,operation,payload,user='Rina',requestId=crypto.randomUUID()) {
  return api.post('/api/businesses/'+state.id+'/commands').set('Authorization',user).send({revision:state.revision,requestId,operation,payload});
}

test('akses usaha dan undangan hanya untuk identitas yang sesuai', async () => {
  const state = await create();
  await api.get('/api/businesses').expect(401);
  const path = '/api/businesses/'+state.id;
  await api.get(path).set('Authorization','Dewi').expect(403);
  const invite = await api.post(path+'/invites').set('Authorization','Rina').send({email:'sari@example.test',role:'worker'}).expect(201);
  await api.post('/api/invites/accept').set('Authorization','Dewi').send(invite.body).expect(403);
  const accepted = await api.post('/api/invites/accept').set('Authorization','Sari').send(invite.body).expect(200);
  assert.equal(accepted.body.profile.role,'worker');
  assert.equal(accepted.body.data.setup.cash,undefined);
  await api.post('/api/invites/accept').set('Authorization','Sari').send(invite.body).expect(403);
  await write(accepted.body,'setup',{},'Sari').expect(403);
  await write(accepted.body,'deactivate',{userId:'Sari'}).expect(200);
  await api.get(path).set('Authorization','Sari').expect(403);
});

test('dua permintaan serentak pada revisi sama menyimpan satu saja',async () => {
  const state = await create();
  const responses = await Promise.all(['a','b'].map(id=>write(state,'create',{table:'customers',row:{id,name:id,subscription:'Tidak'}})));
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
});

test('health memeriksa migrasi terakhir dan menahan skema lama',async t => {
  const temp = await database({memory:true});
  t.after(()=>temp.close());
  const service = request(createApi(temp,async()=>null));
  const result = await service.get('/api/health').expect(200);
  assert.equal(result.body.schema,schemaVersion);
  await temp.run(q=>q('ALTER TABLE "MemberPreference" DROP CONSTRAINT member_preference_size_valid'));
  await assert.rejects(checkSchema(temp),/product_setup/);
  await service.get('/api/health').expect(503);
});

test('DP draf, cicilan, pelunasan dan refund tercatat sekali setelah konfirmasi',async () => {
  let state = await create();
  const due='2026-01-10';
  const path='/api/businesses/'+state.id;
  const save = async (op,input) => { state=(await write(state,op,input).expect(200)).body; };
  const report = async () => (await api.get(path+'/reports').set('Authorization','Rina').query({from:due,to:due}).expect(200)).body;
  await save('setup',{...state.data.setup,portions:60,cash:0});
  await save('create',{table:'customers',row:{id:'c',name:'Pelanggan',subscription:'Tidak'}});
  await save('create',{table:'ingredients',row:{id:'i',name:'Beras',price:10,stock:3000,unit:'g'}});
  await save('create',{table:'menus',row:{id:'m',name:'Nasi',price:25000,wholeBatch:false,batchSize:1,bufferPercent:0,ingredients:[{id:'i',quantity:100,yieldPercent:100}]}});
  await save('create',{table:'orders',row:{id:'o',name:'Acara',customerId:'c',menuId:'m',portions:10,due}});
  const pay=(id,kind,amount)=>({id:'o',payment:{id,kind,amount,due,method:'Tunai'}});
  const dp=pay('dp','DP',100000);
  await write(state,'pay',pay('x','Cicilan',1)).expect(422);
  await write(state,'pay',pay('x','DP',250001)).expect(422);
  await write(state,'pay',{id:'o',payment:{...dp.payment,due:'2099-01-01'}}).expect(422);
  const prior=state, key=crypto.randomUUID();
  for(let i=0;i<2;i++) state=(await write(prior,'pay',dp,'Rina',key).expect(200)).body;
  assert.equal(state.revision,prior.revision+1);
  assert.equal(state.data.payments[0].payerId,'c');
  assert.equal(state.data.orders[0].invoice,undefined);
  assert.equal((await report()).net,100000);
  assert.equal((await report()).receivables,0);
  assert.equal((await db.run(q=>q('SELECT id FROM "Invoice" WHERE "businessId"=$1',[state.id]))).length,0);
  await write(state,'pay',pay('dp','DP',5000)).expect(422);
  await write(state,'orderStatus',{id:'o',status:'Dibatalkan'}).expect(422);
  await write(state,'revise',{id:'o',revision:{due,portions:1,payerId:'',notes:'',variations:{}}}).expect(422);
  const plan={schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0},start:due+'T07:00',end:due+'T08:00',deadline:due+'T09:00',extra:50000,assignee:'Rina',equipment:'Kompor'};
  await save('offer',{id:'o',plan});
  await save('confirm',{ids:['o'],approved:true});
  state=(await api.get(path).set('Authorization','Rina').expect(200)).body;
  assert.equal(state.data.payments.length,1);
  assert.equal(state.data.orders[0].invoice,250000);
  assert.equal(capacityForDay(state.data,due).remaining,50);
  assert.equal((await report()).receivables,150000);
  assert.equal((await report()).net,100000);
  await write(state,'pay',pay('l','Pelunasan',1)).expect(422);
  await save('pay',pay('c','Cicilan',50000));
  await save('pay',pay('l','Pelunasan',100000));
  assert.equal((await report()).receivables,0);
  await save('refund',{id:'o',payment:{id:'r',due,amount:15000,reason:'Koreksi'}});
  const summary=await report();
  assert.equal(summary.net,235000);
  assert.equal(summary.receivables,15000);
});

test('reservasi atomik, hasil masak, pembayaran, refund dan laporan',async () => {
  let state = await create();
  const due='2027-02-12';
  async function commit(operation,payload) {
    const response=await write(state,operation,payload);
    assert.equal(response.status,200,JSON.stringify(response.body));
    state=response.body;
  }
  await commit('setup',{...state.data.setup,portions:40,cash:500000});
  await commit('create',{table:'customers',row:{id:'c',name:'Budi',subscription:'Tidak'}});
  await commit('create',{table:'ingredients',row:{id:'rice',name:'Beras',unit:'g',price:10,stock:500}});
  await commit('create',{table:'menus',row:{id:'m',name:'Nasi',price:5000,wholeBatch:false,batchSize:1,bufferPercent:0,ingredients:[{id:'rice',quantity:100,yieldPercent:100}]}});
  const plan={schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0},start:due+'T07:00',end:due+'T08:00',deadline:due+'T09:00',extra:0,assignee:'Rina',equipment:'Kompor'};
  for (const id of ['a','b']) {
    await commit('create',{table:'orders',row:{id,name:id,customerId:'c',menuId:'m',portions:3,due,invoice:1,status:'Dikonfirmasi'}});
    if(id==='a') {
      const preview = await api.post('/api/businesses/'+state.id+'/simulate').set('Authorization','Rina')
        .send({id,plan,scenarios:[{label:'Biaya lebih tinggi',changes:{extra:50000}}]}).expect(200);
      assert.equal(preview.body.alternatives.length,1);
      assert.ok(preview.body.alternatives[0].result.reasons.length>0);
      assert.equal(preview.body.revision,state.revision);
    }
    await commit('offer',{id,plan});
  }
  await write(state,'confirm',{ids:['a','b'],approved:true}).expect(422);
  await commit('confirm',{ids:['a'],approved:true});
  assert.equal(state.data.orders[0].invoice,15000);
  assert.equal(state.data.ingredients[0].stock,200);
  assert.equal(state.data.tasks.length,1);
  const before=state;
  const key=crypto.randomUUID();
  const payment={id:'a',payment:{id:'p',kind:'DP',method:'Tunai',due,amount:5000}};
  for(let i=0;i<2;i++) {
    state=(await write(before,'pay',payment,'Rina',key).expect(200)).body;
    assert.equal(state.data.payments.length,1);
  }
  await write(before,'pay',{...payment,id:'b'},'Rina',key).expect(409);
  await commit('refund',{id:'a',payment:{id:'r',reason:'Revisi',amount:1000,due}});
  const report=await api.get('/api/businesses/'+state.id+'/reports').query({from:due,to:due}).set('Authorization','Rina').expect(200);
  assert.equal(report.body.net,4000);
  assert.equal(report.body.receivables,11000);
  await commit('task',{id:'production-a',status:'Sedang dikerjakan'});
  await commit('production',{id:'production-a',result:{sequence:0,portions:3,reason:'',used:{rice:300}}});
  await commit('fulfillment',{id:'a',change:{action:'pack',packed:3,destination:'Dapur',method:'Ambil sendiri'}});
  await commit('fulfillment',{id:'a',change:{action:'receive',recipient:'Budi'}});
  assert.equal(state.data.orders[0].fulfillment.stage,'Diserahkan');
  const url = '/api/businesses/'+state.id+'/orders/a/history';
  const history = (await api.get(url).set('Authorization','Rina').expect(200)).body;
  assert.equal(history.runs[0].scenarios[0].label,'Biaya lebih tinggi');
  assert.deepEqual(history.decisions.map(d=>d.action),['offer','confirm']);
  assert.deepEqual(history.events.map(e=>e.action),['create','offer','confirm','task','production','fulfillment','fulfillment']);
  await api.get(url).set('Authorization','Sari').expect(403);
  const [check] = await db.run(q=>q(`SELECT i.total::int, d.stage, s.status, c.active
    FROM "Invoice" i JOIN "Delivery" d USING ("businessId","orderId")
    JOIN "StockReservation" s USING ("businessId","orderId")
    JOIN "CapacityReservation" c USING ("businessId","orderId")
    WHERE i."businessId"=$1 AND i."orderId"='a'`,[state.id]));
  assert.deepEqual(check,{total:15000,stage:'Diserahkan',status:'consumed',active:false});
});

test('bakery Mandiri dari produk estimasi hingga laba aktual, tanpa menggandakan kas',async()=>{
  let state=await create();
  const save=async(op,payload)=>{
    const response=await write(state,op,payload);
    assert.equal(response.status,200,op+' '+response.body.message);
    state=response.body;
  };
  const menuId=crypto.randomUUID(),due='2027-01-20';
  await save('setup',{...state.data.setup,mode:'solo',businessType:'Bakery',handover:'Sajikan',catalog:'fixed',portions:12,
    unit:'loyang',cash:null,firstMenu:'Brownies',starter:{id:menuId,cost:30000,price:60000}});
  assert.equal(state.data.menus[0].estimated,true);
  await save('create',{table:'customers',row:{id:'c',name:'Toko uji',subscription:'Tidak'}});
  await save('create',{table:'orders',row:{id:'o',name:'Pagi',customerId:'c',menuId,portions:3,due,handover:'Sajikan'}});
  const plan={schedule:{units:1,portionsPerBatch:2,minutesPerBatch:25,packing:5,transit:0,buffer:5},
    start:due+'T07:00',end:due+'T08:00',deadline:due+'T09:00',extra:5000,assignee:'Rina',equipment:'Oven A'};
  await write(state,'offer',{id:'o',plan}).expect(422);
  await save('setup',{...state.data.setup,cash:50000});
  await save('create',{table:'ingredients',row:{id:'coklat',name:'Cokelat',unit:'g',price:100,stock:1000}});
  await save('completeMenu',{row:{id:menuId,name:'Brownies',unit:'loyang',price:60000,wholeBatch:false,batchSize:2,
    bufferPercent:0,ingredients:[{id:'coklat',quantity:100,yieldPercent:100}]}});
  await save('routine',{id:menuId,routine:{...plan,quantity:3,start:'07:00',end:'08:00',deadline:'09:00'}});
  await write(state,'offer',{id:'o',plan:{...plan,schedule:null}}).expect(400);
  await save('offer',{id:'o',plan});
  await save('confirm',{ids:['o'],approved:true});
  await save('create',{table:'payments',row:{id:'out',type:'Pengeluaran',due,amount:7000,name:'Kemasan',expenseFor:'o'}});
  await save('task',{id:'production-o',status:'Sedang dikerjakan'});
  await save('production',{id:'production-o',result:{sequence:0,portions:3,reason:'',used:{coklat:320}}});
  await save('fulfillment',{id:'o',change:{action:'pack',packed:3,method:'Sajikan'}});
  await save('fulfillment',{id:'o',change:{action:'receive',recipient:'Toko uji'}});
  await save('actual',{id:'o',costs:{labor:0,packaging:7000,delivery:0,overhead:0,equipmentCost:0}});
  const read=(await api.get('/api/businesses/'+state.id).set('Authorization','Rina').expect(200)).body.data;
  assert.equal(read.payments.length,1);
  assert.equal(read.menus[0].unit,'loyang');
  assert.equal(read.menus[0].recipeVersion,2);
  assert.equal(read.orders[0].fulfillment.method,'Sajikan');
  assert.equal(read.orders[0].production.batches[0].prices.coklat,100);
  assert.equal(read.orders[0].actual.costs.packaging,7000);
  assert.equal(read.ingredients[0].stock,680);
});

test('penerimaan langsung menambah stok dan membukukan pembelian tunai sekali',async()=>{
  const state=await create();
  const first=(await write(state,'create',{table:'ingredients',row:{id:'t',name:'Tepung',unit:'g',price:20,stock:100}}).expect(200)).body;
  const payload={table:'purchases',receiveNow:true,row:{id:'beli',ingredientId:'t',quantity:100,price:30,terms:'cash'}};
  const requestId=crypto.randomUUID();
  for(let i=0;i<2;i++){
    const response=await write(first,'create',payload,'Rina',requestId).expect(200);
    assert.equal(response.body.data.ingredients[0].stock,200);
    assert.equal(response.body.data.ingredients[0].price,25);
    assert.equal(response.body.data.payments.length,1);
    assert.equal(response.body.data.payments[0].amount,3000);
  }
});
