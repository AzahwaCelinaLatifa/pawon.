let clientPromise;
// Email links can open in a new tab. Only the SDK's pending PKCE flow
// belongs to the whole browser profile. Account sessions stay tab-local.
function storageFor(key) {
  return key.startsWith('pawon-account-') && key.endsWith('-code-verifier')
    ? window.localStorage : window.sessionStorage;
}
const storage = {
  getItem(key) { return storageFor(key).getItem(key); },
  setItem(key,value) { storageFor(key).setItem(key,value); },
  removeItem(key) { storageFor(key).removeItem(key); },
};

export async function supabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Layanan autentikasi belum terhubung.');
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key, {
    auth: { storage, flowType: 'pkce', detectSessionInUrl: false, persistSession: true, storageKey: 'pawon-account' },
  }));
  return clientPromise;
}

export async function authClient() {
  return (await supabaseClient()).auth;
}

export function authError(error) {
  if (error?.message === 'Layanan autentikasi belum terhubung.') return error.message;
  if (error?.code === 'invalid_credentials') return 'Email atau kata sandi salah.';
  if (error?.code === 'email_not_confirmed') return 'Verifikasi email sebelum masuk.';
  if (error?.status === 429) return 'Terlalu banyak percobaan. Coba lagi nanti.';
  if (error?.code === 'weak_password') return 'Gunakan kata sandi yang lebih kuat.';
  return 'Permintaan akun gagal. Periksa koneksi atau coba lagi.';
}

export function callbackUrl(flow) {
  if (!['pendaftaran','pendaftaran-tim','pemulihan'].includes(flow)) throw new Error('Alur akun tidak dikenal.');
  const local = import.meta.env.DEV && ['localhost','127.0.0.1'].includes(window.location.hostname);
  const origin = local ? window.location.origin : import.meta.env.VITE_APP_ORIGIN;
  if (!origin || origin !== window.location.origin || (!local && !origin.startsWith('https://'))) throw new Error('Alamat aplikasi belum disetujui.');
  const url = new URL('/akun/verifikasi',origin);
  url.searchParams.set('alur', flow);
  return url.href;
}
