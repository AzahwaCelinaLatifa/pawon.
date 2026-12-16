import { createApi } from '../backend/src/app.js';
import { database, checkCloud } from '../backend/src/database.js';
import { supabaseIdentity } from '../backend/src/identity.js';
import { privateStorage } from '../backend/src/media.js';

async function initialize() {
  const storage = privateStorage();
  const identity = supabaseIdentity();
  if (!process.env.DATABASE_URL || !storage) throw new Error('Konfigurasi server belum lengkap.');
  const db = await database({ url: process.env.DATABASE_URL });
  try {
    if (db.provider !== 'supabase') throw new Error('Database staging tidak sesuai.');
    await checkCloud(db);
    return createApi(db, identity, { storage });
  } catch (error) {
    await db.close();
    throw error;
  }
}

// Bagikan satu proses inisialisasi dan pool per instance, termasuk saat permintaan bersamaan.
let ready;
export default async function handler(req, res) {
  ready ??= initialize().catch(error => {
    ready = undefined;
    throw error;
  });
  let app;
  try {
    app = await ready;
  } catch (error) {
    console.error('PAWON init', error.code || error.name);
    res.writeHead(503, { 'Content-Type':'application/json', 'Cache-Control':'no-store', 'Retry-After':'5' });
    return res.end(JSON.stringify({message:'Layanan PAWON belum siap.'}));
  }
  return app(req, res);
}
