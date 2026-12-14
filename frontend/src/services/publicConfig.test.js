import { it,expect } from 'vitest';
import { publicConfig, releaseConfig, hostingConfig } from '../../publicConfig.js';
import vercel from '../../vercel.json';

it('membatasi konfigurasi browser pada nilai publik dan HTTPS',()=>{
  expect(()=>publicConfig({VITE_APP_ORIGIN:'https://staging.example.test',VITE_API_URL:'/api',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_synthetic'},true)).not.toThrow();
  expect(()=>publicConfig({VITE_APP_ORIGIN:'http://staging.example.test'},true)).toThrow();
  expect(()=>publicConfig({VITE_API_URL:'https://api.example.test'},true)).toThrow();
  expect(()=>publicConfig({VITE_SUPABASE_PUBLISHABLE_KEY:'server-only'},true)).toThrow();
  expect(()=>publicConfig({VITE_UNLISTED:'value'},true)).toThrow();
});

it('rilis memerlukan proxy API, CAPTCHA dan CSP untuk proyek yang sama',()=>{
  const config=structuredClone(vercel);
  const api='https://api.example.test';
  const env={VITE_APP_ORIGIN:'https://app.example.test',VITE_SUPABASE_URL:'https://project.example.test',
    VITE_API_URL:'/api',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_synthetic',
    VITE_TURNSTILE_SITE_KEY:'synthetic',VITE_SUPABASE_STORAGE:'true',VITE_SUPABASE_REALTIME:'true'};
  const csp=config.headers[0].headers.find(header=>header.key.startsWith('Content-Security-Policy'));
  csp.value=csp.value.replaceAll(/(?:[\w-]+\.)+supabase\.co/g,'project.example.test');
  config.rewrites=[{source:'/api/:path*',destination:api+'/api/:path*'}];
  expect(()=>releaseConfig(env,config,api)).not.toThrow();
  expect(()=>releaseConfig({...env,VITE_TURNSTILE_SITE_KEY:''},config,api)).toThrow();
  expect(()=>releaseConfig({...env,VITE_SUPABASE_URL:'https://wrong.example.test'},config,api)).toThrow();
  expect(()=>releaseConfig(env,config,'https://other.example.test')).toThrow();
  expect(()=>releaseConfig(env,{...config,rewrites:[]},api)).toThrow();
  const ready = hostingConfig(env,vercel,api);
  expect(ready.rewrites[0]).toEqual(config.rewrites[0]);
  expect(ready.rewrites.at(-1).destination).toBe('/index.html');
  expect(ready.headers[0].headers[0].value).toContain('wss://project.example.test');
  expect(hostingConfig(env,ready,api)).toEqual(ready);
  expect(()=>hostingConfig(env,vercel,env.VITE_APP_ORIGIN)).toThrow();
  expect(()=>hostingConfig(env,vercel,'http://api.example.test')).toThrow();
});
