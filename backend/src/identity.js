import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function supabaseIdentity() {
  if (process.env.NODE_ENV!=='production' && !process.env.SUPABASE_URL && !process.env.VITE_SUPABASE_URL) {
    try { loadEnvFile(fileURLToPath(new URL('../../frontend/.env.local', import.meta.url))); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Lengkapi konfigurasi Supabase Auth di backend/.env.');
  const origin = new URL(url);
  if (origin.origin!==url || !key.startsWith('sb_publishable_') ||
    (origin.protocol!=='https:' && !(process.env.NODE_ENV!=='production' && origin.protocol==='http:' && ['localhost','127.0.0.1'].includes(origin.hostname))))
    throw new Error('Periksa origin dan publishable key Supabase.');
  return async (authorization) => {
    if (!authorization?.startsWith('Bearer ')) throw new ApiError(401, 'Silakan masuk kembali.');
    const response = await fetch(new URL('/auth/v1/user', url), {
      headers: { apikey: key, authorization }, redirect:'error', signal: AbortSignal.timeout(10000),
    }).catch(() => { throw new ApiError(503, 'Layanan akun tidak dapat dihubungi.'); });
    if (response.status >= 500) throw new ApiError(503, 'Layanan akun belum tersedia.');
    if (!response.ok) throw new ApiError(401, 'Sesi telah berakhir.');
    const user = await response.json();
    if (!user.id || !user.email || !user.email_confirmed_at) throw new ApiError(403, 'Verifikasi email dahulu.');
    return { id: user.id, email: user.email.toLowerCase(), name: String(user.user_metadata?.name || user.email).trim().slice(0,100) };
  };
}
