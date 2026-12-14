import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test('landing memuat aset dan tetap di dalam viewport pada ' + width + ' px', async ({ page }, testInfo) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dapur tertata, usaha berdaya.' })).toBeVisible();
    await expect(page.getByRole('img', { name: /tim katering/i })).toHaveJSProperty('complete', true);
    expect(await page.locator('img').evaluateAll((images) => images.every((image) => image.naturalWidth > 0))).toBeTruthy();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(errors).toEqual([]);
    if ([390, 1440].includes(width)) await page.screenshot({ path: testInfo.outputPath('landing.png'), fullPage: true });
  });
}

test('panduan dapat dilanjutkan, diulang, dan ditutup', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Lihat panduan' }).click();
  await expect(page.getByText('1 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Lanjut' }).click();
  await expect(page.getByText('2 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Kembali', exact: true }).click();
  await expect(page.getByText('1 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Langkah 3' }).click();
  await expect(page.getByText('3 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Mulai', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('pendaftaran memvalidasi data dan menjelaskan status layanan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Daftarkan usaha' }).click();
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByText('Masukkan nama lengkap.')).toBeVisible();
  await page.getByLabel('Nama lengkap').fill('Pemilik Contoh');
  await page.getByLabel('Email').fill('pemilik@example.com');
  await page.getByLabel('Kata sandi').fill('contoh-sandi');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByRole('alert')).toHaveText('Layanan autentikasi belum terhubung.');
  await page.getByRole('link', { name: /sudah punya akun/i }).click();
  await expect(page.getByRole('heading', { name: 'Selamat datang kembali.' })).toBeVisible();
});

