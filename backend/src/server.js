import { createServer } from 'node:http';
import { once } from 'node:events';
import cron from 'node-cron';
import { database, checkSchema, checkCloud } from './database.js';
import { createApi } from './app.js';
import { supabaseIdentity } from './identity.js';
import { privateStorage } from './media.js';

const identity = supabaseIdentity();
const storage = privateStorage();
if (process.env.NODE_ENV==='production' && !storage) throw new Error('Konfigurasi server Storage privat wajib untuk produksi.');
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) throw new Error('Produksi memerlukan DATABASE_URL.');
const port = Number(process.env.PORT || 4310);
// Claim the API port before opening PGlite. A second local launch must never migrate a live database.
let app;
const server = createServer((req,res) => {
  if (app) return app(req,res);
  res.writeHead(503,{'Content-Type':'application/json','Retry-After':'3'});
  res.end(JSON.stringify({message:'Database PAWON sedang disiapkan.'}));
});
server.listen(port, process.env.HOST || '127.0.0.1');
await once(server,'listening');
let db;
try {
  db = await database({url:process.env.DATABASE_URL});
  const {tables} = process.env.NODE_ENV==='production'
    ? await checkCloud(db,{requireRealtime: process.env.PAWON_REQUIRE_REALTIME !== 'false'})
    : await checkSchema(db);
  if (db.backupPath) console.log('Cadangan sebelum migrasi tersimpan di backend/.backups.');
  app = createApi(db,identity,{storage});
  console.log('PAWON API aktif pada port ' + port + ' dengan ' + tables + ' tabel.');
} catch (error) {
  server.close();
  await db?.close();
  console.error('Database gagal disiapkan. Periksa konfigurasi dan migrasi.', error.code || error.name);
  process.exitCode = 1;
}
if (app) {
  const cleanup = cron.schedule('15 * * * *', async () => {
    try { await db.run(q => q('DELETE FROM "Invite" WHERE expires<=NOW() RETURNING role')); }
    catch (error) { console.error('Pembersihan undangan gagal',error.code); }
  }, { timezone:'Asia/Jakarta', noOverlap:true });
  for (const signal of ['SIGTERM','SIGINT']) process.once(signal, () => {
    cleanup.stop();
    server.close(() => db.close());
  });
}
