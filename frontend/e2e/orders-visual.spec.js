import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test('daftar pesanan pada ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto('/demo');
    await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
    await page.goto('/usaha/pesanan');
    await expect(page.getByRole('heading', { name: 'Pesanan', exact: true })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.order-line img').first().evaluate(img => img.decode());
    await expect(page.locator('.order-line').first()).toBeVisible();
    await page.screenshot({path: info.outputPath('pesanan.png')});
    await page.getByRole('button', { name: 'Harian', exact: true }).click();
    await expect(page.getByText('Belum ada pesanan yang sesuai.')).toBeVisible();
    await page.getByRole('button', { name: 'Semua', exact: true }).click();
    await page.getByRole('searchbox').fill('Ratih');
    await expect(page.locator('.order-line')).toHaveCount(1);
  });
}
