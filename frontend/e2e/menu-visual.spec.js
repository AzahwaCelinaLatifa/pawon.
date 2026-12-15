import { expect, test } from '@playwright/test';

for (const width of [390,1440,320,768,1024]) {
  test('visual daftar dan susun menu ' + width, async ({page},info) => {
    test.setTimeout(60000);
    await page.setViewportSize({width,height:width < 768 ? 844 : 960});
    await page.goto('/demo');
    await page.getByRole('button',{name:/Bu Rina · Pemilik/}).click();
    await expect(page).toHaveURL('/usaha');
    await page.goto('/usaha/menu');
    async function capture(name, selectors) {
      await page.locator(selectors[1]).first().waitFor({state:'visible'});
      await expect(page.locator('main')).toHaveCSS('opacity','1');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('main img')].map(img=>img.decode()));
        await Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished.catch(()=>{})));
      });
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      if (![390,1440].includes(width)) return;
      const positions = await page.evaluate(list=>list.map(selector=>{
        const {x,y,width,height} = document.querySelector(selector).getBoundingClientRect();
        return [selector,...[x,y,width,height].map(Math.round)];
      }),selectors);
      console.log(width,name,JSON.stringify(positions));
      await page.screenshot({path:info.outputPath(name+'.png'),animations:'disabled'});
    }
    await expect(page.getByRole('heading',{name:'Daftar menu'})).toBeVisible();
    await expect(page.locator('.bank-story')).toBeVisible();
    await capture('daftar',['h1','.bank-search','.bank-banner','.bank-product','.bank-actions','.bank-story']);
    const search = page.getByRole('searchbox',{name:'Cari menu'});
    await search.fill('Tidak tersedia');
    await expect(page.getByText('Menu tidak ditemukan.')).toBeVisible();
    await search.clear();
    await page.getByRole('link',{name:'Buka kumpulan resep'}).click();
    await expect(page.getByRole('heading',{name:'Kumpulan resep'})).toBeVisible();
    await capture('resep',['h1','.bank-search','.recipe-row','.bank-actions']);
    await page.getByRole('link',{name:/Nasi ayam kecap/}).click();
    await expect(page.getByText('Urutan kerja')).toBeVisible();
    await capture('takaran',['h1','.recipe-detail section']);
    await page.getByRole('link',{name:'Lihat versi resep'}).click();
    await expect(page.getByText('Versi 1 · Sedang digunakan')).toBeVisible();
    await capture('riwayat',['h1','.version-page section']);
    await page.getByRole('link',{name:'Susun versi baru'}).click();
    await expect(page.getByRole('heading',{name:'Susun resep'})).toBeVisible();
    await capture('versi',['h1','.version-field']);
    await page.getByLabel('Cara membuat').fill('Cuci beras\nMasak nasi');
    await page.getByLabel('Alat dan waktu').fill('Kukusan · 35 menit');
    await page.getByRole('button',{name:'Simpan sebagai versi baru'}).click();
    await expect(page.getByText('Versi 2 · Sedang digunakan')).toBeVisible();
    await expect(page.getByText('Kukusan · 35 menit')).toBeVisible();
    await page.goto('/usaha/menu');
    await page.getByRole('link',{name:'Tambah menu',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Susun menu'})).toBeVisible();
    await capture('susun',['h1','.menu-entry>label','.menu-kind','.menu-parts','.menu-upload','.menu-editor .bank-primary']);
    await page.getByRole('button',{name:'Menu satuan'}).click();
    await expect(page.locator('.menu-part')).toHaveCount(1);
    await page.getByRole('button',{name:'Paket makanan'}).click();
    await page.getByRole('button',{name:'+ Tambah komponen'}).click();
    await expect(page.locator('.menu-part')).toHaveCount(5);
    await page.getByRole('button',{name:'Hapus komponen 5'}).click();
    await expect(page.locator('.menu-part')).toHaveCount(4);
  });
}
