import {database,checkCloud,schemaVersion} from './database.js';
let db;
try {
  if (!process.env.DATABASE_URL) throw new Error('Isi DATABASE_URL di backend/.env.');
  db = await database({url:process.env.DATABASE_URL});
  const status = await checkCloud(db,{requireRealtime: process.env.PAWON_REQUIRE_REALTIME !== 'false'});
  console.log(status.tables+' tabel terverifikasi, RLS aktif, migrasi '+schemaVersion+' dan kedua bucket privat siap.');
  console.log('Publikasi Realtime tersedia:',status.realtime);
} catch (error) {
  console.error(process.env.DATABASE_URL ? 'Pemeriksaan koneksi, skema atau RLS gagal. Kode ' + (error.errorCode || error.code || error.name) : error.message);
  process.exitCode=1;
} finally {
  await db?.close();
}
