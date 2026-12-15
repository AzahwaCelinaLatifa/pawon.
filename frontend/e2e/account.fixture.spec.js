import { expect, test } from '@playwright/test';
import { Buffer } from 'node:buffer';
import { database } from '../../backend/src/database.js';
import { createApi } from '../../backend/src/app.js';
import { once } from 'node:events';
import { verifyRoles } from './roleFixture.js';
import { cloudFixture, seedKitchen, syntheticStorage } from './cloudFixture.js';

const user = { id: '0c504759-143d-46a0-b035-94b33ccff701', email: 'uji@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, identities: [] };
const segment = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const token = [segment({ alg: 'HS256', typ: 'JWT' }), segment({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }), 'bG9jYWw'].join('.');
const session = { user, access_token: token, refresh_token: 'local-refresh', token_type: 'bearer', expires_in: 3600 };

async function mockIdentity(page) {
  const calls = [];
  await page.route('http://127.0.0.1:4199/auth/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const endpoint = url.pathname.split('/').pop();
    const method = request.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS', 'Access-Control-Allow-Headers': '*' } });
    calls.push({ endpoint, method, body: request.postDataJSON(), url });
    const responses = { signup: user, recover: {}, token: session, user, logout: {} };
    if (!(endpoint in responses)) throw new Error('Endpoint tak terduga ' + endpoint);
    await route.fulfill({ json: responses[endpoint], headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  return calls;
}

test('demo dengan konfigurasi cloud tidak membuka akses akun atau file privat',async ({page})=>{
  const calls=await mockIdentity(page);
  const api=[];
  await page.route('**/api/**',route=>{api.push('api');return route.abort();});
  await page.goto('/masuk');
  await page.getByRole('link',{name:'Jelajahi mode demo'}).click();
  await page.getByRole('button',{name:/Bu Rina/}).click();
  await expect(page).toHaveURL('/usaha');
  await page.evaluate(async()=>{
    const {workspaceService}=await import('/src/services/workspace.js');
    await workspaceService.update(data=>({...data,menus:data.menus.map(menu=>({...menu,photo:'contoh/nasi.webp'}))}));
  });
  await page.goto('/usaha/menu');
  await expect(page.getByText('Foto belum dapat dimuat.')).toBeVisible();
  await page.goto('/usaha/profil');
  await expect(page.getByRole('link',{name:/Ganti peran demo/})).toBeVisible();
  await expect(page.getByText('Ubah kata sandi')).toHaveCount(0);
  expect(calls.length).toBe(0);
  expect(api.length).toBe(0);
});

test('hak halaman admin dan pekerja mengikuti izin terbaru',async ({page})=>{
  test.setTimeout(60000);
  await verifyRoles(page,mockIdentity,user,token);
});

test('CSP laporan dan CAPTCHA sintetis pada login, pendaftaran, pemulihan',async ({page})=>{
  test.skip(process.env.PAWON_CAPTCHA_FIXTURE!=='1','Khusus simulasi CAPTCHA');
  const calls=await mockIdentity(page);
  await page.route('https://challenges.cloudflare.com/turnstile/**',route=>route.fulfill({
    contentType:'application/javascript',
    body:"window.turnstile={render(el,opts){const b=document.createElement('button');b.type='button';b.innerText='Verifikasi lokal';b.onclick=()=>opts.callback('synthetic-response');el.append(b);return 'demo'},remove(){}}",
  }));
  for(const [path,button,endpoint] of [['/daftar','Buat akun','signup'],['/masuk','Masuk','token'],['/lupa-kata-sandi','Kirim tautan','recover']]){
    const response=await page.goto(path);
    const csp=response.headers()['content-security-policy-report-only'];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("script-src 'self' https://challenges.cloudflare.com");
    await page.getByLabel('Email').fill(user.email);
    if(path==='/daftar') await page.getByLabel('Nama lengkap').fill('Pemilik Uji');
    if(path!=='/lupa-kata-sandi') await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
    const submit=page.getByRole('button',{name:button,exact:true});
    await expect(submit).toBeDisabled();
    await page.getByRole('button',{name:'Verifikasi lokal'}).click();
    await submit.click();
    await expect.poll(()=>calls.some(c=>c.endpoint===endpoint && c.body?.gotrue_meta_security?.captcha_token==='synthetic-response')).toBe(true);
  }
});

test('foto menu tampil di sesi kedua lewat WorkspaceSignal', async ({ page, browser, baseURL }) => {
  test.skip(process.env.PAWON_CLOUD_FIXTURE !== '1', 'Aktifkan simulasi Storage dan Realtime');
  test.setTimeout(90000);
  const db = await database({memory:true});
  const storage = syntheticStorage();
  const server = createApi(db, async header => {
    expect(header).toBe('Bearer ' + token);
    return {id:user.id,email:user.email,name:'Pemilik Uji'};
  },{storage}).listen(0,'127.0.0.1');
  await once(server,'listening');
  const second = await browser.newContext({baseURL,viewport:{width:390,height:844}});
  try {
    const api = 'http://127.0.0.1:' + server.address().port;
    const id = await seedKitchen(db,api,token);
    const cloud = cloudFixture(db,id,storage.files);
    const viewer = await second.newPage();
    const requests = [];
    await Promise.all([page,viewer].map(async client => {
      await mockIdentity(client);
      await cloud.connect(client);
      await client.route('**/api/**', async route => {
        const {pathname,search} = new URL(route.request().url());
        const response = await route.fetch({url:api + pathname + search});
        if (pathname.endsWith('/commands')) {
          requests.push(route.request().postDataJSON().requestId);
          expect(response.ok()).toBeTruthy();
          // Drop the acknowledgement after the first successful database commit.
          if (requests.length === 1) return route.abort('failed');
        }
        await route.fulfill({response});
      });
      const loginResponse = await client.goto('/masuk');
      expect(loginResponse.headers()['content-security-policy-report-only']).toContain('http://127.0.0.1:4199');
      await client.getByLabel('Email').fill(user.email);
      await client.getByLabel('Kata sandi').fill('sandi-untuk-uji');
      await client.getByRole('button',{name:'Masuk'}).click();
      await client.getByText('Dapur Uji',{exact:true}).click({timeout:10000});
      await expect(client).toHaveURL('/usaha');
      const menuResponse = await client.goto('/usaha/menu');
      expect(menuResponse.headers()['content-security-policy-report-only']).toContain("img-src 'self' blob: data: http://127.0.0.1:4199");
      await expect(client.getByRole('heading',{name:'Daftar menu'})).toBeVisible();
    }));
    await expect.poll(() => cloud.listeners.size).toBe(2);
    await page.getByText('Tambah menu',{exact:true}).click();
    await expect(page.getByLabel('Nama menu')).toHaveValue('Nasi putih');
    await page.getByLabel('Komponen 1',{exact:true}).fill('Nasi');
    await page.getByLabel('Variasi').fill('Setengah nasi');
    await page.getByLabel('Harga per porsi').fill('5000');
    await page.getByLabel('Foto menu').setInputFiles('src/assets/order-meal.png');
    await page.getByRole('button',{name:'Tambah bahan'}).click();
    await page.getByRole('combobox',{name:'Bahan',exact:true}).selectOption({label:'Beras (g)'},{timeout:5000});
    await page.getByLabel('Takaran per porsi').fill('100');
    await page.getByRole('button',{name:'Simpan menu'}).click();
    await expect(page.getByRole('alert')).toContainText('Coba simpan lagi');
    await page.getByRole('button',{name:'Simpan menu'}).click();
    const image = client => client.getByRole('img',{name:'Nasi putih'});
    await expect(image(page)).toBeVisible();
    expect(requests).toHaveLength(2);
    expect(requests[1]).toBe(requests[0]);
    expect(cloud.files.size).toBe(1);
    await expect(image(viewer)).toHaveCount(0);
    const changed = viewer.waitForResponse(r => r.url().endsWith('/api/businesses/' + id) && r.ok(),{timeout:5000});
    await cloud.publish();
    const current = await (await changed).json();
    expect(current.data.menus).toHaveLength(1);
    expect(current.data.menus[0]).toMatchObject({kind:'package',variation:'Setengah nasi',components:[{category:'Makanan pokok',name:'Nasi'}]});
    expect(current.data.menus[0].photo).toBe([...cloud.files.keys()][0]);
    await expect(image(viewer)).toBeVisible();
    const width = await image(viewer).evaluate(img => img.naturalWidth);
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(720);
    await page.getByRole('link',{name:'Buka kumpulan resep'}).click();
    await page.getByRole('link',{name:'Buat versi resep'}).click();
    await page.getByLabel('Cara membuat').fill('Cuci beras');
    await page.getByLabel('Alat dan waktu').fill('Kukusan · 30 menit');
    await page.getByRole('button',{name:'Simpan sebagai versi baru'}).click();
    await expect(page.getByText('Versi 2 · Sedang digunakan')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Kukusan · 30 menit')).toBeVisible();
    await expect(page.getByText('Cuci beras')).toBeVisible();
  } finally {
    await second.close();
    await page.close();
    server.close();
    await db.close();
  }
});

test('akun terverifikasi membuat usaha dan menyimpan pengaturan di PostgreSQL', async ({ page }) => {
  test.setTimeout(65000);
  const db = await database({memory:true});
  const server = createApi(db, async header => {
    expect(header).toBe('Bearer ' + token);
    return { id:user.id, email:user.email, name:'Pemilik Uji' };
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  try {
    await mockIdentity(page);
    await page.route('**/api/**', route => {
      const target = new URL(route.request().url());
      target.port = String(server.address().port);
      return route.fetch({url:target.href}).then(response => route.fulfill({response}));
    });
    await page.goto('/masuk');
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
    await page.getByRole('button', {name:'Masuk'}).click();
    await expect(page.getByText(/Belum ada ruang usaha/)).toBeVisible();
    await expect(page.locator('.picker-row')).toHaveCount(0);
    await expect(page.getByText(/Bu Rina|Sari|Dewi/)).toHaveCount(0);
    await page.getByLabel('Nama usaha').fill('Dapur Uji');
    await page.getByRole('button', {name:'Buat ruang usaha'}).click();
    await expect(page).toHaveURL('/usaha/onboarding');
    await expect(page.getByLabel('Nama usaha')).toHaveValue('Dapur Uji');
    await page.getByRole('button',{name:'Saya dibantu tim'}).click();
    await page.getByLabel(/Kapasitas harian/).fill('80');
    await page.getByRole('button',{name:'Lanjutkan'}).click();
    await page.getByLabel('Menu pertama').fill('Ayam bakar');
    await page.getByRole('button',{name:'Periksa data usaha'}).click();
    await expect(page.getByText('Ayam bakar')).toBeVisible();
    await page.getByRole('button',{name:'Mulai kelola usaha'}).click();
    await expect(page).toHaveURL('/usaha');
    const [row] = await db.run(query => query('SELECT data,revision FROM "Business"'));
    expect(row.revision).toBe(1);
    expect(row.data.setup.portions).toBe(80);
    expect(row.data.setup.firstMenu).toBe('Ayam bakar');
    expect(row.data.orders).toBeUndefined();
    const orders = await db.run(query => query('SELECT id FROM "CustomerOrder"'));
    expect(orders).toHaveLength(0);
    await page.reload();
    await expect(page.getByRole('heading',{name:'Hari ini di dapur'})).toBeVisible();
    await expect(page.getByRole('main').getByText(/Pemilik Uji · Mode Tim/)).toHaveCount(0);
    await page.goto('/usaha/profil');
    await page.getByLabel('Nama usaha').fill('Dapur Setelah Muat Ulang');
    await page.getByRole('button',{name:'Simpan profil'}).click();
    await expect(page).toHaveURL('/usaha/pengaturan');
    await expect(page.locator('.settings-page > p')).toHaveCount(0);
    await expect(page.locator('.header-identity b')).toHaveText('Dapur Setelah Muat Ulang');
    const settings=page.locator('.settings-page');
    await expect(settings.getByRole('link',{name:'Ganti ruang usaha'})).toHaveAttribute('href','/akun');
    await expect(settings.getByRole('link',{name:'Atur kata sandi baru'})).toHaveAttribute('href','/akun/sandi');
    await page.goto('/usaha/lainnya');
    await page.getByText('Pintasan lain',{exact:true}).click();
    await expect(page.locator('main').getByRole('link',{name:'Ganti ruang usaha'})).toHaveAttribute('href','/akun');
    await page.locator('main').getByRole('link',{name:'Pengaturan',exact:true}).click();
    await expect(settings).toBeVisible();
    await page.getByRole('link',{name:'Keluar dari akun'}).click();
    await page.getByRole('button',{name:'Ya, keluar'}).click();
    await expect(page).toHaveURL('/masuk');
    await page.reload();
    await expect(page.getByLabel('Email')).toBeVisible();
  } finally {
    server.close();
    await db.close();
  }
});

test('pendaftaran, verifikasi PKCE, keluar dan masuk lewat SDK', async ({ page }) => {
  const calls = await mockIdentity(page);
  await page.goto('/daftar');
  await page.getByLabel('Nama lengkap').fill('Pemilik Contoh');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByRole('status')).toContainText('Periksa email');
  await expect(page.getByText(/mengonfirmasi lewat HP/)).toBeVisible();
  await expect(page.getByRole('link',{name:'Masuk setelah konfirmasi'})).toHaveAttribute('href','/masuk');
  const signup = calls.find((call) => call.endpoint === 'signup');
  expect(signup.body.code_challenge).toBeTruthy();
  const callback = new URL(signup.url.searchParams.get('redirect_to'));
  callback.searchParams.set('code', 'kode-uji');
  const emailTab = await page.context().newPage();
  const confirmed = await mockIdentity(emailTab);
  await emailTab.goto(callback.href);
  await expect(emailTab.getByText(user.email)).toBeVisible();
  expect(confirmed.find(call=>call.endpoint==='token').body.code_verifier).toBeTruthy();
  await emailTab.getByRole('button', { name: 'Keluar' }).click();
  await expect(emailTab).toHaveURL('/masuk');
  await emailTab.close();
  await page.getByRole('link',{name:'Masuk setelah konfirmasi'}).click();
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText(user.email)).toBeVisible();
  expect(calls.some((call) => call.url.searchParams.get('grant_type') === 'password')).toBeTruthy();
  await page.getByRole('link',{name:'Atur kata sandi baru'}).click();
  await expect(page.getByLabel('Ulangi kata sandi')).toBeVisible();
});

test('pendaftar undangan kembali ke formulir tim tanpa usaha contoh',async ({page})=>{
  const calls=await mockIdentity(page);
  await page.route('**/api/businesses',route=>route.fulfill({json:[]}));
  await page.goto('/undangan');
  await page.getByRole('link',{name:'Buat akun'}).click();
  await page.getByLabel('Nama lengkap').fill('Anggota Uji');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
  await page.getByRole('button',{name:'Buat akun'}).click();
  await expect(page.getByRole('status')).toContainText('Periksa email');
  const callback=new URL(calls.find(call=>call.endpoint==='signup').url.searchParams.get('redirect_to'));
  expect(callback.searchParams.get('alur')).toBe('pendaftaran-tim');
  callback.searchParams.set('code','kode-uji-tim');
  await page.goto(callback.href);
  await expect(page.getByLabel('Kode undangan')).toBeVisible();
  await expect(page.getByText('Buat ruang usaha')).toHaveCount(0);
  await expect(page.locator('.picker-row')).toHaveCount(0);
});

test('respons pemulihan sama untuk akun yang tidak dikenal',async ({page})=>{
  await mockIdentity(page);
  await page.route('**/auth/v1/recover**',route=>route.request().method()==='OPTIONS'?route.fallback():route.fulfill({
    status:400,headers:{'Access-Control-Allow-Origin':'*'},json:{code:'user_not_found',message:'synthetic only'},
  }));
  await page.goto('/lupa-kata-sandi');
  await page.getByLabel('Email').fill('belum-ada@example.test');
  await page.getByRole('button',{name:'Kirim tautan'}).click();
  await expect(page.getByRole('heading',{name:'Periksa emailmu'})).toBeVisible();
  await expect(page.getByText(/Jika emailmu terdaftar/)).toBeVisible();
});

test('tautan pemulihan membuka formulir sandi dan menyimpan perubahan', async ({ page }) => {
  const calls = await mockIdentity(page);
  await page.goto('/lupa-kata-sandi');
  await page.getByLabel('Email').fill(user.email);
  await page.getByRole('button', { name: 'Kirim tautan' }).click();
  await expect(page.getByRole('heading',{name:'Periksa emailmu'})).toBeVisible();
  const callback = new URL(calls.find((call) => call.endpoint === 'recover').url.searchParams.get('redirect_to'));
  callback.searchParams.set('code', 'kode-pemulihan');
  await page.goto(callback.href);
  await page.getByLabel('Kata sandi baru').fill('sandi-baru-untuk-uji');
  await page.getByLabel('Ulangi kata sandi').fill('tidak-sama');
  await page.getByRole('button', { name: 'Simpan dan masuk kembali' }).click();
  await expect(page.getByRole('alert')).toContainText('harus sama');
  expect(calls.some(call => call.method === 'PUT')).toBe(false);
  await page.getByLabel('Ulangi kata sandi').fill('sandi-baru-untuk-uji');
  await page.getByRole('button', { name: 'Simpan dan masuk kembali' }).click();
  await expect(page).toHaveURL('/masuk');
  expect(calls.find((call) => call.method === 'PUT')?.body.password).toBe('sandi-baru-untuk-uji');
});

for (const width of [390,1440]) {
  test('tampilan akun dan undangan ' + width,async({page}, info) => {
    test.setTimeout(75000);
    await page.setViewportSize({width,height:width===390?844:960});
    const calls = await mockIdentity(page);
    const capture = async name => {
      await page.mouse.move(1,1);
      await page.locator('main h1, main.splash').waitFor();
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all(Array.from(document.images,img=>img.decode()));
        await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));
      });
      const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,...Array.from(document.images,image=>image.naturalWidth)]);
      expect(dims[0]).toBe(width);
      expect(dims.slice(1).every(s=>s>0)).toBe(true);
      await page.screenshot({path:info.outputPath(name + '.png'), animations:'disabled'});
      if(process.env.PAWON_CAPTURE_ACCOUNT==='1') await page.screenshot({path:'../docs/visual/account/'+name+'-'+width+'.png',fullPage:true});
    };
    for (const [name,path] of [['login','/masuk'],['register','/daftar'],['invite','/undangan?contoh=1']]) {
      await page.goto(path);
      await capture(name);
    }
    await expect(page.getByText(/Bu Rina|Dewi|Sari/)).toHaveCount(0);
    await page.goto('/demo');
    await page.getByRole('button',{name:/Bu Rina/}).click();
    await expect(page).toHaveURL('/usaha');
    await page.goto('/undangan?contoh=1');
    await page.getByText('Pratinjau undangan admin').click();
    await expect(page.getByText(/Dewi, kamu/)).toBeVisible();
    await capture('admin');
    await page.getByText('Undangan tidak bisa dibuka?').click();
    await expect(page.getByRole('heading',{name:'Undangan tidak berlaku'})).toBeVisible();
    await capture('invalid');
    await page.getByText('Kembali ke halaman masuk').click();
    await page.getByText('Lupa kata sandi?').click();
    await page.getByLabel('Email').waitFor();
    await capture('recover');
    await page.getByLabel('Email').fill(user.email);
    await page.getByRole('button',{name:'Kirim tautan'}).click();
    await page.getByRole('heading',{name:'Periksa emailmu'}).waitFor();
    await capture('sent');
    const callback = new URL(calls.find(c=>c.endpoint==='recover').url.searchParams.get('redirect_to'));
    callback.searchParams.set('code','kode-pemulihan');
    await page.goto(callback.href);
    await page.getByLabel('Ulangi kata sandi').waitFor();
    await capture('reset');
    await page.route('**/api/businesses', route => route.fulfill({ json: [
      { id: 'usaha-1', member: 'Bu Rina', role: 'owner', name: 'Dapur Bu Rina' },
      { id: 'usaha-2', member: 'Dewi', role: 'admin', name: 'Dapur Uji' },
    ] }));
    await page.goto('/akun');
    await expect(page.locator('.picker-row')).toHaveCount(2);
    await capture('picker');
    let release;
    const waitForBusiness = new Promise(resolve => { release = resolve; });
    await page.route('**/api/businesses/usaha-1', async route => {
      await waitForBusiness;
      await route.fulfill({ status: 503, json: { message: 'Layanan uji belum tersedia' } });
    });
    await page.evaluate(() => sessionStorage.setItem('pawon.activeBusiness', 'usaha-1'));
    await page.goto('/usaha');
    try {
      await expect(page.locator('main.splash')).toBeVisible();
      await capture('splash');
    } finally {
      release();
    }
    await expect(page.getByText('Ruang usaha belum dapat dimuat.')).toBeVisible();
  });
}
