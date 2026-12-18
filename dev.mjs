import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const child = (folder,args,env=process.env) => spawn(process.execPath,args,{
  cwd:fileURLToPath(new URL(folder + '/',import.meta.url)), stdio:'inherit', windowsHide:true, env,
});
const local = process.argv.includes('--local') || process.env.PAWON_LOCAL === '1';
const apiEnv = local ? {...process.env,DATABASE_URL:''} : process.env;
const api = child('backend',['--env-file-if-exists=.env','src/server.js'],apiEnv);
const ui = child('frontend',['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort']);
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const service of [api,ui]) if (service.exitCode === null) service.kill();
}
for (const service of [api,ui]) service.once('exit',code => stop(code ?? 1));
for (const signal of ['SIGINT','SIGTERM']) process.once(signal,() => stop(0));
