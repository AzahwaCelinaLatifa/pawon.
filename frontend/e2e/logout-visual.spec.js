import { expect, test } from '@playwright/test';

for (const [width, height] of [[390,844], [1440,960]]) {
  test('komposisi konfirmasi keluar ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.goto('/demo');
    await page.getByRole('button',{name:/Bu Rina/}).click();
    await expect(page).toHaveURL('/usaha');
    await page.goto('/keluar');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { name: 'Keluar dari akun?' })).toBeVisible();
    const modal = page.locator('.logout-card');
    await modal.evaluate(async element => {
      await Promise.all([...element.getAnimations(), ...element.parentElement.getAnimations()].map(animation => animation.finished));
    });
    const card = await modal.boundingBox();
    expect(Math.round(card.width)).toBe(width === 390 ? 350 : 440);
    expect(Math.round(card.y + card.height / 2)).toBe(height / 2);
    await expect(page.locator('.logout-art')).toHaveCount(0);
    const visibleArt = page.locator('.logout-decoration:visible img');
    expect(await visibleArt.count()).toBeGreaterThan(0);
    expect(await visibleArt.evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0))).toBe(true);
    await page.screenshot({ path: info.outputPath('konfirmasi-keluar.png') });
  });
}
