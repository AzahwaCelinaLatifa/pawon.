import { expect, test } from '@playwright/test';

for (const width of [320,390,768,1024,1440,1920]) {
  test('akses awal bersih dan demo terpisah ' + width, async ({page},info)=>{
    test.setTimeout(65000);
    const calls = [];
    await page.route('**/api/**',route=>{calls.push('api');return route.abort();});
    page.on('request',req=>{if (/\/(auth|storage|rest)\/v1\//.test(req.url())) calls.push('cloud');});
    await page.setViewportSize({width,height:width<768 ? 844 : 960});
    for (const path of ['/ruang-usaha','/usaha/menu','/usaha/onboarding']) {
      await page.goto(path);
      await expect(page).toHaveURL('/masuk');
      await expect(page.getByText(/Bu Rina|Dewi|Sari/)).toHaveCount(0);
    }
    await page.goto('/undangan?contoh=1');
    await expect(page.getByRole('heading',{name:'Terima undangan'})).toBeVisible();
    await page.getByRole('link',{name:'Buat akun'}).click();
    await expect(page.getByRole('heading',{name:'Buat akun untuk bergabung ke tim.'})).toBeVisible();
    await page.goto('/masuk');
    await page.getByRole('link',{name:'Jelajahi mode demo'}).click();
    await expect(page).toHaveURL('/demo');
    await expect(page.locator('.picker-row')).toHaveCount(3);
    await page.evaluate(()=>document.fonts.ready);
    await expect.poll(()=>page.locator('.picker img').evaluateAll(imgs=>imgs.every(img=>img.complete && img.naturalWidth>0))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if ([390,1440].includes(width)) await page.screenshot({path:info.outputPath('demo.png'),fullPage:true,animations:'disabled'});
    await page.getByRole('button',{name:/Bu Rina/}).click();
    await expect(page.locator('.workspace-main h1')).toBeVisible();
    await page.goto('/keluar');
    await page.getByRole('button',{name:'Ya, keluar'}).click();
    await expect(page).toHaveURL('/masuk');
    await page.goto('/usaha');
    await expect(page).toHaveURL('/masuk');
    expect(calls).toEqual([]);
  });
}
