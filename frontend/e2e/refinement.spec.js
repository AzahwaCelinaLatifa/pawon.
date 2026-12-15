import { test,expect } from '@playwright/test';

async function demo(page) {
  await page.goto('/demo');
  await page.getByRole('button',{name:/Bu Rina · Pemilik/}).click();
  await expect(page.locator('.owner-daily')).toBeVisible();
}
const snapshot=page=>page.evaluate(()=>sessionStorage.getItem('pawon.workspace.demo.v2'));

for(const width of [390,1440]) test('alternatives '+width,async({page},info)=>{
  await page.setViewportSize({width,height:844});
  await demo(page);
  const initial=await snapshot(page);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:info.outputPath('beranda-awal.png'),animations:'disabled'});
  await page.locator('.daily-hero a').click();
  await page.getByLabel('Jumlah porsi').fill('200');
  await expect(page.getByText('Tidak direkomendasikan',{exact:true}).first()).toBeVisible();
  const compare=page.locator('.check-list').last();
  await compare.getByText('Kurangi menjadi 55 porsi',{exact:true}).click();
  await page.screenshot({path:info.outputPath('risiko.png'),fullPage:true,animations:'disabled'});
  await compare.getByRole('button',{name:'Coba pilihan ini'}).click();
  await expect(page.getByLabel('Jumlah porsi')).toHaveValue('55');
  await expect(page.getByText('Perbandingan dengan simulasi awal')).toBeVisible();
  expect(await snapshot(page)).toEqual(initial);
  await page.getByRole('link',{name:'Lanjut ke draf pesanan'}).click();
  await expect(page.getByLabel('Porsi',{exact:true})).toHaveValue('55');
  await page.getByLabel('Nama pesanan').fill('Acara baru');
  await page.getByRole('button',{name:'Simpan',exact:true}).click();
  await expect(page.getByRole('button',{name:/55 porsi/})).toBeVisible();
  const next=JSON.parse(await snapshot(page));
  expect(next.orders.at(-1).status).toBe('Draf');
  expect(next.ingredients[0].stock).toBe(4500);
  expect(next.payments).toHaveLength(0);
  expect(next.tasks).toHaveLength(1);
  await page.goto('/usaha/harga');
  await page.getByLabel('Biaya produksi per porsi').fill('10000');
  await page.getByLabel('Harga pilihan').fill('12000');
  await expect(page.locator('.price-hero')).toContainText(/12.500/);
  await expect(page.getByRole('alert')).toContainText('di bawah target');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

test('mulai cepat pemilik toko roti, katalog tetap, data awal terbatas',async({page},info)=>{
  await page.setViewportSize({width:360,height:800});
  await demo(page);
  await page.evaluate(async()=>{
    const {workspaceService}=await import('/src/services/workspace.js');
    await workspaceService.update(d=>({...d,setup:{...d.setup,name:'Toko roti',portions:null,dailyCutoff:'',dailyReserve:0},
      menus:[],orders:[],ingredients:[],tasks:[],team:d.team.filter(m=>m.role==='Pemilik')}));
  });
  await page.goto('/usaha/onboarding');
  await page.getByRole('button',{name:/Mulai cepat/}).click();
  await page.getByLabel('Jenis usaha').selectOption('Bakery');
  await page.getByLabel('Satuan produk').selectOption('loyang');
  await page.getByLabel('Menu pertama').fill('Roti tawar');
  await page.getByLabel('Harga jual per loyang').fill('50000');
  await page.getByLabel('Estimasi biaya total').fill('32000');
  await page.getByLabel('Kapasitas harian').fill('15');
  await page.getByLabel('Cara penyerahan').selectOption('Ambil sendiri');
  await page.screenshot({path:info.outputPath('cepat.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'Simpan dan mulai'}).click();
  await expect(page.locator('.daily-hero')).toContainText('15 loyang tersisa');
  await expect(page.locator('.daily-hero')).toContainText('Perkiraan awal');
  await expect(page.getByText('Atur menu harian')).toHaveCount(0);
  await page.locator('.daily-hero a').click();
  await expect(page.getByLabel('Jumlah loyang')).toBeVisible();
  await expect(page.getByText('Data belum lengkap',{exact:true})).toBeVisible();
  await expect(page.getByText(/Estimasi laba awal/)).toContainText(/18.000/);
  await page.goto('/usaha/anggota');
  await expect(page).toHaveURL('/usaha/pengaturan');
  await expect(page.getByText('Anggota dan izin')).toHaveCount(0);
  expect(JSON.parse(await snapshot(page)).setup.cash).toBeNull();
});

test('revisi jumlah mempertahankan alat dan biaya pilihan hingga penawaran',async({page})=>{
  await demo(page);
  const order=await page.evaluate(async()=>{
    const {workspaceService}=await import('/src/services/workspace.js');
    return (await workspaceService.read()).orders.find(o=>o.status==='Draf'&&o.portions===40);
  });
  await page.goto('/usaha/kelayakan?pesanan='+order.id);
  await page.getByLabel('Unit alat').fill('Kompor biru');
  await page.getByLabel('Total biaya selain bahan (Rp)').fill('7500');
  await page.getByLabel('Jumlah porsi').fill('36');
  await page.getByRole('button',{name:'Simpan perubahan draf'}).click();
  await expect(page.getByRole('button',{name:'Simpan perubahan draf'})).toHaveCount(0);
  await expect(page.getByLabel('Unit alat')).toHaveValue('Kompor biru');
  await expect(page.getByLabel('Total biaya selain bahan (Rp)')).toHaveValue('7500');
  await page.getByRole('button',{name:'Periksa kelayakan'}).click();
  await page.getByRole('button',{name:'Catat penawaran'}).click();
  await expect(page.getByRole('button',{name:'Konfirmasi dan reservasi'})).toBeDisabled();
  const saved=JSON.parse(await snapshot(page)).orders.find(o=>o.id===order.id);
  expect([saved.portions,saved.offer.plan.extra,saved.offer.plan.equipment]).toEqual([36,7500,'Kompor biru']);
});

test('kapasitas per produk mempertahankan satuan saat membuka simulasi',async({page},info)=>{
  await page.setViewportSize({width:360,height:800});
  await demo(page);
  await page.evaluate(async()=>{
    const {workspaceService}=await import('/src/services/workspace.js');
    await workspaceService.update(data=>({...data,menus:[...data.menus,{
      id:'bolu',name:'Bolu lapis pandan dan cokelat ukuran keluarga',unit:'loyang',dayLimit:12,
      estimated:true,estimatedCost:32000,price:50000,ingredients:[],
    }]}));
  });
  await page.reload();
  await page.getByLabel('Kapasitas produk').selectOption('bolu');
  await expect(page.locator('.daily-hero')).toContainText('12 loyang tersisa');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.screenshot({path:info.outputPath('kapasitas-produk.png'),animations:'disabled'});
  await page.locator('.daily-hero a').click();
  await expect(page.getByLabel('Jumlah loyang')).toBeVisible();
  await expect(page.getByText('Data belum lengkap',{exact:true})).toBeVisible();
});
