import { expect, test } from '@playwright/test';

async function enter(page, role, {adminPermissions=[], setup={}}={}) {
  await page.goto('/demo');
  await page.evaluate(async ({role,adminPermissions,setup})=>{
    const {workspaceService}=await import('/src/services/workspace.js');
    await workspaceService.update(data=>({...data,setup:{...data.setup,...setup},adminPermissions}));
    sessionStorage.setItem('pawon.demo.v2.role',role);
  },{role,adminPermissions,setup});
}
const routes = page=>page.locator('main a').evaluateAll(links=>links.map(a=>a.getAttribute('href').replace('/usaha/','')).sort());
const more = ['profil','bantuan','notifikasi','kendala','bantuan','aksesibilitas'];
const kitchen = ['menu-harian','menu','stok','belanja','tugas','jadwal','pengiriman'];
const tools = ['kapasitas','kelayakan','kalkulator'];
const operations = ['menu-harian','menu','stok','pesanan?baru=1','dapur','belanja','pelanggan','pengiriman'];

for (const width of [320,390]) {
  test('ruang usaha tetap terbaca pada zoom CSS 200% di '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:640});
    await page.emulateMedia({reducedMotion:'reduce'});
    await enter(page,'owner');
    for(const path of ['dapur','lainnya','pengaturan','pesanan']){
      await page.goto('/usaha/'+path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.evaluate(async()=>{
        document.documentElement.style.zoom='2';
        await document.fonts.ready;
      });
      const readLayout=()=>page.evaluate(()=>{
        const bounds=selector=>document.querySelector(selector).getBoundingClientRect();
        const back=bounds('.workspace-back'),brand=bounds('.workspace-top .brand');
        const icons=bounds('.workspace-top-actions');
        const nav=bounds('nav[aria-label="Navigasi usaha"]');
        const main=bounds('.workspace-main');
        return {
          overflow:document.documentElement.scrollWidth-innerWidth,
          separated:brand.bottom<=Math.min(back.top,icons.top)&&back.right<=icons.left,
          navBelowContent:nav.top>=main.bottom,
        };
      });
      await expect.poll(readLayout,{message:path}).toEqual({overflow:0,separated:true,navBelowContent:true});
    }
    for(const name of ['Notifikasi','Buka profil Pemilik']){
      const button=page.getByLabel(name,{exact:true}).first();
      await button.focus();
      await button.press('Enter');
      const panel=page.locator('.header-panel:visible');
      await expect(panel).toBeVisible();
      const rect=await panel.boundingBox();
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x+rect.width).toBeLessThanOrEqual(width);
      expect(rect.y+rect.height).toBeLessThanOrEqual(page.viewportSize().height);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
  });
}

