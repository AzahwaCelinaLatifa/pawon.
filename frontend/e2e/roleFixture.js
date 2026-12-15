import { expect } from '@playwright/test';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { database } from '../../backend/src/database.js';
import { createApi } from '../../backend/src/app.js';

export async function verifyRoles(page,mockIdentity,user,token) {
  const db = await database({memory:true});
  const server = createApi(db,async header=>{
    expect(header).toBe('Bearer '+token);
    return {id:user.id,name:'Admin Uji',email:user.email};
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  const id=randomUUID(),other=randomUUID();
  const setup={portions:60,name:'Dapur Lokal',mode:'team',dashboardMode:'simple',opens:'06:00',closes:'14:00',cash:0};
  try {
    await db.run(async q=>{
      for(const business of [id,other]) {
        const name=business===id?'Dapur Lokal':'Dapur Terpisah';
        await q('INSERT INTO "Business" (id,name,data) VALUES ($1,$2,$3::jsonb)',[business,name,JSON.stringify({setup:{...setup,name},adminPermissions:['finance','menu']})]);
        await q('INSERT INTO "Member" ("businessId","userId",name,role) VALUES ($1,$2,$3,$4)',[business,randomUUID(),'Pemilik Uji','owner']);
      }
      await q('INSERT INTO "Member" ("businessId","userId",name,role) VALUES ($1,$2,$3,$4)',[id,user.id,'Admin Uji','admin']);
    });
    await mockIdentity(page);
    await page.route('**/api/**',async route=>{
      const url = new URL(route.request().url());
      url.port = String(server.address().port);
      const response = await route.fetch({url:url.href});
      await route.fulfill({response});
    });
    await page.goto('/masuk');
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Kata sandi').fill('sandi-untuk-uji');
    await page.getByRole('button',{name:'Masuk'}).click();
    await expect(page.getByText('Dapur Lokal',{exact:true})).toBeVisible();
    await expect(page.getByText('Dapur Terpisah')).toHaveCount(0);
    await page.getByText('Dapur Lokal',{exact:true}).click();
    await expect(page).toHaveURL('/usaha');
    await page.goto('/usaha/menu');
    await expect(page.getByRole('link',{name:'Tambah menu'})).toBeVisible();
    await page.goto('/usaha/keuangan');
    await expect(page.getByRole('heading',{name:'Pencatatan keuangan'})).toBeVisible();
    // Simulate the business owner changing permissions while the UI session stays active.
    await db.run(q=>q(`UPDATE "Business" SET data=jsonb_set(data,'{adminPermissions}','[]'::jsonb),revision=revision+1 WHERE id=$1`,[id]));
    await page.reload();
    await expect(page).toHaveURL('/usaha');
    await expect(page.getByRole('link',{name:'Keuangan',exact:true})).toHaveCount(0);
    await page.goto('/usaha/menu');
    await expect(page.getByRole('heading',{name:'Daftar menu'})).toBeVisible();
    await expect(page.getByRole('link',{name:'Tambah menu'})).toHaveCount(0);
    await expect(page.getByText('Belum ada menu.',{exact:true})).toBeVisible();
    await page.goto('/usaha/menu/baru');
    await expect(page).toHaveURL('/usaha');
    await page.goto('/usaha/menu-harian');
    await expect(page.getByText('Atur menu',{exact:true})).toHaveCount(0);
    await expect(page.getByLabel('Tanggal menu')).toBeVisible();
    await page.goto('/usaha/anggota');
    await expect(page).toHaveURL('/usaha');
    await db.run(q=>q(`UPDATE "Member" SET role='worker' WHERE "businessId"=$1 AND "userId"=$2`,[id,user.id]));
    await page.goto('/usaha/menu');
    await expect(page).toHaveURL('/usaha');
    await expect(page.getByRole('link',{name:'Tambah menu'})).toHaveCount(0);
    await page.goto('/usaha/tugas');
    await expect(page.getByRole('heading',{name:'Tugas saya'})).toBeVisible();
    await page.goto('/usaha/'+ 'menu/resep');
    await expect(page).toHaveURL('/usaha');
  } finally {
    await page.close();
    server.close();
    await db.close();
  }
}
