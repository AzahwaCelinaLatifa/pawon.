import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import sharp from 'sharp';
import { database } from '../src/database.js';
import { createApi } from '../src/app.js';
import { normalizeImage } from '../src/media.js';
import { capacityForDay } from '../../frontend/src/features/workspace/calculations.js';

let db,api,png;
const files = new Map();
const storage = {
  async put(bucket,path,buffer) { files.set(bucket+'/'+path,buffer); },
  async remove(bucket,path) { files.delete(bucket+'/'+path); },
  async sign(bucket,path,ttl) {
    assert.ok(files.has(bucket+'/'+path));
    assert.equal(ttl,bucket==='pawon-menu'?300:60);
    return 'https://synthetic.invalid/'+bucket+'/image';
  },
};
const identity=async id=>({id,name:id,email:id.toLowerCase()+'@example.test'});
before(async()=>{
  db=await database({memory:true});
  api=request(createApi(db,identity,{storage}));
  png=await sharp({create:{width:10,height:10,channels:3,background:'white'}}).png().toBuffer();
});
after(async()=>db.close());

function as(user,method,path,client=api) {return client[method]('/api/'+path).set('Authorization',user);}
async function setup(owner) {
  const state=(await as(owner,'post','businesses').send({name:'Dapur '+owner}).expect(201)).body;
  const path='businesses/'+state.id;
  const get=async user=>(await as(user,'get',path).expect(200)).body;
  const invite=(user,role)=>as(owner,'post',path+'/invites').send({role,email:user+'@example.test'});
  const add=async (user,role)=>as(user,'post','invites/accept').send((await invite(user,role).expect(201)).body).expect(200);
  const write=(user,revision,operation,payload,requestId=randomUUID())=>as(user,'post',path+'/commands').send({revision,operation,payload,requestId});
  const commit=async (operation,payload,user=owner)=>{
    const result=await write(user,(await get(user)).revision,operation,payload);
    assert.equal(result.status,200,result.body.message);
    return result.body;
  };
  const create=(table,row,user)=>commit('create',{table,row},user);
  const media=(user,method,kind,ref)=>as(user,method,path+'/media/'+kind+'/'+ref);
  return {state,path,get,invite,add,write,commit,create,media};
}
const rice={id:'rice',name:'Beras',stock:10000,price:10,unit:'g'};
const meal={name:'Nasi',batchSize:1,wholeBatch:false,bufferPercent:0,price:0,ingredients:[{id:'rice',quantity:100,yieldPercent:100}]};
const date='2028-05-01';

