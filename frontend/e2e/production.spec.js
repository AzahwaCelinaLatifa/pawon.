import { expect, test } from '@playwright/test';

test('foto editorial tetap tampil pada halaman operasional', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();

  for (const route of ['/usaha/stok', '/usaha/tugas', '/usaha/jadwal', '/usaha/pengiriman', '/usaha/keuangan', '/usaha/analisis']) {
    await page.goto(route);
    await expect(page.locator('.workspace-main')).toBeVisible();
    const photo = page.locator('.feature-story img');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  }

  await page.goto('/usaha/tugas');
  const taskLinks = page.locator('.task-links .action');
  await expect(taskLinks).toHaveCount(2);
  await expect(taskLinks.nth(0)).toHaveClass(/action--outline/);
  await expect(taskLinks.nth(1)).toHaveClass(/action--outline/);
});

test('layout cek kelayakan desktop ringkas dan memakai lebar yang tersedia', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.goto('/usaha/kelayakan');

  await expect(page.locator('.product-choice')).toBeVisible();
  await expect(page.locator('.check-layout')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const layout = await page.evaluate(() => {
    const choice = document.querySelector('.product-choice').getBoundingClientRect();
    const planner = document.querySelector('.check-layout').getBoundingClientRect();
    return {
      choiceWidth: choice.width,
      choiceHeight: choice.height,
      plannerWidth: planner.width,
      plannerGap: planner.top - choice.bottom,
    };
  });
  expect(layout.choiceWidth).toBeLessThanOrEqual(680);
  expect(layout.choiceHeight).toBeLessThan(120);
  expect(layout.plannerWidth).toBeGreaterThan(900);
  expect(layout.plannerGap).toBeLessThan(40);
});

test('produksi dengan selisih hasil, pengemasan dan masalah saat serah terima', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.evaluate(async () => {
    const { workspaceService } = await import('/src/services/workspace.js');
    await workspaceService.update((data) => ({ ...data,
      orders: [{ ...data.orders[0], id: 'uji', portions: 3, status: 'Dikonfirmasi', reservation: { assignee: 'Sari', materials: [{ id: 'rice', required: 225 }] } }],
      tasks: [{ id: 'production-uji', orderId: 'uji', name: 'Produksi pesanan uji', assignee: 'Sari', status: 'Sedang dikerjakan' }],
    }));
  });
  await page.goto('/usaha/tugas');
  await page.getByText('Catat bahan dan hasil').click();
  await page.getByLabel('Jumlah yang siap dikemas').fill('2');
  await page.getByLabel('Alasan jika hasil kurang atau berlebih').fill('Satu porsi rusak');
  await page.getByRole('button', { name: 'Simpan hasil memasak' }).click();
  await page.getByText('Catat produksi tambahan').click();
  await page.getByLabel('Beras (g)').fill('75');
  await page.getByRole('button', { name: 'Simpan hasil memasak' }).click();
  await page.getByRole('link', { name: 'Periksa pengemasan' }).click();
  await page.getByLabel('Jumlah kemasan siap').fill('2');
  await expect(page.locator('.packing-progress')).toContainText('2 dari 3 porsi siap');
  await page.getByLabel('Jumlah kemasan siap').fill('3');
  await page.getByLabel('Lokasi serah terima').fill('Kantor');
  await page.getByRole('button', { name: 'Konfirmasi pengemasan' }).click();
  await expect(page.getByText('Total 3 porsi')).toBeVisible();
  await expect(page.locator('.packing-progress')).toContainText('3 dari 3 porsi siap');
  await page.getByRole('button', { name: 'Catat keberangkatan' }).click();
  await page.getByRole('button', { name: 'Terlambat atau jumlahnya kurang' }).click();
  await page.getByLabel('Masalah', { exact: true }).fill('Satu kotak tertinggal');
  await page.getByLabel('Tindak lanjut', { exact: true }).fill('Hubungi pengantar');
  await page.getByRole('button', { name: 'Simpan laporan' }).click();
  await expect(page.getByRole('button', { name: 'Catat serah terima' })).toHaveCount(0);
  await page.getByText('Masalah pengiriman · perlu tindak lanjut').click();
  await page.getByLabel('Hasil tindak lanjut').fill('Kotak sudah lengkap');
  await page.getByRole('button', { name: 'Selesaikan masalah' }).click();
  await page.getByRole('button', { name: 'Diterima lengkap' }).click();
  await page.getByLabel('Nama penerima', { exact: true }).fill('Ratih');
  await page.getByRole('button', { name: 'Catat serah terima' }).click();
  await expect(page.getByText('Diterima oleh Ratih')).toBeVisible();
});
