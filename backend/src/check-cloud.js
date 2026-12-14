import {database,checkSchema,checkPrivateStorage} from './database.js';
let db;
try {
  if (!process.env.DATABASE_URL) throw new Error('Isi DATABASE_URL di backend/.env.');
  db = await database({url:process.env.DATABASE_URL});
  const status = await checkSchema(db);
  console.log(status.tables+' tabel terverifikasi, RLS aktif, migrasi operasional selesai.');
  const [features] = await db.run(q => q(`SELECT
    to_regclass('storage.buckets') IS NOT NULL AS storage,
    EXISTS(SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='WorkspaceSignal') AS realtime`));
  if (features.storage) {
    await checkPrivateStorage(db);
    console.log('Kedua bucket privat dan kebijakan Storage tersedia.');
  }
  console.log('Publikasi Realtime tersedia:',features.realtime);
} catch (error) {
  console.error(process.env.DATABASE_URL ? 'Pemeriksaan koneksi, skema atau RLS gagal. Kode ' + (error.code || error.name) : error.message);
  process.exitCode=1;
} finally {
  await db?.close();
}