test('dua usaha dan enam identitas, izin admin, tugas, foto, bukti serta pencabutan langsung',async()=>{
  const a=await setup('ownerA'),b=await setup('ownerB');
  for(const [k,group] of [['A',a],['B',b]]) {
    await group.add('admin'+k,'admin');
    await group.add('worker'+k,'worker');
    await group.create('ingredients',rice);
    await group.create('payments',{id:'p',name:'Pemasukan',amount:10000,due:date,type:'Pemasukan'});
    await group.create('tasks',{id:'t',name:'Produksi',due:date,assignee:'worker'+k});
  }
  for(const role of ['ownerB','adminB','workerB']) {
    await as(role,'get',a.path).expect(403);
    await a.media(role,'get','proof','p').expect(403);
    await a.media(role,'post','menu',randomUUID()).type('png').send(png).expect(403);
  }
  const worker=await a.get('workerA');
  assert.equal(worker.data.tasks.length,1);
  assert.equal(worker.data.payments.length,0);
  assert.equal(worker.data.setup.cash,undefined);
  await a.write('workerA',worker.revision,'create',{table:'menus',row:{...meal,id:'m'}}).expect(403);
  await a.write('workerA',worker.revision,'fulfillment',{id:'t'}).expect(403);
  await a.write('adminA',worker.revision,'override',{}).expect(403);
  await a.write('adminA',worker.revision,'memberRole',{userId:'workerA',role:'admin'}).expect(403);
  const report=()=>as('adminA','get',a.path+'/reports?from='+date+'&to='+date);
  await report().expect(403);
  await a.write('adminA',worker.revision,'confirm',{ids:['t'],approved:true}).expect(403);
  await a.media('adminA','get','proof','p').expect(403);
  const menuId=randomUUID();
  await a.media('adminA','post','menu',menuId).type('png').send(png).expect(403);
  await a.write('adminA',worker.revision,'create',{table:'menus',row:{...meal,id:menuId}}).expect(403);
  await a.write('adminA',worker.revision,'permissions',{permissions:['menu']}).expect(403);
  await a.commit('permissions',{permissions:['menu']});
  await report().expect(403);
  const photo=(await a.media('adminA','post','menu',menuId).type('png').send(png).expect(201)).body.path;
  assert.equal((await sharp(files.get('pawon-menu/'+photo)).metadata()).format,'webp');
  await a.create('menus',{...meal,id:menuId,photo},'adminA');
  await a.media('adminA','get','menu',menuId).expect(200);
  await a.media('workerA','get','menu',menuId).expect(403);
  await a.media('adminB','get','menu',menuId).expect(403);
  await b.media('adminB','get','menu',menuId).expect(404);
  await b.write('ownerB',(await b.get('ownerB')).revision,'create',{table:'menus',row:{...meal,id:menuId,photo}}).expect(422);
  const recipe={id:menuId,version:1,changes:{batchSize:1,wholeBatch:false,bufferPercent:0,quantities:[120]}};
  const edited=await a.commit('recipe',recipe,'adminA');
  await a.write('adminA',edited.revision,'price',{id:menuId,price:1000}).expect(403);
  await a.commit('permissions',{permissions:['finance']});
  // Sesi tetap aktif. Periksa izin sebelum memeriksa nomor revisi.
  await a.write('adminA',edited.revision,'recipe',{...recipe,version:2}).expect(403);
  const revoked=await a.get('adminA');
  for (const [operation,payload] of [
    ['recipe',{...recipe,version:2}],['daily',{date,items:[]}],
    ['create',{table:'menus',row:{...meal,id:'new'}}],['price',{id:menuId,price:1000}],
    ['completeMenu',{}],['routine',{}],
  ]) await a.write('adminA',revoked.revision,operation,payload).expect(403);
  await a.media('adminA','post','menu',randomUUID()).type('png').send(png).expect(403);
  await a.media('adminA','get','menu',menuId).expect(200);
  const afterRevoke=await a.get('ownerA');
  assert.equal(afterRevoke.revision,revoked.revision);
  assert.equal(afterRevoke.data.menus.length,1);
  assert.equal(afterRevoke.data.menus[0].ingredients[0].quantity,120);
  await report().expect(200);
  assert.ok(!(await a.get('adminA')).profile.permissions.includes('confirm'));
  await a.media('adminA','post','proof','p').type('png').send(png).expect(201);
  await a.media('adminA','get','proof','p').expect(200);
  await a.media('adminA','put','proof','p').type('png').send(png).expect(403);
  await a.media('adminA','delete','proof','p').expect(403);
  await b.media('ownerB','get','proof','p').expect(404);
  await a.commit('permissions',{permissions:[]});
  await report().expect(403);
  await a.media('adminA','get','proof','p').expect(403);
  await a.media('ownerA','put','proof','p').type('png').send(png).expect(200);
  await a.media('ownerA','delete','proof','p').expect(200);
  await a.media('ownerA','get','proof','p').expect(404);
  await a.commit('memberRole',{userId:'adminA',role:'worker'});
  await a.media('adminA','get','menu',menuId).expect(403);
  const events=await db.run(q=>q('SELECT action FROM pawon_private.audit WHERE business=$1',[a.state.id]));
  for(const action of ['permissions','memberRole','proof.post','proof.read','proof.delete']) assert.ok(events.some(e=>e.action===action),action);
  await assert.rejects(db.run(q=>q("UPDATE pawon_private.audit SET action='test' WHERE business=$1 RETURNING id",[a.state.id])));
});

