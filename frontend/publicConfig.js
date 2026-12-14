const names = new Set(['VITE_APP_ORIGIN','VITE_SUPABASE_URL','VITE_SUPABASE_PUBLISHABLE_KEY',
  'VITE_SUPABASE_STORAGE','VITE_SUPABASE_REALTIME','VITE_API_URL','VITE_TURNSTILE_SITE_KEY']);

export function publicConfig(env,build) {
  for (const [key,value] of Object.entries(env)) {
    if (!names.has(key) || /sb_secret_|service_role|postgres(?:ql)?:\/\/|eyJ[A-Za-z0-9_-]+\./i.test(value))
      throw new Error('Konfigurasi publik tidak diizinkan. Periksa nama dan jenis nilai tanpa mencetaknya.');
  }
  for (const key of ['VITE_APP_ORIGIN','VITE_SUPABASE_URL']) {
    if (!env[key]) continue;
    let url;
    try { url = new URL(env[key]); } catch {throw new Error('Alamat publik tidak valid.');}
    if (url.origin!==env[key] || (url.protocol!=='https:' && (build || url.protocol!=='http:' || !['localhost','127.0.0.1'].includes(url.hostname))))
      throw new Error('Gunakan origin HTTPS tanpa path atau parameter.');
  }
  if (env.VITE_API_URL && env.VITE_API_URL!=='/api') throw new Error('Hubungkan backend melalui proxy /api pada origin yang sama.');
  if (env.VITE_SUPABASE_PUBLISHABLE_KEY && !/^sb_publishable_[\w-]+$/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY))
    throw new Error('Browser hanya boleh menggunakan publishable key.');
  for (const key of ['VITE_SUPABASE_STORAGE','VITE_SUPABASE_REALTIME']) {
    if (env[key] && !['true','false'].includes(env[key])) throw new Error('Opsi layanan harus berupa true atau false.');
  }
  if (env.VITE_TURNSTILE_SITE_KEY && !/^[\w-]+$/.test(env.VITE_TURNSTILE_SITE_KEY)) throw new Error('Site key tidak valid.');
}

// Only a complete public deployment may use the release build.
export function releaseConfig(env,config,apiOrigin) {
  publicConfig(env,true);
  if (!env.VITE_APP_ORIGIN || !env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      !env.VITE_TURNSTILE_SITE_KEY || env.VITE_SUPABASE_STORAGE!=='true' || env.VITE_API_URL!=='/api')
    throw new Error('Lengkapi konfigurasi akun, CAPTCHA, Storage dan API sebelum rilis.');
  const url = new URL(apiOrigin);
  if (url.origin!==apiOrigin || url.protocol!=='https:' || [env.VITE_APP_ORIGIN,env.VITE_SUPABASE_URL].includes(apiOrigin))
    throw new Error('Tentukan origin HTTPS layanan API PAWON yang terpisah.');
  const route=config.rewrites?.[0];
  if (route?.source!=='/api/:path*' || route.destination!==apiOrigin+'/api/:path*')
    throw new Error('Atur rewrite /api ke origin layanan yang disetujui sebelum fallback SPA.');
  const headers=config.headers?.find(rule=>rule.source==='/(.*)')?.headers ?? [];
  const csp=headers.find(h=>/^Content-Security-Policy(-Report-Only)?$/i.test(h.key))?.value || '';
  const allowed=(directive,value)=>csp.split(';').map(part=>part.trim().split(/\s+/))
    .some(([name,...sources])=>name===directive && sources.includes(value));
  const project=env.VITE_SUPABASE_URL;
  if (!allowed('img-src',project) || !allowed('connect-src',project) ||
      (env.VITE_SUPABASE_REALTIME==='true' && !allowed('connect-src',project.replace(/^https:/,'wss:'))) ||
      !allowed('frame-ancestors',"'none'") || !allowed('script-src','https://challenges.cloudflare.com'))
    throw new Error('Cocokkan CSP dengan origin proyek dan CAPTCHA.');
}
