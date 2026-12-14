import { expect, test } from '@playwright/test';

test('pemilik menghubungkan kalkulator bahan dengan saran harga', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.getByRole('link', { name: /Hitung kebutuhan bahan/ }).click();
  await page.getByLabel('Jumlah porsi').fill('12');
  await page.getByRole('button', { name: /^Hitung( bahan| ulang)?$/ }).click();
  await expect(page.getByText('900 g diperlukan', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Ubah menu dan jumlah' }).click();
  await expect(page.getByLabel('Jumlah porsi')).toHaveValue('12');
  await page.getByRole('button', { name: 'Hitung bahan' }).click();
  await page.getByRole('link', { name: 'Lanjut ke saran harga jual' }).click();
  await expect(page.getByLabel(/biaya produksi per porsi/i)).toHaveValue('5000');
  await page.getByRole('button', { name: /^Hitung( bahan| ulang)?$/ }).click();
  await expect(page.getByText(/Rp\s?6\.500 per porsi/)).toBeVisible();
  await page.getByRole('button', { name: 'Simpan harga menu' }).click();
  await expect(page.getByText('Harga menu disimpan.')).toBeVisible();
});

test('menu harian menampilkan pilihan dan editor tanpa menghilangkan data saat ditutup', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await expect(page).toHaveURL('/usaha');
  await page.goto('/usaha/menu-harian');
  await page.getByText('Atur menu', { exact: true }).click();
  await page.getByLabel('Komponen menu', { exact: true }).fill('Sate uji');
  await page.getByRole('button', { name: 'Tambah komponen' }).click();
  await expect(page.locator('.daily-choices')).toContainText('Sate uji');
  await page.getByText('Atur menu', { exact: true }).click();
  await expect(page.getByLabel('Tanggal menu')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Salin daftar untuk WhatsApp' })).toBeEnabled();
  await page.reload();
  await expect(page.locator('.daily-choices')).toContainText('Sate uji');
});

test('pekerja dapat memperbarui tugasnya dan rute keuangan dilindungi', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Sari · Pekerja/ }).click();
  await expect(page.getByRole('heading', { name: 'Selamat bekerja, Sari.' })).toBeVisible();
  await page.evaluate(() => history.pushState(null, '', '/usaha/keuangan'));
  await page.evaluate(() => dispatchEvent(new PopStateEvent('popstate')));
  await expect(page).toHaveURL('/usaha');
  await page.getByRole('link', { name: 'Semua tugas saya', exact: false }).click();
  await page.getByRole('button', { name: 'Mulai tugas' }).click();
  await expect(page.locator('#konten-utama').getByText('Sedang dikerjakan',{exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'Tandai selesai' }).click();
  await expect(page.getByRole('listitem').getByText('Selesai', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Berjalan', exact: true }).click();
  await expect(page.getByText('Tidak ada hasil yang cocok.')).toBeVisible();
  await page.getByRole('button', { name: 'Selesai', exact: true }).click();
  await expect(page.getByRole('listitem').getByText('Selesai', { exact: true })).toBeVisible();
  await page.goto('/keluar');
  await page.getByRole('button',{name:'Ya, keluar'}).click();
  await expect(page).toHaveURL('/masuk');
  await page.getByRole('link',{name:'Jelajahi mode demo'}).click();
  await page.getByRole('button',{name:/Sari · Pekerja/}).click();
  await page.getByRole('link',{name:'Semua tugas saya'}).click();
  await expect(page.getByRole('button',{name:'Mulai tugas'})).toBeVisible();
});

test('admin dapat mencatat pelanggan dan menggunakannya pada draf pesanan', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Dewi · Admin/ }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Keuangan' })).toHaveCount(0);
  await page.getByRole('navigation').getByRole('link', { name: 'Pesanan', exact: true }).click();
  await page.getByRole('link', { name: 'Pelanggan', exact: true }).click();
  await page.getByText('Tambah data', { exact: true }).click();
  await page.getByLabel('Nama pelanggan').fill('Bu Siti');
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText('Bu Siti', { exact: true })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Pesanan', exact: true }).click();
  await page.getByText('Pesanan baru', { exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Catat pesanan' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByText('Pesanan baru', { exact: true }).click();
  await page.getByRole('button', { name: 'Pesanan khusus' }).click();
  await expect(page.getByLabel('Tipe pesanan')).toHaveValue('Khusus');
  await page.getByLabel('Nama pesanan').fill('Acara Bu Siti');
  await page.getByLabel('Pelanggan', { exact: true }).selectOption({ label: 'Bu Siti' });
  await page.getByLabel('Menu', { exact: true }).selectOption({ label: 'Nasi ayam kecap' });
  await page.getByLabel('Porsi', { exact: true }).fill('25');
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await page.getByRole('button', { name: /Bu Siti.*25 porsi/ }).click();
  await expect(page.getByRole('heading', { name: 'Acara Bu Siti' })).toBeVisible();
});

test('pesan WhatsApp ditinjau sebelum disimpan sebagai draf', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Dewi · Admin/ }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Pesanan', exact: true }).click();
  await page.getByRole('link', { name: /Dari WhatsApp/ }).click();
  await page.getByLabel('Pesan pesanan').fill('Pesanan: Acara keluarga\n24 kotak\n2026-12-16');
  await page.getByRole('button', { name: 'Tinjau isian' }).click();
  await expect(page.getByLabel('Porsi', { exact: true })).toHaveValue('24');
  await page.locator('[name=customerId]').selectOption({ label: 'Ibu Ratih' });
  await page.locator('[name=menuId]').selectOption({ label: 'Nasi ayam kecap' });
  await page.getByRole('button', { name: 'Buat draf' }).click();
  await expect(page).toHaveURL('/usaha/pesanan');
  await page.getByRole('button', { name: /Ibu Ratih.*24 porsi/ }).click();
  await expect(page.getByRole('heading',{ name:'Acara keluarga', exact:true })).toBeVisible();
});

