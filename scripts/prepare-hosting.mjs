import { readFile, writeFile } from 'node:fs/promises';
import { hostingConfig } from '../frontend/publicConfig.js';

const file = new URL('../frontend/vercel.json', import.meta.url);
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.startsWith('VITE_')));
const template = JSON.parse(await readFile(file,'utf8'));
const config = hostingConfig(env,template,process.env.PAWON_API_ORIGIN);
if (process.argv.includes('--write')) {
  await writeFile(file, JSON.stringify(config,null,2) + '\n');
  console.log('Konfigurasi hosting disiapkan pada frontend/vercel.json. Periksa sebelum build.');
} else {
  console.log('Konfigurasi hosting valid. Tidak ada berkas yang ditulis.');
}
