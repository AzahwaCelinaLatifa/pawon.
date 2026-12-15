import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test('splash dan panduan memuat aset tanpa overflow pada ' + width + ' px', async ({ page }, testInfo) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto('/');
    await expect(page.locator('.splash-mark')).toBeVisible();
    await expect(page.locator('.splash-word')).toBeVisible();
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
    await expect(page.getByRole('heading', { name: 'Catat pesanan dengan mudah.' })).toBeVisible();
    expect(await page.locator('img').evaluateAll((images) => images.every((image) => image.naturalWidth > 0))).toBeTruthy();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(errors).toEqual([]);
    if ([390, 1440].includes(width)) await page.screenshot({ path: testInfo.outputPath('guide.png'), fullPage: true });
  });
}

test('splash menuju panduan lalu pendaftaran', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.splash-mark')).toBeVisible();
  await expect(page.locator('.splash-word')).toBeVisible();
  await expect(page.getByText('1 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Lanjut' }).click();
  await expect(page.getByText('2 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Kembali', exact: true }).click();
  await expect(page.getByText('1 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Langkah 3' }).click();
  await expect(page.getByText('3 dari 3')).toBeVisible();
  await page.getByRole('link', { name: 'Daftar', exact: true }).click();
  await expect(page).toHaveURL('/daftar');
  await expect(page.getByRole('heading', { name: 'Buat akun PAWON' })).toBeVisible();
  await expect(page.getByText('Gunakan akun ini untuk mengelola usahamu.')).toBeVisible();
});

test('pendaftaran memvalidasi data dan menjelaskan status layanan', async ({ page }) => {
  await page.goto('/daftar');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByText('Masukkan nama lengkap.')).toBeVisible();
  await page.getByLabel('Nama lengkap').fill('Pemilik Contoh');
  await page.getByLabel('Email').fill('pemilik@example.com');
  await page.getByLabel('Kata sandi').fill('contoh-sandi');
  await page.getByRole('button', { name: 'Buat akun' }).click();
  await expect(page.getByRole('alert')).toHaveText('Layanan autentikasi belum terhubung.');
  await page.getByRole('link', { name: /sudah punya akun/i }).click();
  await expect(page.getByRole('heading', { name: 'Masuk ke PAWON' })).toBeVisible();
});

test('foto pada masuk dan daftar berganti otomatis', async ({ page }) => {
  for (const route of ['/masuk', '/daftar']) {
    await page.goto(route);
    await expect(page.locator('.auth-photo-slide')).toHaveCount(3);
    const activeImage = page.locator('.auth-photo-slide.is-active img');
    const firstPhoto = await activeImage.getAttribute('src');
    await expect.poll(() => page.locator('.auth-photo-slide.is-active img').getAttribute('src'), { timeout:7000 }).not.toBe(firstPhoto);
  }
});

test('foto pendaftaran cukup besar di ponsel dan laptop', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.goto('/daftar');
  expect((await page.locator('.auth-photo-slider').boundingBox()).height).toBeGreaterThanOrEqual(180);
  await page.setViewportSize({ width:1280, height:720 });
  await page.reload();
  expect((await page.locator('.auth-photo-slider').boundingBox()).height).toBeGreaterThan(400);
});

test('pendaftaran tidak memotong konten pada layar laptop pendek', async ({ page }) => {
  await page.setViewportSize({ width:1280, height:720 });
  await page.goto('/daftar');
  const layout = await page.evaluate(() => ({
    overflowY: getComputedStyle(document.querySelector('.auth')).overflowY,
    documentWidth: document.documentElement.scrollWidth,
    documentHeight: document.documentElement.scrollHeight,
    contentBottom: Math.max(...[...document.querySelectorAll('.auth > *')].map((element) => element.getBoundingClientRect().bottom + scrollY)),
  }));
  expect(layout.overflowY).not.toBe('clip');
  expect(layout.documentWidth).toBeLessThanOrEqual(1280);
  expect(layout.documentHeight).toBeGreaterThanOrEqual(layout.contentBottom);
});

