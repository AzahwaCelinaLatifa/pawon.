import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const directory = fileURLToPath(new URL('../.postgres', import.meta.url));
const backups = fileURLToPath(new URL('../.backups', import.meta.url));
const versions = ['202612120001_pawon','202612120002_signals','202612120003_operational'];

export async function database({ url, memory = false, localDirectory = directory, backupDirectory = backups } = {}) {
  if (url) {
    const { PrismaClient } = await import('@prisma/client');
    const endpoint = new URL(url);
    const supabase = endpoint.hostname.endsWith('.supabase.co') || endpoint.hostname.endsWith('.pooler.supabase.com');
    if (supabase) {
      endpoint.searchParams.set('sslmode','require');
      if (!endpoint.searchParams.has('connection_limit')) endpoint.searchParams.set('connection_limit','4');
    }
    const client = new PrismaClient({ datasourceUrl: endpoint.toString() });
    await client.$connect();
    return {
      provider: supabase ? 'supabase' : 'postgresql',
      run: fn => client.$transaction(tx => fn((sql, args = []) => tx.$queryRawUnsafe(sql, ...args)),{timeout:15000}),
      close: () => client.$disconnect(),
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite(memory ? 'memory://' : localDirectory);
  let backupPath;
  try {
    const {rows:[schema]} = await db.query(`SELECT
      to_regprocedure('public.pawon_read(text,jsonb)') IS NOT NULL AS ready,
      to_regclass('public."Business"') IS NOT NULL AS legacy`);
    if (!schema.ready) {
      if (!memory && schema.legacy) {
        await mkdir(backupDirectory,{ recursive:true,mode:0o700 });
        backupPath = join(backupDirectory,'before-relational-' + Date.now() + '.tar.gz');
        const backup = await db.dumpDataDir('gzip');
        await writeFile(backupPath,new Uint8Array(await backup.arrayBuffer()),{flag:'wx',mode:0o600});
      }
      for (const version of versions) {
        const migration = new URL('../prisma/migrations/' + version + '/migration.sql', import.meta.url);
        await db.exec(await readFile(migration, 'utf8'));
      }
    }
    const {rows:[security]} = await db.query("SELECT to_regclass('pawon_private.media') IS NOT NULL AS ready");
    if (!security.ready) {
      await db.exec(await readFile(new URL('../prisma/migrations/202612130005_security/migration.sql',import.meta.url),'utf8'));
    }
  } catch (error) {
    await db.close();
    throw error;
  }
  return {
    provider: 'pglite',
    backupPath,
    run: fn => db.transaction(tx => fn(async (sql, args = []) => (await tx.query(sql, args)).rows)),
    close: () => db.close(),
  };
}

export async function checkSchema(db) {
  const tables = ['Business','Member','Invite','Change','WorkspaceSignal',
    'Customer','Ingredient','Menu','CustomerOrder','ProductionTask','KitchenIssue','Purchase',
    'Payment','StockMovement','DailyMenu','Recipe','RecipeItem','OrderItem','StockReservation',
    'CapacityReservation','ProductionBatch','Delivery','DeliveryEvent','Notification','MemberPreference',
    'OrderEvent','FeasibilityRun','Scenario','Decision','Resource','RecipeStep','Assignment','Invoice','MemberSkill'];
  await db.run(async q => {
    const [privateSchema] = await q("SELECT to_regclass('pawon_private.audit') IS NOT NULL AND to_regclass('pawon_private.media') IS NOT NULL AS ready");
    if (!privateSchema.ready) throw new Error('Migrasi keamanan 202612130005_security diperlukan.');
    const relations = await q(`SELECT relname::text AS name, relrowsecurity AS rls FROM pg_class
      WHERE relnamespace='public'::regnamespace AND relkind='r'`);
    const missing = tables.filter(name => !relations.some(row => row.name===name && row.rls));
    if (missing.length) throw new Error('Periksa skema atau RLS untuk ' + missing.join(', '));
    const [functions] = await q(`SELECT to_regprocedure('public.pawon_read(text,jsonb)') IS NOT NULL
      AND to_regprocedure('public.pawon_store(text,jsonb,integer,text,text)') IS NOT NULL AS ready`);
    if (!functions.ready) throw new Error('Fungsi database PAWON belum tersedia.');
    const [legacy] = await q(`SELECT EXISTS(SELECT FROM "Business" WHERE data ?| ARRAY['orders','customers','payments','ingredients','menus']) AS pending`);
    if (legacy.pending) throw new Error('Masih ada data yang belum dimigrasi.');
  });
  return {tables:tables.length,rls:true};
}

export async function checkPrivateStorage(db) {
  const [status]=await db.run(q=>q(`SELECT
    (SELECT count(*) FROM storage.buckets WHERE id IN ('pawon-menu','pawon-proofs')
      AND public IS FALSE AND file_size_limit=1000000 AND allowed_mime_types=ARRAY['image/webp'])=2 AS buckets,
    EXISTS (SELECT FROM pg_class WHERE oid='storage.objects'::regclass AND relrowsecurity) AS rls,
    EXISTS (SELECT FROM pg_policies WHERE schemaname='storage' AND tablename='objects'
      AND policyname='pawon_backend_only' AND permissive='RESTRICTIVE' AND cmd='ALL'
      AND roles @> ARRAY['authenticated','anon']::name[] AND qual IS NOT NULL AND with_check IS NOT NULL) AS policy`));
  if (!status?.buckets || !status.rls || !status.policy) throw new Error('Periksa kedua bucket privat dan kebijakan Storage.');
}
