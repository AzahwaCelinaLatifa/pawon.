import { authClient } from './auth.js';

export async function businessApi(path, body, method = body ? 'POST' : 'GET') {
  const auth = await authClient();
  const { data, error } = await auth.getSession();
  if (error || !data.session) throw Object.assign(new Error('Masuk kembali untuk mengakses ruang usaha.'), { status:401 });
  const response = await fetch((import.meta.env.VITE_API_URL || '/api') + path, {
    method, redirect:'error', cache:'no-store', referrerPolicy:'no-referrer',
    headers: { Authorization: 'Bearer ' + data.session.access_token, 'Content-Type':body instanceof Blob ? body.type : 'application/json' },
    body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const failure = new Error(result?.message || 'Server PAWON belum dapat dijangkau.');
    failure.status = response.status;
    throw failure;
  }
  return result;
}

export function businessKey(id) {
  return ['business', id];
}