for (const width of [390,1440]) {
  test('pintasan dan pengaturan Pemilik '+width,async({page},info)=>{
    await page.setViewportSize({width,height:width===390?844:960});
    await enter(page,'owner');
    for(const path of ['dapur','lainnya','pengaturan']) {
      await page.goto('/usaha/'+path);
      const main=page.locator('main');
      await expect(main.locator('h1')).toBeVisible();
      if(path==='dapur'||path==='lainnya') {
        const colors=await main.locator('.quick-link, .quick-extra summary').evaluateAll(links=>
          links.map(link=>getComputedStyle(link).backgroundColor)
        );
        expect([...new Set(colors)]).toEqual(['rgb(255, 255, 255)']);
      }
      await page.evaluate(()=>document.fonts.ready);
      const nav=page.getByRole('navigation',{name:width<1024?'Navigasi usaha':'Menu ruang usaha'});
      await expect(nav.locator('a.active')).toHaveAttribute('href','/usaha/'+(path==='dapur'?'dapur':'lainnya'));
      await expect(page.locator(width<1024?'.workspace-top .brand':'.sidebar-brand')).toBeVisible();
      await page.screenshot({path:info.outputPath(path+'.png'),animations:'disabled',fullPage:width>390});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      expect(await main.locator('a:visible,summary:visible').evaluateAll(links=>links.every(a=>a.getBoundingClientRect().height>=44))).toBe(true);
      await expect(main.locator('svg[class*="chevron"],svg[class*="arrow"]')).toHaveCount(0);
      await expect(main).not.toContainText('›');
      if(path==='dapur'){
        expect(await routes(page)).toEqual([...kitchen,...tools,'anggota'].sort());
        const primary=main.locator('.quick-primary a');
        await expect(primary).toHaveText(['Menu harian','Cek kapasitas','Hitung bahan']);
        const rows=await primary.evaluateAll(links=>new Set(links.map(a=>a.offsetTop)).size);
        expect(rows).toBe(width===390?3:1);
        await primary.first().focus();
        await page.keyboard.press('Tab');
        await expect(primary.nth(1)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/usaha/kapasitas');
      } else if(path==='lainnya'){
        expect(await routes(page)).toEqual([...more,...operations,'kapasitas','anggota','keuangan','analisis','pengaturan'].sort());
        const toggle=main.locator('summary');
        await expect(toggle.locator('.lucide-plus')).toBeVisible();
        await toggle.focus();
        await toggle.press('Space');
        await expect(toggle.locator('.lucide-minus')).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(main.locator('details a').first()).toBeFocused();
        await toggle.click();
        await expect(toggle.locator('.lucide-plus')).toBeVisible();
        await main.getByRole('link',{name:'Pengaturan',exact:true}).click();
        await expect(page).toHaveURL('/usaha/pengaturan');
      } else {
        expect(await routes(page)).toEqual(['profil','onboarding','anggota','mandiri','tim','aksesibilitas','bantuan','/keluar'].sort());
        const size=main.getByRole('link',{name:'Tampilan dan ukuran tulisan'});
        await size.focus();
        await size.press('Enter');
        await expect(page).toHaveURL('/usaha/aksesibilitas');
        await page.goBack();
        await page.getByRole('main').getByRole('link',{name:'Keluar dari akun'}).click();
        await expect(page.getByRole('heading',{name:'Keluar dari akun?'})).toBeVisible();
      }
    }
  });
}

test('ikon peran memakai Lucide pada pemilih demo',async({page})=>{
  await page.goto('/demo');
  for(const [index,icon] of ['store','shield-check','chef-hat'].entries()) {
    await expect(page.locator('.picker-row').nth(index).locator('.role-avatar svg')).toHaveClass(new RegExp('lucide-'+icon));
  }
});

for(const role of ['admin','admin-full','worker','solo']){
  test('izin pintasan '+role,async({page})=>{
    const full=role==='admin-full';
    const solo=role==='solo';
    const worker=role==='worker';
    await enter(page,solo?'owner':full?'admin':role,{adminPermissions:full?['finance','tools']:[],setup:solo?{mode:'solo',catalog:'fixed'}:{}});
    await page.goto('/usaha/lainnya');
    const icon=worker?'lucide-chef-hat':solo?'lucide-store':'lucide-shield-check';
    await expect(page.locator('.workspace-top-actions details').nth(1).locator('summary svg')).toHaveClass(new RegExp(icon));
    await expect(page.locator('main h1')).toHaveText('Menu usaha');
    const expected=worker?more:[...more,...operations,...(solo||full?['kapasitas','keuangan','analisis']:[]),solo?'pengaturan':'tugas'];
    expect(await routes(page)).toEqual(expected.filter(item=>!(solo&&item==='menu-harian')).sort());
    await page.goto('/usaha/dapur');
    if(worker) await expect(page).toHaveURL('/usaha');
    else {
      await expect(page.locator('main h1')).toHaveText('Dapur');
      expect(await routes(page)).toEqual([...kitchen,...(full||solo?tools:[])].filter(item=>!(solo&&item==='menu-harian')).sort());
    }
    await page.goto('/usaha/pengaturan');
    if(solo) {
      await expect(page.locator('main h1')).toHaveText('Pengaturan');
      await expect(page.locator('main a[href="/usaha/anggota"]')).toHaveCount(0);
    } else await expect(page).toHaveURL('/usaha');
  });
}
