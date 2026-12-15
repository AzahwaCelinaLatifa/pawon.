// Hanya klaster baru di loopback. DATABASE_URL dari lingkungan tidak pernah menjadi target.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtemp, writeFile, unlink, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { createApi } from '../src/app.js';
import { database, checkCloud, schemaVersion } from '../src/database.js';
import { capacityForDay } from '../../frontend/src/features/workspace/calculations.js';

assert(process.env.PAWON_PG_BIN, 'Isi PAWON_PG_BIN dengan folder bin PostgreSQL lokal.');
const bin = resolve(process.env.PAWON_PG_BIN);
const cwd = fileURLToPath(new URL('../',import.meta.url));
const folder = await mkdtemp(join(tmpdir(),'pawon-qa-'));
const data = join(folder,'data');
const host = '127.0.0.1';
const probe = createServer();
await new Promise((ok,fail)=>probe.once('error',fail).listen(0,host,ok));
const port = probe.address().port;
await new Promise(ok=>probe.close(ok));
const password = randomBytes(32).toString('hex');
const url = new URL('postgresql://127.0.0.1/postgres?connection_limit=1');
url.port = String(port);
url.username = 'pawonqa';
url.password = password;
const env = { ...process.env, DATABASE_URL:url.href, NODE_ENV:'test', PAWON_REQUIRE_REALTIME:'true' };
const run = (program,args) => execFileSync(program,args,{
  cwd, env, windowsHide:true, timeout:120000, encoding:'utf8',
  // Di Windows, server tidak boleh mewarisi pipe pg_ctl saat startup.
  stdio:args.at(-1)==='start' ? 'ignore' : 'pipe',
});
const file = join(folder,'init-password');
const pg = name => join(bin,process.platform==='win32' ? name+'.exe' : name);
console.log(run(pg('postgres'),['--version']).trim());
await writeFile(file,password+'\n',{flag:'wx',mode:0o600});
try {
  run(pg('initdb'),['-D',data,'-U','pawonqa','-A','scram-sha-256','--pwfile='+file,'-E','UTF8','--locale=C']);
} finally {
  await unlink(file);
}
const admin = new PrismaClient({datasourceUrl:url.href});
const clients = [];
try {
  run(pg('pg_ctl'),['-D',data,'-l',join(folder,'local.log'),'-o','-h '+host+' -p '+port+' -c wal_level=logical -c timezone=Asia/Jakarta','-w','start']);
  console.log('PostgreSQL lokal siap, memulai migrasi pada klaster baru.');
  // Objek pengganti layanan Supabase untuk pemeriksaan SQL saja.
  for (const ddl of [
    'CREATE ROLE authenticated', 'CREATE ROLE anon', 'CREATE SCHEMA auth',
    'CREATE TABLE auth.users(id uuid PRIMARY KEY)',
    'CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULL::uuid $$',
    'CREATE SCHEMA storage',
    'CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit bigint,allowed_mime_types text[])',
    'CREATE TABLE storage.objects(bucket_id text,name text)',
    'ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY',
    'CREATE PUBLICATION supabase_realtime',
  ]) await admin.$executeRawUnsafe(ddl);
  run(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy']);
  const expected = (await readdir(join(cwd,'prisma/migrations'),{withFileTypes:true})).filter(f=>f.isDirectory()).map(f=>f.name).sort();
  const applied = await admin.$queryRawUnsafe('SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name');
  assert.deepEqual(applied.map(row=>row.migration_name),expected);
  assert.equal(expected.at(-1),schemaVersion);
  console.log('Migrasi selesai',applied.length,schemaVersion);
  console.log(run(process.execPath,['src/check-cloud.js']).trim());
  const gate = await readFile(join(cwd,'checks/first-launch.sql'),'utf8');
  await admin.$executeRawUnsafe(gate);
  console.log('Pemeriksaan awal kosong lulus');
  for (let i=0;i<2;i++) clients.push(await database({url:url.href}));
  const pids = await Promise.all(clients.map(db=>db.run(q=>q('SELECT pg_backend_pid() AS pid'))));
  assert.notEqual(pids[0][0].pid,pids[1][0].pid);
  await checkCloud(clients[0]);
  const apis = clients.map(db=>request(createApi(db,async()=>({id:'qa',name:'QA',email:'qa@example.test'}))));
  const created = await apis[0].post('/api/businesses').send({name:'Dapur QA'}).expect(201);
  let state = created.body;
  const path = '/api/businesses/'+state.id;
  const submit = (api,operation,payload,revision=state.revision,requestId=randomUUID()) =>
    api.post(path+'/commands').send({operation,payload,revision,requestId});
  async function commit(op,payload) {
    const result=await submit(apis[0],op,payload);
    assert.equal(result.status,200,result.body.message);
    state=result.body;
  }
  const due='2030-04-02';
  await commit('setup',{...state.data.setup,portions:60,cash:1000000});
  await commit('create',{table:'customers',row:{id:'c',name:'Uji',subscription:'Tidak'}});
  await commit('create',{table:'ingredients',row:{id:'rice',name:'Beras',unit:'g',stock:10000,price:10}});
  await commit('create',{table:'menus',row:{id:'m',name:'Nasi',price:5000,batchSize:1,wholeBatch:false,bufferPercent:0,ingredients:[{id:'rice',quantity:100,yieldPercent:100}]}});
  const orders=['a','b'];
  for(const [index,id] of orders.entries()) {
    const start=due+(index===0?'T07':'T09');
    await commit('create',{table:'orders',row:{id,name:id,due,portions:40,menuId:'m',customerId:'c'}});
    await commit('offer',{id,plan:{start:start+':00',end:start+':50',deadline:due+'T12:00',assignee:'QA',equipment:'Kompor',extra:0,schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0}}});
  }
  const revision=state.revision;
  const keys=orders.map(()=>randomUUID());
  const confirm=(i,rev=revision,key=keys[i])=>submit(apis[i],'confirm',{ids:[orders[i]],approved:true},rev,key);
  const results=await Promise.all([confirm(0),confirm(1)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const winner=results.findIndex(r=>r.status===200);
  await confirm(winner).expect(200);
  await confirm(1-winner,revision+1,randomUUID()).expect(422);
  const after=(await apis[1].get(path).expect(200)).body;
  assert.equal(after.revision,revision+1);
  assert.equal(capacityForDay(after.data,due).remaining,20);
  assert.equal(after.data.ingredients[0].stock,6000);
  assert.equal(after.data.tasks.length,1);
  for (const table of ['StockReservation','CapacityReservation','Invoice']) {
    const rows=await clients[1].run(q=>q('SELECT "orderId" FROM "'+table+'" WHERE "businessId"=$1',[state.id]));
    assert.deepEqual(rows,[{orderId:orders[winner]}]);
  }
  const logs=await clients[1].run(q=>q("SELECT id FROM pawon_private.audit WHERE business=$1 AND action='confirm'",[state.id]));
  assert.equal(logs.length,1);
  console.log('Dua koneksi PostgreSQL, 200/409, retry 200, validasi ulang 422, sisa 20 porsi, stok 6000 g, satu reservasi, tugas, tagihan dan audit.');
} finally {
  await Promise.all(clients.map(db=>db.close()));
  await admin.$disconnect();
  run(pg('pg_ctl'),['-D',data,'-m','fast','-w','stop']);
}
