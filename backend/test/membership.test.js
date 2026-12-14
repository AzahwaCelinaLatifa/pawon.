import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import request from 'supertest';
import {database} from '../src/database.js';
import {createApi} from '../src/app.js';

test('undangan bisa dicabut, preferensi per anggota dan izin admin berubah langsung',async t => {
  const db = await database({memory:true});
  t.after(() => db.close());
  const api = request(createApi(db,async id => ({id,name:id,email:id+'@example.test'})));
  const post = (user,path,data) => api.post('/api/'+path).set('Authorization',user).send(data);
  const get = (user,path) => api.get('/api/'+path).set('Authorization',user);
  const initial = (await post('owner','businesses',{name:'Dapur A'}).expect(201)).body;
  const path = 'businesses/'+initial.id;
  const email = 'a@example.test';
  const invite = user => post('owner',path+'/invites',{email:user+'@example.test',role:'admin'}).expect(201);
  const token = (await invite('a')).body;
  const invitations = (await get('owner',path+'/invites').expect(200)).body;
  assert.equal(invitations[0].email,email);
  assert.equal(invitations[0].digest,undefined);
  await post('owner',path+'/invites/revoke',{email}).expect(200);
  await post('a','invites/accept',token).expect(403);
  for (const user of ['a','b']) await post(user,'invites/accept',(await invite(user)).body).expect(200);
  await get('b',path+'/invites').expect(403);
  const member = (await get('a',path).expect(200)).body;
  assert.equal(member.data.setup.cash,undefined);
  const write = (user,revision,operation,payload) => post(user,path+'/commands',{operation,payload,revision,requestId:crypto.randomUUID()});
  const read = (await write('a',member.revision,'read',{ids:['new-order']}).expect(200)).body;
  assert.deepEqual(read.data.readAlerts.admin,['new-order']);
  assert.deepEqual((await get('b',path)).body.data.readAlerts.admin,[]);
  await write('a',read.revision,'permissions',{permissions:['finance']}).expect(403);
  const updated = (await write('owner',read.revision,'permissions',{permissions:['finance']}).expect(200)).body;
  const next = (await get('a',path).expect(200)).body;
  assert.equal(next.data.setup.cash,0);
  assert.ok(next.profile.permissions.includes('finance'));
  const [signal] = await db.run(query => query('SELECT revision FROM "WorkspaceSignal" WHERE id=$1',[initial.id]));
  assert.equal(signal.revision,updated.revision);
  const smallText = await write('a',updated.revision,'textSize',{size:'small'}).expect(200);
  assert.equal(smallText.body.data.textSize.admin,'small');
  await write('a',smallText.body.revision,'textSize',{size:'compact'}).expect(400);
  const assigned = await write('owner',smallText.body.revision,'create',{table:'tasks',row:{id:'t1',name:'Kemas',assignee:'a',due:'2027-01-10'}}).expect(200);
  await write('owner',assigned.body.revision,'mode',{mode:'solo'}).expect(422);
  const solo = await write('owner',assigned.body.revision,'mode',{mode:'solo',reviewed:true}).expect(200);
  assert.equal(solo.body.data.team.length,1);
  assert.equal(solo.body.data.tasks[0].assignee,'owner');
  await get('a',path).expect(403);
  const named = await write('owner',solo.body.revision,'profile',{name:'Dapur B',owner:'Nama usaha',opens:'08:00',closes:'12:00'}).expect(200);
  assert.equal(named.body.data.setup.name,'Dapur B');
});

test('migrasi tambahan berjalan dua kali dan membuat kebijakan pada skema Supabase simulasi', async t => {
  const db = new PGlite('memory://');
  t.after(() => db.close());
  await db.exec(`
    CREATE ROLE authenticated;
    CREATE ROLE anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated,anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated,anon;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT NULL::uuid $$;
    CREATE SCHEMA storage;
    CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    CREATE TABLE storage.objects(bucket_id text,name text);
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
  `);
  for (const version of ['202612120001_pawon','202612120002_signals','202612120002_signals','202612120003_operational',
    '202612140001_member_text_size','202612140001_member_text_size']) {
    await db.exec(await readFile(new URL('../prisma/migrations/'+version+'/migration.sql',import.meta.url),'utf8'));
  }
  const bucket = await db.query("SELECT public FROM storage.buckets WHERE id='pawon-menu'");
  assert.equal(bucket.rows[0].public,false);
  const policies = await db.query("SELECT policyname FROM pg_policies WHERE policyname LIKE 'pawon_%'");
  assert.equal(policies.rows.length,3);
  const access = await db.query(`SELECT
    has_function_privilege('anon','public.pawon_read(text,jsonb)','EXECUTE') AS read,
    has_function_privilege('authenticated','public.pawon_store(text,jsonb,integer,text,text)','EXECUTE') AS store,
    has_table_privilege('authenticated','"Payment"','SELECT') AS payments,
    has_table_privilege('authenticated','"WorkspaceSignal"','SELECT') AS signals,
    has_table_privilege('anon','"WorkspaceSignal"','SELECT') AS anonymous`);
  assert.deepEqual(access.rows[0],{read:false,store:false,payments:false,signals:true,anonymous:false});
});