test('DP penawaran mengikuti izin finance aktif dan refund melepas pembatalan draf',async()=>{
  const a=await setup('ownerDP');
  await a.add('financeqa','admin');
  await a.add('crewqa','worker');
  await a.commit('setup',{...a.state.data.setup,portions:60,cash:100000});
  await a.create('customers',{id:'c',name:'Uji',subscription:'Tidak'});
  await a.create('ingredients',rice);
  await a.create('menus',{...meal,id:'m',price:5000});
  await a.create('orders',{id:'o',name:'Draf Uji',customerId:'c',menuId:'m',portions:10,due:date});
  const plan={schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0},start:date+'T07:00',end:date+'T08:00',deadline:date+'T12:00',assignee:'crewqa',equipment:'Kukusan',extra:0};
  const offer=await a.commit('offer',{id:'o',plan});
  const due='2026-01-01';
  const dp={id:'o',payment:{id:'dp',amount:25000,kind:'DP',due,method:'Transfer'}};
  await a.write('financeqa',offer.revision,'pay',dp).expect(403);
  await a.commit('permissions',{permissions:['finance']});
  const saved=await a.commit('pay',dp,'financeqa');
  assert.equal(saved.data.orders[0].invoice,undefined);
  assert.equal(saved.data.payments.length,1);
  await a.write('crewqa',saved.revision,'pay',dp).expect(403);
  const revoked=await a.commit('permissions',{permissions:[]});
  await a.write('financeqa',revoked.revision,'pay',dp).expect(403);
  assert.deepEqual((await a.get('financeqa')).data.payments,[]);
  await a.commit('orderStatus',{id:'o',status:'Draf'});
  await a.commit('refund',{id:'o',payment:{id:'refund',amount:25000,reason:'Ditunda',due}});
  const cancelled=await a.commit('orderStatus',{id:'o',status:'Dibatalkan'});
  assert.equal(cancelled.data.orders[0].status,'Dibatalkan');
  assert.equal(cancelled.data.payments.length,2);
  const report=await as('ownerDP','get',a.path+'/reports?from='+due+'&to='+due).expect(200);
  assert.equal(report.body.net,0);
  assert.equal(report.body.receivables,0);
});

test('undangan kedaluwarsa, email berbeda, penerimaan atomik, sekali pakai',async()=>{
  const a=await setup('ownerC');
  const expired=(await a.invite('late','worker')).body;
  await db.run(q=>q("UPDATE \"Invite\" SET expires=now()-interval '1 minute' WHERE \"businessId\"=$1 RETURNING role",[a.state.id]));
  await as('late','post','invites/accept').send(expired).expect(409);
  await as('late','get',a.path).expect(403);
  const fresh=(await a.invite('new','admin')).body;
  await as('other','post','invites/accept').send(fresh).expect(403);
  const results=await Promise.all([0,1].map(()=>as('new','post','invites/accept').send(fresh)));
  assert.equal(results.filter(r=>r.status===200).length,1);
  await as('new','post','invites/accept').send(fresh).expect(403);
  assert.equal((await a.get('new')).profile.role,'admin');
});

