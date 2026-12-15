import { randomUUID } from 'node:crypto';
import express from 'express';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';
import { ApiError } from './identity.js';
import { audit } from './security.js';

const buckets = {menu:'pawon-menu',proof:'pawon-proofs'};
const types = {'image/png':'png','image/jpeg':'jpeg','image/webp':'webp'};
const maxPixels = 16000000;
const unavailable = () => new ApiError(503,'Penyimpanan privat belum tersedia.');

export function privateStorage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key || !key.startsWith('sb_secret_') || !url.startsWith('https://') || new URL(url).origin!==url) return null;
  const client = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  async function run(call) {
    const {data,error} = await call;
    if (error) throw unavailable();
    return data;
  }
  return {
    put:(bucket,path,bytes)=>run(client.storage.from(bucket).upload(path,bytes,{contentType:'image/webp',upsert:false})),
    remove:(bucket,path)=>run(client.storage.from(bucket).remove([path])),
    async sign(bucket,path,ttl) {
      const result = await run(client.storage.from(bucket).createSignedUrl(path,ttl));
      if (new URL(result.signedUrl).origin !== new URL(url).origin) throw unavailable();
      return result.signedUrl;
    },
  };
}

export async function normalizeImage(bytes,type) {
  if (!Object.hasOwn(types,type) || !Buffer.isBuffer(bytes) || !bytes.length) throw new ApiError(415,'Gunakan JPEG, PNG atau WebP.');
  if (bytes.length > 10000000) throw new ApiError(413,'Berkas melebihi 10 MB.');
  let output;
  try {
    const image = sharp(bytes,{limitInputPixels:maxPixels,failOn:'warning'});
    const meta = await image.metadata();
    if (meta.format !== types[type] || (meta.pages ?? 1)!==1 || !meta.width || !meta.height || meta.width*meta.height > maxPixels)
      throw new Error('image');
    output = await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  } catch {
    throw new ApiError(422,'Gambar tidak valid atau dimensinya terlalu besar.');
  }
  if (output.length > 1000000) throw new ApiError(413,'Pilih gambar yang lebih kecil.');
  return output;
}

function allow(actor,kind,method) {
  const allowed = kind==='menu'
    ? actor.permissions.includes('kitchen') && (method==='GET' || (method==='POST' && actor.permissions.includes('menu')))
    : kind==='proof' && (['GET','POST'].includes(method) ? actor.permissions.includes('finance')
      : ['PUT','DELETE'].includes(method) && actor.role==='owner');
  if (!allowed) throw new ApiError(403,'Akses berkas tidak diizinkan.');
}

export function mountMedia(app,db,workspace,storage,limit) {
  const route = '/api/businesses/:id/media/:kind/:ref';
  app.all(route,limit,async (req,res,next)=>{
    const {id,kind,ref} = req.params;
    if (!Object.hasOwn(buckets,kind) || !/^[a-zA-Z0-9-]{1,100}$/.test(ref)) throw new ApiError(400,'Berkas tidak dikenal.');
    const row = await db.run(q=>workspace(q,id,req.user.id));
    allow(row.actor,kind,req.method);
    if (!storage) throw unavailable();
    next();
  },express.raw({type:()=>true,limit:10000000,inflate:false}),async (req,res)=>{
    const {id,kind,ref} = req.params;
    const bucket = buckets[kind];
    const method = req.method;
    const buffer = ['POST','PUT'].includes(method) ? await normalizeImage(req.body,req.get('content-type')) : null;
    let uploaded,obsolete;
    const output = await db.run(async q=>{
      const row = await workspace(q,id,req.user.id,true);
      allow(row.actor,kind,method);
      const payment = kind==='proof';
      if (payment && !row.data.payments.some(p=>p.id===ref)) throw new ApiError(404,'Pembayaran tidak ditemukan.');
      const [old] = payment ? await q("SELECT object_id FROM pawon_private.media WHERE business=$1 AND payment=$2 AND kind='proof' AND removed IS NULL",[id,ref]) : [];
      if (method==='GET') {
        const name = payment ? old?.object_id : row.data.menus.find(m=>m.id===ref)?.photo?.split('/')[1];
        if (!name || !/^[a-f0-9-]{36}\.webp$/.test(name)) throw new ApiError(404,'Berkas belum tersedia.');
        const ttl = payment ? 60 : 300;
        const url = await storage.sign(bucket,id+'/'+name,ttl);
        await audit(q,id,req.user.id,kind+'.read');
        return {url,expiresIn:ttl};
      }
      if (method==='POST' && old) throw new ApiError(409,'Bukti sudah ada.');
      if (method!=='POST' && !old) throw new ApiError(404,'Bukti belum tersedia.');
      if (old) {
        await q('UPDATE pawon_private.media SET removed=now() WHERE business=$1 AND object_id=$2 RETURNING object_id',[id,old.object_id]);
        obsolete = id+'/'+old.object_id;
      }
      if (buffer) {
        const name = randomUUID()+'.webp';
        await storage.put(bucket,id+'/'+name,buffer);
        uploaded = id+'/'+name;
        await q('INSERT INTO pawon_private.media(business,object_id,kind,payment,author,resource) VALUES($1,$2,$3,$4,$5,$6) RETURNING object_id',
          [id,name,kind,payment ? ref : null,req.user.id,ref]);
      }
      await audit(q,id,req.user.id,kind+'.'+method.toLowerCase());
      return payment ? {saved:!!buffer} : {path:uploaded};
    }).catch(async error=>{
      if (uploaded) await storage.remove(bucket,uploaded).catch(()=>console.warn('media.cleanup_pending'));
      throw error;
    });
    if (obsolete) await storage.remove(bucket,obsolete).catch(()=>console.warn('media.cleanup_pending'));
    res.status(method==='POST'?201:200).json(output);
  });
}
