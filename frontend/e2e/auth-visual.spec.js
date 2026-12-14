import { expect, test } from '@playwright/test';

for (const route of ['masuk', 'daftar']) {
  for (const [width, height] of [[390, 844], [1440, 960]]) {
    test('komposisi ' + route + ' pada ' + width, async ({ page }, info) => {
      await page.setViewportSize({ width, height });
      await page.goto('/' + route);
      await page.evaluate(() => document.fonts.ready);
      const art = page.locator('.auth-image');
      await expect(art).toBeVisible();
      const box = await art.boundingBox();
      expect(Math.round(box.width)).toBe(width === 390 ? 342 : 520);
      const mobileHeight = route === 'masuk' ? 148 : 118;
      expect(Math.round(box.height)).toBe(width === 390 ? mobileHeight : 696);
      expect(await art.evaluate(image => image.currentSrc)).toContain(width === 390 ? '-mobile.webp' : '-desktop.webp');
      await page.screenshot({ path: info.outputPath(route + '.png'), fullPage: true });
    });
  }
}
