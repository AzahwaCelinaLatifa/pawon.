import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const checks=[
  /sb_secret_[A-Za-z0-9_-]{16,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /postgres(?:ql)?:\/\/[^\s/:]+:[^\s@]{8,}@/i,
  /eyJ[A-Za-z0-9_-]{25,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/,
  /VITE_[A-Z0-9_]*(?:SERVICE_ROLE|SECRET_KEY|PRIVATE_KEY|DATABASE_URL|PASSWORD)\s*[:=]/i,
  /(?:SUPABASE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY|TURNSTILE_SECRET_KEY)[ \t]*[:=][ \t]*['"]?[A-Za-z0-9_-]{15,}/,
];
const keyName='SUPABASE_'+'SECRET_KEY';
const assignment=checks.at(-1);
if (['\n','\r\n'].some(end=>assignment.test(keyName+'= '+end+'NEXT_CONFIGURATION=')) ||
    !assignment.test(keyName+' = "'+'x'.repeat(30)+'"')) throw Error('Uji pembacaan konfigurasi gagal');
const issues=new Set();
const ignored=new Set(['.git','node_modules','test-results','playwright-report','menu-check','overlay-check','.postgres','.backups','dist']);
const privateFile=path=>/(^|[\\/])(?:\.env(?:\..+)?|\.backups|\.postgres|.*\.(?:pem|p12|pfx|dump))($|[\\/])/.test(path) && !path.endsWith('.env.example');
async function scan(path) {
  const name=relative(root,path);
  if (privateFile(name)) {issues.add('Berkas privat terlacak'); return;}
  if (!/\.(?:[cm]?js|jsx|tsx?|css|json|yaml|yml|html|md|sql|prisma|txt|example|map)$/i.test(name)) return;
  const code=await readFile(path,'utf8');
  if (checks.some(pattern=>pattern.test(code))) issues.add('Indikasi rahasia pada '+name);
}
async function walk(dir,build=false) {
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,item.name);
    if (item.isSymbolicLink() || ignored.has(item.name) || (!build && privateFile(path))) continue;
    if (item.isDirectory()) await walk(path,build);
    else await scan(path);
  }
}
if (process.env.CI==='true') {
  const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
  for(const path of tracked) await scan(join(root,path));
} else await walk(root);
for(const dir of ['backend','frontend']) {
  const lock=JSON.parse(await readFile(join(root,dir,'package-lock.json'),'utf8'));
  for(const [path,item] of Object.entries(lock.packages)) {
    if(!path) continue;
    if (item.inBundle && !item.resolved) {
      const split=path.lastIndexOf('/node_modules/');
      const parent=lock.packages[path.slice(0,split)];
      // npm verifies bundled children as part of the parent archive.
      if (split>0 && parent?.bundleDependencies?.includes(path.slice(split+14)) && parent.integrity?.startsWith('sha512-')) continue;
    }
    if(!item.resolved?.startsWith('https://registry.npmjs.org/') || !/^sha512-/.test(item.integrity ?? ''))
      issues.add('Periksa asal dan integritas dependensi '+dir+'/'+path);
  }
}
const dist=join(root,'frontend/dist');
await stat(join(dist,'index.html'));
await walk(dist,true);
if(issues.size) {
  for(const issue of issues) console.error(issue);
  process.exitCode=1;
} else console.log('Pemeriksaan statis sumber, lockfile dan build selesai tanpa kecocokan pola rahasia.');