test('penawaran baru membuat tagihan setelah persetujuan dan pembayaran mengurangi piutang', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Pesanan', exact: true }).click();
  await page.getByRole('button', { name: /Ibu Ratih.*40 porsi/ }).click();
  await page.getByText('Periksa dan buat penawaran').click();
  const due = await page.locator('.workspace-list li').first().getByText(/^\d{4}-\d{2}-\d{2}$/).innerText();
  await page.getByLabel('Mulai produksi (WIB)').fill(due + 'T07:00');
  await page.getByLabel('Selesai produksi (WIB)').fill(due + 'T08:00');
  await page.getByLabel('Tenggat pengiriman (WIB)').fill(due + 'T09:00');
  await page.getByLabel('Unit alat').fill('Kompor 1');
  await page.getByLabel('Total biaya selain bahan (Rp)').fill('5000');
  await page.getByRole('button', { name: 'Periksa kelayakan' }).click();
  await page.getByRole('button', { name: 'Catat penawaran' }).click();
  await expect(page.getByRole('button', { name: 'Konfirmasi dan reservasi' })).toBeDisabled();
  await page.getByLabel('Pelanggan sudah menyetujui penawaran ini').check();
  await page.getByRole('button', { name: 'Konfirmasi dan reservasi' }).click();
  await expect(page.getByText('Dikonfirmasi', { exact: true })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Keuangan', exact: true }).click();
  await page.locator('summary').filter({ hasText: /Pesanan acara Ibu Ratih/ }).click();
  await page.getByLabel('Pembayaran diterima (Rp)').fill('100000');
  await page.getByRole('button', { name: 'Simpan pembayaran' }).click();
  await expect(page.locator('summary').filter({ hasText: /Pesanan acara Ibu Ratih/ })).toContainText('500.000');
});

test('kalender pekerja tetap tersedia setelah muat ulang', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Sari · Pekerja/ }).click();
  await page.getByRole('navigation').getByRole('link', { name: /^Jadwal( saya)?$/ }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Kalender produksi' })).toBeVisible();
  const agenda = page.getByRole('region', { name: 'Agenda produksi' });
  await expect(page.getByRole('heading', { name: 'Jadwal saya' })).toBeVisible();
  await agenda.getByText('Pilih hari dan status').click();
  await expect(agenda.getByText('Masak ayam kecap')).toBeVisible();
  await agenda.getByRole('button', { name: 'Selesai' }).click();
  await expect(agenda.getByRole('status')).toBeVisible();
  await agenda.getByRole('button', { name: 'Semua' }).click();
  await expect(agenda.getByText('Masak ayam kecap')).toBeVisible();
  await expect(page.locator('.fc-event-title').getByText('Masak ayam kecap', { exact: true }).or(page.locator('.fc-event-title').filter({ hasText: 'Masak ayam kecap' })).first()).toBeVisible();
});

