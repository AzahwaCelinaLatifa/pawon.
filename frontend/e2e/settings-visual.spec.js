import { test, expect } from '@playwright/test';

test('navigasi pengaturan dan ukuran ikon aktif', async ({page}) => {
  test.setTimeout(60000);
  await page.goto('/demo');
  await page.getByRole('button',{name:/Bu Rina/}).click();
  await page.waitForURL('**/usaha');
  await page.goto('/usaha/pengaturan');
  await expect(page.getByRole('heading',{name:'Pengaturan'})).toBeVisible();
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:width===1440?960:844});
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all(Array.from(document.images,i=>i.decode()));
      await Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));
    });
    const nav=page.getByRole('navigation',{name:width<1024?'Navigasi usaha':'Menu ruang usaha'});
    await expect(nav).toBeVisible();
    if(width<1024) {
      const label=nav.locator('a.active span');
      await expect(label).toHaveText('Lainnya');
      const box=await label.boundingBox();
      expect(Math.abs(box.y-805)).toBeLessThan(1);
      const icon=await nav.locator('a.active i').boundingBox();
      expect(icon.width).toBe(50);
      expect(icon.y).toBe(746);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if (process.env.PAWON_CAPTURE_SETTINGS==='1' && [390,1440].includes(width)) {
      await page.screenshot({path:'../docs/visual/settings'+width+'.png'});
    }
  }
});
