import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PGlite} from '@electric-sql/pglite';
import {database,checkSchema} from '../src/database.js';

const migration = version => readFile(new URL('../prisma/migrations/'+version+'/migration.sql',import.meta.url),'utf8');
const original = {
  setup:{name:'Katering Lama',mode:'team',portions:20,cash:400000},adminPermissions:[],
  customers:[{id:'a',name:'Pelanggan',subscription:'Tidak'}],
  ingredients:[{id:'i',name:'Beras',stock:350,price:8.25,unit:'g'}],
  menus:[{id:'m',name:'Nasi',price:15000,recipeVersion:2,wholeBatch:false,batchSize:1,bufferPercent:0,
    ingredients:[{id:'i',quantity:100,yieldPercent:100}],
    recipeHistory:[{version:1,batchSize:1,wholeBatch:false,bufferPercent:0,replacedAt:'2026-12-01T00:00:00Z',ingredients:[{id:'i',quantity:95,yieldPercent:100}]}]}],
  orders:[{id:'o',name:'Acara',menuId:'m',customerId:'a',kind:'Khusus',portions:2,due:'2027-01-05',status:'Dikonfirmasi',invoice:30000,
    reservation:{start:'2027-01-05T06:00',end:'2027-01-05T08:00',deadline:'2027-01-05T09:00',equipment:'Kompor A',assignee:'Ayu',materials:[{id:'i',required:200}]}}],
  tasks:[{id:'production-o',name:'Masak',assignee:'Ayu',orderId:'o',status:'Belum dimulai',due:'2027-01-05'}],
  payments:[{id:'pay',name:'DP',due:'2026-12-12',amount:5000,type:'Pemasukan',kind:'DP',orderId:'o'}],
  issues:[],movements:[],purchases:[],deliveries:[],
  dailyMenus:{'2027-01-05':[{id:'d',name:'Nasi',menuId:'m'}]},readAlerts:{user:['o']},textSize:{user:'large'},
};
async function legacy(pg,fixture) {
  for (const version of ['202612120001_pawon','202612120002_signals']) await pg.exec(await migration(version));
  await pg.query('INSERT INTO "Business" (id,name,data,revision) VALUES ($1,$2,$3,10)',['one','Katering Lama',JSON.stringify(fixture)]);
  await pg.query('INSERT INTO "Member" ("businessId","userId",name,role) VALUES ($1,$2,$3,$4)',['one','user','Ayu','owner']);
}

test('migrasi data lama, pemulihan arsip dan muat ulang database persisten',async t=>{
  const temp = await mkdtemp(join(tmpdir(),'pawon-db-'));
  const options = { localDirectory:join(temp,'pg'),backupDirectory:join(temp,'backups') };
  const pg = new PGlite(options.localDirectory);
  await legacy(pg,original);
  await pg.close();
  let db = await database(options);
  t.after(async()=>db.close());
  assert.deepEqual(await checkSchema(db),{tables:34,rls:true});
  const load = async()=> (await db.run(q=>q('SELECT revision,data,public.pawon_read(id,data) AS hydrated FROM "Business"')))[0];
  const result = await load();
  assert.equal(result.revision,10);
  assert.equal(result.data.orders,undefined);
  assert.deepEqual(result.hydrated,original);
  const [recipe] = await db.run(q=>q('SELECT count(*)::int AS n FROM "RecipeItem"'));
  assert.equal(recipe.n,2);
  const [slot] = await db.run(q=>q('SELECT "startsAt",active FROM "CapacityReservation"'));
  assert.equal(slot.startsAt.toISOString(),'2027-01-04T23:00:00.000Z');
  assert.equal(slot.active,true);
  const backup = await readFile(db.backupPath);
  const restored = new PGlite('memory://',{loadDataDir:new Blob([backup])});
  try {
    const {rows} = await restored.query('SELECT data FROM "Business"');
    assert.deepEqual(rows[0].data,original);
  } finally {await restored.close();}
  await db.close();
  db = await database(options);
  assert.equal(db.backupPath,undefined);
  assert.deepEqual((await load()).hydrated,original);
});

test('relasi lintas usaha ditolak dan jurnal transaksi tidak dapat ditimpa',async t=>{
  const pg = new PGlite('memory://');
  t.after(()=>pg.close());
  await legacy(pg,original);
  await pg.exec(await migration('202612120003_operational'));
  await pg.exec(`INSERT INTO "Business" (id,name,data) VALUES ('two','Usaha kedua','{}')`);
  await assert.rejects(pg.exec(`INSERT INTO "Invoice" ("businessId",id,"orderId","customerId",total,status)
    VALUES ('two','bill','o','a',100,'baru')`),{code:'23503'});
  await assert.rejects(pg.exec('UPDATE "Payment" SET amount=100'),{code:'23514'});
  await assert.rejects(pg.exec('DELETE FROM "OrderEvent"'),{code:'23514'});
  await assert.rejects(pg.exec('UPDATE "Ingredient" SET stock=-1'),{code:'23514'});
  const {rows} = await pg.query('SELECT amount::int AS amount FROM "Payment"');
  assert.equal(rows[0].amount,5000);
});

test('jadwal WIB menolak bentrok pekerja atau alat dan menerima giliran berikutnya',async t=>{
  const pg = new PGlite('memory://');
  t.after(()=>pg.close());
  await legacy(pg,original);
  await pg.exec(await migration('202612120003_operational'));
  await pg.exec(`INSERT INTO "Member" ("businessId","userId",name,role) VALUES ('one','other','Budi','worker');
    INSERT INTO "CustomerOrder" ("businessId",id,name,"customerId","menuId",due,portions,status,kind,invoice,reservation,position,extra)
    SELECT "businessId",'other',name,"customerId","menuId",due,portions,status,kind,invoice,reservation,2,extra FROM "CustomerOrder" WHERE id='o'`);
  const reserve = (worker,tools,hour) => pg.query(`INSERT INTO "CapacityReservation"
    ("businessId",id,"orderId",assignee,equipment,"startsAt","endsAt",deadline,portions,active)
    VALUES ('one','other','other',$1,$2,$3::timestamptz,'2027-01-05 09:00+07','2027-01-05 10:00+07',2,true)`,
    [worker,tools,'2027-01-05 '+hour+':00+07']);
  await assert.rejects(reserve('Ayu','Oven','07'),{code:'23P01'});
  await assert.rejects(reserve('Budi','Oven, kompor A','07'),{code:'23P01'});
  await reserve('Ayu','Kompor A','08');
  const {rows} = await pg.query('SELECT id FROM "CapacityReservation" WHERE active');
  assert.equal(rows.length,2);
});

test('migrasi yang gagal membatalkan seluruh perubahan dan mempertahankan dokumen lama',async t=>{
  const pg = new PGlite('memory://');
  t.after(()=>pg.close());
  const invalid = structuredClone(original);
  invalid.orders[0].customerId='tanpa-pelanggan';
  await legacy(pg,invalid);
  await assert.rejects(pg.exec(await migration('202612120003_operational')),{code:'23503'});
  await pg.exec('ROLLBACK');
  const {rows} = await pg.query(`SELECT data,to_regclass('public."CustomerOrder"') AS created FROM "Business"`);
  assert.equal(rows[0].created,null);
  assert.deepEqual(rows[0].data,invalid);
});