test('stok bertambah sesudah bahan diterima', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Dewi · Admin/ }).click();
  await page.goto('/usaha/belanja');
  await page.getByText('Catat pembelian', { exact: true }).click();
  await page.getByLabel(/Bahan dan satuan/).selectOption('rice');
  await page.getByLabel('Jumlah pembelian').fill('200');
  await page.getByLabel('Harga beli per satuan (Rp)').fill('20');
  await page.getByRole('button', { name: 'Simpan pembelian' }).click();
  await expect(page.getByText(/Menunggu penerimaan/)).toBeVisible();
  await page.getByRole('button', { name: 'Terima bahan' }).click();
  await page.getByRole('link', { name: 'Lihat persediaan' }).click();
  const rice = page.locator('.stock-amounts').filter({ hasText: 'Beras' });
  await expect(rice.locator('span')).toHaveText(['Beras', '4700 g', '0 g']);
  await expect(rice.locator('b')).toHaveText('4700 g');
  await page.getByRole('searchbox', { name: 'Cari bahan atau kemasan' }).fill('beras');
  await expect(page.locator('.record-row')).toHaveCount(1);
  await expect(rice).toBeVisible();
  await page.getByText('Riwayat stok Beras', { exact: true }).click();
  await page.getByText('Koreksi stok fisik', { exact: true }).first().click();
  await page.getByLabel('Stok aktual (g)').first().fill('4600');
  await page.getByLabel('Alasan', { exact: true }).first().fill('Penimbangan ulang');
  await page.getByRole('button', { name: 'Simpan koreksi' }).click();
  await expect(rice.locator('span')).toHaveText(['Beras', '4600 g', '0 g']);
  await expect(rice.locator('b')).toHaveText('4600 g');
});

test('pemilik memberi dan mencabut akses keuangan admin dalam ruang demo', async ({ page }) => {
  async function choose(name) {
    await page.goto('/demo');
    await page.getByRole('button', { name }).click();
  }
  await choose(/Bu Rina · Pemilik/);
  await page.goto('/usaha/anggota');
  await page.getByLabel('Keuangan, harga dan analisis').click();
  await expect(page.getByLabel('Keuangan, harga dan analisis')).toBeChecked();
  await choose(/Dewi · Admin/);
  await page.goto('/usaha/keuangan');
  await expect(page.getByRole('heading', { name: 'Pencatatan keuangan' })).toBeVisible();
  await choose(/Bu Rina · Pemilik/);
  await page.goto('/usaha/anggota');
  await page.getByLabel('Keuangan, harga dan analisis').click();
  await expect(page.getByLabel('Keuangan, harga dan analisis')).not.toBeChecked();
  await choose(/Dewi · Admin/);
  await page.goto('/usaha/keuangan');
  await expect(page).toHaveURL('/usaha');
});




test('revisi draf meneruskan variasi bahan ke penawaran', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Pesanan', exact: true }).click();
  await page.getByRole('button', { name: /Ibu Ratih.*40 porsi/ }).click();
  await page.getByText('Revisi dan variasi pesanan').click();
  await page.getByLabel('Jumlah porsi revisi').fill('20');
  await page.locator('[name=variation-0]').selectOption('half');
  await page.getByRole('button', { name: 'Simpan revisi draf' }).click();
  await expect(page.getByText('Revisi draf tersimpan.')).toBeVisible();
  await expect(page.getByText('20 porsi', { exact: true })).toBeVisible();
  await page.getByText('Periksa dan buat penawaran').click();
  const due = await page.locator('.workspace-list li').first().getByText(/^\d{4}-\d{2}-\d{2}$/).innerText();
  await page.getByLabel('Mulai produksi (WIB)').fill(due + 'T07:00');
  await page.getByLabel('Selesai produksi (WIB)').fill(due + 'T08:00');
  await page.getByLabel('Tenggat pengiriman (WIB)').fill(due + 'T09:00');
  await page.getByLabel('Unit alat').fill('Kompor 1');
  await page.getByLabel('Total biaya selain bahan (Rp)').fill('0');
  await page.getByRole('button', { name: 'Periksa kelayakan' }).click();
  await expect(page.getByText(/Biaya Rp\s?88\.000/)).toBeVisible();
});
