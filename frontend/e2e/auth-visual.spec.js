import { expect, test } from '@playwright/test';

for (const route of ['masuk', 'daftar']) {
  for (const [width, height] of [[390, 844], [1440, 960]]) {
    test('komposisi ' + route + ' pada ' + width, async ({ page }, info) => {
      await page.setViewportSize({ width, height });
      await page.goto('/' + route);
      await page.evaluate(() => document.fonts.ready);
      const art = page.locator('.auth-photo-slide.is-active[aria-hidden=false] .auth-image');
      await expect(page.locator('.auth-photo-slide')).toHaveCount(3);
      await expect(page.locator('.auth-photo-indicators button[aria-pressed=true]')).toHaveCount(1);
      await expect(art).toBeVisible();
      await expect.poll(() => art.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
      const box = await page.locator('.auth-photo-slider').boundingBox();
      expect(Math.round(box.width)).toBe(width === 390 ? 350 : 430);
      const mobileHeight = route === 'masuk' ? 152 : 196;
      expect(Math.round(box.height)).toBe(width === 390 ? mobileHeight : (route === 'masuk' ? 560 : 590));
      expect(await art.evaluate(image => image.currentSrc)).toContain(width === 390 ? '-mobile.webp' : '-desktop.webp');
      await page.screenshot({ path: info.outputPath(route + '.png'), fullPage: true, animations: 'disabled' });
      await page.getByRole('button', { name: 'Foto 2' }).click();
      await expect(page.getByRole('button', { name: 'Foto 2' })).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => art.evaluate(image => image.currentSrc)).toContain(route === 'masuk' ? 'landing-' : 'pemilik-');
    });
  }
}
