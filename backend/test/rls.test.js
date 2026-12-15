import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { checkCloud, checkPrivateStorage, schemaVersion } from '../src/database.js';

test('hak SQL minimum, sinyal per usaha dan dua bucket privat di skema lokal',async t=>{
  const pg=new PGlite('memory://');
  t.after(()=>pg.close());
  await pg.exec(`
    CREATE ROLE authenticated;
    CREATE ROLE anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated,anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated,anon;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT current_setting('test.actor',true)::uuid $$;
    CREATE SCHEMA storage;
    CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    CREATE TABLE storage.objects(bucket_id text,name text);
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    GRANT USAGE ON SCHEMA storage TO authenticated;
    GRANT SELECT ON storage.objects TO authenticated;
  `);
  for(const name of ['202612120001_pawon','202612120002_signals','202612120003_operational','202612120004_prisma_metadata','202612130005_security','202612130005_security','202612140001_member_text_size',schemaVersion,schemaVersion])
    await pg.exec(await readFile(new URL('../prisma/migrations/'+name+'/migration.sql',import.meta.url),'utf8'));
  const rows=async sql=>(await pg.query(sql)).rows;
  const db={run:fn=>fn(rows)};
  await checkPrivateStorage(db);
  await assert.rejects(checkCloud(db),/WorkspaceSignal/);
  assert.equal((await checkCloud(db,{requireRealtime:false})).realtime,false);
  await pg.exec("UPDATE storage.buckets SET public=true WHERE id='pawon-proofs'");
  await assert.rejects(checkPrivateStorage(db),/bucket privat/);
  await assert.rejects(checkCloud(db,{requireRealtime:false}),/bucket privat/);
  await pg.exec("UPDATE storage.buckets SET public=false WHERE id='pawon-proofs'");
  const gate=await readFile(new URL('../checks/first-launch.sql',import.meta.url),'utf8');
  await pg.exec(gate);
  await pg.exec("INSERT INTO auth.users VALUES ('00000000-0000-4000-8000-000000000003')");
  await assert.rejects(pg.exec(gate),/Tunda pembukaan/);
  const tables=await rows(`SELECT c.relname, c.relrowsecurity AS rls,r.rolname,
    has_table_privilege(r.rolname,c.oid,'SELECT') AS readable,
    has_table_privilege(r.rolname,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE') AS writable
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace CROSS JOIN pg_roles r
    WHERE n.nspname IN ('public','pawon_private') AND c.relkind='r' AND r.rolname IN ('anon','authenticated')`);
  assert.equal(tables.length,72);
  for (const row of tables) {
    assert.equal(row.rls,true,row.relname);
    assert.equal(row.writable,false,row.relname);
    assert.equal(row.readable,row.rolname==='authenticated' && row.relname==='WorkspaceSignal',row.relname);
  }
  assert.deepEqual(await rows(`SELECT relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind IN ('v','m')`),[]);
  const rpc=await rows(`SELECT p.proname AS name,p.prosecdef AS definer,
    has_function_privilege('authenticated',p.oid,'EXECUTE') AS allowed,
    has_function_privilege('anon',p.oid,'EXECUTE') AS anonymous
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE (n.nspname='public' AND p.proname LIKE 'pawon%') OR n.nspname='pawon_private'`);
  assert.ok(rpc.length>=6);
  for(const row of rpc) {
    assert.equal(row.anonymous,false,row.name);
    assert.equal(row.allowed,row.name==='member_of',row.name);
    assert.equal(row.definer,row.name==='member_of',row.name);
  }
  const policy=await rows("SELECT cmd,permissive,qual,with_check FROM pg_policies WHERE policyname='pawon_backend_only'");
  assert.equal(policy[0].cmd,'ALL');
  assert.equal(policy[0].permissive,'RESTRICTIVE');
  assert.ok(policy[0].qual && policy[0].with_check);
  assert.deepEqual(await rows('SELECT id FROM storage.buckets WHERE NOT public AND file_size_limit=1000000 ORDER BY id'),[{id:'pawon-menu'},{id:'pawon-proofs'}]);
  await pg.exec(`
    INSERT INTO "Business"(id,name,data) VALUES ('a','A','{}'),('b','B','{}');
    INSERT INTO "Member"("businessId","userId",name,role) VALUES
    ('a','00000000-0000-4000-8000-000000000001','A','owner'),
    ('b','00000000-0000-4000-8000-000000000002','B','worker');
    INSERT INTO storage.objects VALUES ('pawon-menu','a/demo.webp'),('pawon-proofs','b/demo.webp');
    SET ROLE authenticated;
    SET test.actor='00000000-0000-4000-8000-000000000001';
  `);
  assert.deepEqual(await rows('SELECT id FROM "WorkspaceSignal"'),[{id:'a'}]);
  assert.deepEqual(await rows('SELECT name FROM storage.objects'),[]);
  await pg.exec("SET test.actor='00000000-0000-4000-8000-000000000002'");
  assert.deepEqual(await rows('SELECT id FROM "WorkspaceSignal"'),[{id:'b'}]);
  await pg.exec(`RESET ROLE; UPDATE "Member" SET active=false WHERE "businessId"='b'; SET ROLE authenticated;`);
  assert.deepEqual(await rows('SELECT id FROM "WorkspaceSignal"'),[]);
  await pg.exec('RESET ROLE; DELETE FROM auth.users');
  await assert.rejects(pg.exec(gate),/Tunda pembukaan/);
  await pg.exec('DROP POLICY pawon_backend_only ON storage.objects');
  await assert.rejects(checkPrivateStorage(db),/bucket privat/);
});
