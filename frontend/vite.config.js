import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

import { readFileSync } from 'node:fs';
import { publicConfig, releaseConfig } from './publicConfig.js';

// A browser fixture must never fall back to the developer's running API.
const proxy = process.env.PAWON_TEST_PORT ? {} : { '/api': 'http://127.0.0.1:4310' };
export default defineConfig(({mode,command})=>{
  const env = loadEnv(mode,process.cwd(),'VITE_');
  publicConfig(env,command==='build');
  const sameOrigin = process.env.PAWON_DEPLOY_TARGET === 'vercel';
  const config = JSON.parse(readFileSync(new URL(sameOrigin ? '../vercel.json' : './vercel.json',import.meta.url),'utf8'));
  if (command==='build' && (process.env.VERCEL==='1' || mode==='release')) {
    releaseConfig(env,config,sameOrigin ? '/api' : process.env.PAWON_API_ORIGIN);
  }
  const headers = Object.fromEntries(config.headers[0].headers.map(({key,value})=>[key,value]));
  const origin = env.VITE_SUPABASE_URL || 'http://127.0.0.1:4199';
  const csp = 'Content-Security-Policy-Report-Only';
  headers[csp] = headers[csp].replaceAll('https://vcdlmjogjbwkwsxnagge.supabase.co',origin)
    .replaceAll('wss://vcdlmjogjbwkwsxnagge.supabase.co',origin.replace(/^http/,'ws'));
  delete headers['Strict-Transport-Security'];
  return { plugins:[react(),tailwind()],server:{proxy,headers,
    warmup:process.env.PAWON_TEST_PORT ? {clientFiles:['./src/app/main.jsx']} : undefined,
    allowedHosts:['.ngrok-free.dev']},preview:{proxy,headers} };
});
