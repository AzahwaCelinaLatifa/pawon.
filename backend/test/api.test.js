import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApi } from '../src/app.js';
import { ApiError } from '../src/identity.js';
import { database } from '../src/database.js';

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
  const plan={start:due+'T07:00',end:due+'T08:00',deadline:due+'T09:00',extra:0,assignee:'Rina',equipment:'Kompor'};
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
