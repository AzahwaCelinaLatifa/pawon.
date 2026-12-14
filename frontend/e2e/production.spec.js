import { expect, test } from '@playwright/test';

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
  await page.getByLabel('Hasil layak dikemas').fill('2');
  await page.getByLabel('Alasan jika hasil kurang atau berlebih').fill('Satu porsi rusak');
  await page.getByRole('button', { name: 'Simpan hasil memasak' }).click();
  await page.getByText('Catat produksi tambahan').click();
  await page.getByLabel('Beras (g)').fill('75');
  await page.getByRole('button', { name: 'Simpan hasil memasak' }).click();
  await page.getByRole('link', { name: 'Periksa pengemasan' }).click();
  await page.getByLabel('Jumlah kemasan siap').fill('2');
  await expect(page.locator('.packing-progress')).toContainText('2 dari 3 kotak siap');
  await page.getByLabel('Jumlah kemasan siap').fill('3');
  await page.getByLabel('Lokasi serah terima').fill('Kantor');
  await page.getByRole('button', { name: 'Konfirmasi pengemasan' }).click();
  await expect(page.getByText('Total 3 kotak')).toBeVisible();
  await expect(page.locator('.packing-progress')).toContainText('3 dari 3 kotak siap');
  await page.getByRole('button', { name: 'Catat keberangkatan' }).click();
  await page.getByRole('button', { name: 'Terlambat atau ada kotak kurang' }).click();
  await page.getByLabel('Masalah', { exact: true }).fill('Satu kotak tertinggal');
  await page.getByLabel('Tindak lanjut', { exact: true }).fill('Hubungi pengantar');
  await page.getByRole('button', { name: 'Simpan masalah' }).click();
  await expect(page.getByRole('button', { name: 'Catat serah terima' })).toHaveCount(0);
  await page.getByText('Masalah pengiriman · perlu tindak lanjut').click();
  await page.getByLabel('Hasil tindak lanjut').fill('Kotak sudah lengkap');
  await page.getByRole('button', { name: 'Selesaikan masalah' }).click();
  await page.getByRole('button', { name: 'Diterima lengkap' }).click();
  await page.getByLabel('Nama penerima', { exact: true }).fill('Ratih');
  await page.getByRole('button', { name: 'Catat serah terima' }).click();
  await expect(page.getByText('Diterima oleh Ratih')).toBeVisible();
});
