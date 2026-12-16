import { spawnSync } from 'node:child_process';

// Hanya variabel publik yang diteruskan ke build Vite.
const env = { ...process.env, PAWON_DEPLOY_TARGET: 'vercel' };
for (const name of ['DATABASE_URL', 'SUPABASE_SECRET_KEY']) delete env[name];
// Metadata otomatis dari preset Vite Vercel tidak termasuk konfigurasi publik PAWON.
for (const name of Object.keys(env)) {
  if (name.startsWith('VITE_VERCEL_')) delete env[name];
}
const build = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--mode', 'release'], {
  cwd: new URL('../frontend/', import.meta.url), env, stdio: 'inherit',
});
if (build.error) throw build.error;
process.exitCode = build.status ?? 1;