test('kapasitas 60, dua pesanan 40 serentak, stok dan jurnal tetap tunggal',async()=>{
  const a=await setup('ownerD');
  await a.add('clerk','admin');
  await a.add('cook','worker');
  await a.commit('setup',{...a.state.data.setup,portions:60,cash:900000});
  await a.create('customers',{id:'customer',name:'Uji',subscription:'Tidak'});
  await a.create('ingredients',rice);
  await a.create('menus',{...meal,id:'m',price:5000});
  for(const [id,hour] of [['a','07'],['b','09']]) {
    await a.create('orders',{id,name:id,customerId:'customer',menuId:'m',portions:40,due:date});
    const plan={schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0},start:date+'T'+hour+':00',end:date+'T'+hour+':50',deadline:date+'T12:00',assignee:'cook',equipment:'Kukusan',extra:0};
    await a.commit('offer',{id,plan});
  }
  const payload=id=>({ids:[id],approved:true});
  await a.write('clerk',(await a.get('clerk')).revision,'confirm',payload('a')).expect(403);
  const current=await a.commit('permissions',{permissions:['confirm']});
  const ids=['a','b'],keys=[randomUUID(),randomUUID()];
  const results=await Promise.all(ids.map((id,i)=>a.write('clerk',current.revision,'confirm',payload(id),keys[i])));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const win=results.findIndex(r=>r.status===200);
  await a.write('clerk',current.revision,'confirm',payload(ids[win]),keys[win]).expect(200);
  await a.write('ownerD',current.revision+1,'confirm',payload(ids[1-win])).expect(422);
  const after=await a.get('ownerD');
  assert.equal(after.data.orders.filter(o=>o.status==='Dikonfirmasi').length,1);
  assert.equal(after.data.ingredients[0].stock,6000);
  assert.equal(capacityForDay(after.data,date).remaining,20);
  assert.equal(after.data.tasks.length,1);
  const cook=await a.get('cook');
  assert.equal(cook.data.orders.length,1);
  assert.deepEqual(cook.data.customers,[]);
  assert.equal(cook.data.orders[0].customerId,undefined);
  assert.equal(cook.data.orders[0].invoice,undefined);
  for (const table of ['CapacityReservation','StockReservation','Invoice']) {
    const records=await db.run(q=>q('SELECT 1 FROM "'+table+'" WHERE "businessId"=$1',[a.state.id]));
    assert.equal(records.length,1,table);
  }
  const logs=await db.run(q=>q("SELECT id FROM pawon_private.audit WHERE business=$1 AND action='confirm'",[a.state.id]));
  assert.equal(logs.length,1);
});

test('gambar dan batas permintaan hanya dengan data sintetis',async()=>{
  await assert.rejects(normalizeImage(png,'image/jpeg'),{status:422});
  await assert.rejects(normalizeImage(Buffer.from('contoh'),'image/webp'),{status:422});
  await assert.rejects(normalizeImage(Buffer.alloc(10000001),'image/png'),{status:413});
  for(const format of ['jpeg','png','webp']) {
    const image=await sharp(png).toFormat(format).toBuffer();
    assert.equal((await sharp(await normalizeImage(image,'image/'+format)).metadata()).format,'webp');
  }
  const isolated=request(createApi(db,identity,{storage,limits:{invites:1,media:1}}));
  const a=await setup('ownerE');
  for(const path of ['/invites','/media/proof/ref']) {
    await as('ownerE','get',a.path+path,isolated).expect(path==='/invites'?200:404);
    await as('ownerE','get',a.path+path,isolated).expect(429);
  }
});

test('API mode produksi menolak HTTP dan hanya menerima HTTPS dari proxy yang disetel',async()=>{
  const oldEnv=process.env.NODE_ENV;
  const oldProxy=process.env.TRUSTED_PROXY_IP;
  try {
    process.env.NODE_ENV='production';
    process.env.TRUSTED_PROXY_IP='loopback';
    const local=request(createApi(db,identity));
    await local.get('/api/health').expect(400);
    const ok=await local.get('/api/health').set('X-Forwarded-Proto','https').expect(200);
    assert.equal(ok.headers['strict-transport-security'],'max-age=31536000');
    assert.equal(ok.headers['cache-control'],'no-store');
  } finally {
    if(oldEnv===undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV=oldEnv;
    if(oldProxy===undefined) delete process.env.TRUSTED_PROXY_IP; else process.env.TRUSTED_PROXY_IP=oldProxy;
  }
});
