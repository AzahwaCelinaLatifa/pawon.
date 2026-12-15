import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  for (const variant of ['owner', 'admin', 'worker', 'solo', 'admin-full']) {
    test('overlay profil dan notifikasi ' + variant + ' pada ' + width, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
      await page.goto('/demo');
      const role = variant === 'solo' ? 'owner' : variant === 'admin-full' ? 'admin' : variant;
      const populated = variant === 'owner' || variant === 'admin-full';
      await page.evaluate(async ({ role, variant, populated }) => {
        const { workspaceService } = await import('/src/services/workspace.js');
        await workspaceService.update(data => ({
          ...data, setup:{...data.setup,mode:variant === 'solo' ? 'solo' : 'team'},
          adminPermissions:variant === 'admin-full' ? ['finance','tools'] : [],
          orders:populated ? [{...data.orders[0],name:'Pesanan Ibu Ratih',portions:data.setup.portions + 40}] : [],
          ingredients:populated ? [{...data.ingredients[0],stock:0}] : data.ingredients,
          tasks:[],
        }));
        sessionStorage.setItem('pawon.demo.v2.role', role);
      }, { role, variant, populated });
      await page.goto('/usaha');
      await page.locator('.workspace-main h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const label = {owner:'Pemilik',admin:'Admin',worker:'Pekerja'}[role];
      const trigger = page.getByLabel('Buka profil '+label,{exact:true});
      const roleIcon = {owner:'store',admin:'shield-check',worker:'chef-hat'}[role];
      await expect(trigger.locator('.lucide-'+roleIcon)).toBeVisible();
      await expect(page.locator('.workspace-top-actions summary .lucide-bell')).toBeVisible();
      for (const button of await page.locator('.workspace-top-actions summary').all()) {
        const box = await button.boundingBox();
        expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
      }
      await trigger.focus();
      await trigger.press('Enter');
      const profile = page.locator('details[open] .header-panel');
      await expect(profile.getByText('Profil demo')).toBeVisible();
      await expect(profile.locator('.header-identity')).toContainText(label);
      await expect(profile).toHaveCSS('width', width === 390 ? '288px' : '300px');
      await expect(profile).toHaveCSS('height', role === 'admin' ? '235px' : '291px');
      await profile.screenshot({ path: info.outputPath('profil.png'),animations:'disabled' });
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await page.getByLabel('Notifikasi', { exact: true }).click();
      await expect(page.locator('details[open] .alert-panel')).toBeVisible();
      const notification = page.locator('details[open] .alert-panel');
      await expect(notification).toHaveCSS('width', (populated ? (width === 390 ? 310 : 330) : (width === 390 ? 288 : 300)) + 'px');
      await expect(notification).toHaveCSS('height', populated ? '321px' : '189px');
      await expect(notification).toContainText(populated ? 'Kapasitas kurang 40 porsi.' : 'Belum ada notifikasi baru');
      await notification.screenshot({ path: info.outputPath('notifikasi.png'),animations:'disabled' });
      await page.getByRole('button', { name: 'Tutup', exact: true }).click();
      await expect(page.locator('.workspace-top-actions details[open]')).toHaveCount(0);
    });
  }
}
