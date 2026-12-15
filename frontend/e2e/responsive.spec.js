import { test, expect } from '@playwright/test';

const pages = {
  '': 'Selamat', pesanan: 'Pesanan', pelanggan: 'Pelanggan', dapur: 'Dapur', menu: 'Daftar menu', 'menu/baru': 'Susun menu', 'menu/resep': 'Kumpulan resep',
  'menu-harian': 'Menu harian', stok: 'Persediaan bahan', belanja: 'Daftar belanja', tugas: 'Tugas produksi',
  jadwal: 'Jadwal produksi', pengiriman: 'Pengemasan dan pengiriman', keuangan: 'Pencatatan keuangan',
  analisis: 'Analisis usaha', notifikasi: 'Notifikasi', lainnya: 'Menu usaha', anggota: 'Tim', kendala: 'Kendala',
  pengaturan: 'Pengaturan', kalkulator: 'Hitung kebutuhan bahan', harga: 'Saran harga jual',
  kapasitas: 'Cek kapasitas dapur', kelayakan: 'Cek kemampuan dapur', simulasi: 'Simulasi alternatif',
  'pesan-whatsapp': 'Tempel pesan WhatsApp',
};

for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  test('rute operasional pemilik pada ' + width + ' px', async ({ page }, testInfo) => {
    test.setTimeout(180000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto('/demo');
    await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
    for (const [route, title] of Object.entries(pages)) {
      if (route) await page.evaluate((path) => {
        history.pushState(null, '', '/usaha/' + path);
        dispatchEvent(new PopStateEvent('popstate'));
      }, route);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
      if (route === 'jadwal') await expect(page.locator('.fc-dayGridMonth-view')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, route || 'beranda').toBeLessThanOrEqual(1);
      if ([390, 1440].includes(width)) {
        await page.screenshot({ path: testInfo.outputPath((route || 'beranda') + '.png'), fullPage: true });
      }
    }
    expect(errors).toEqual([]);
  });
}
