import { expect, test } from '@playwright/test';

test('navigasi demo memakai ikon kembali dan layout menyesuaikan lebar layar', async ({ page }) => {
  await page.goto('/demo');
  const back = page.getByRole('link', { name: 'Kembali' });
  await expect(back.locator('img')).toBeVisible();
  await expect(back).not.toContainText('Kembali');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await expect(page).toHaveURL('/usaha');
  await expect(page.locator('.dashboard-tools')).toBeVisible();

  for (const [width, height, expectedColumns] of [[1024, 768, 2], [1440, 960, 4], [390, 844, 2]]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const sidebarNav = document.querySelector('.desktop-workspace-nav');
      return {
        columns: getComputedStyle(document.querySelector('.dashboard-tools')).gridTemplateColumns.split(' ').length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        sidebarScrollbar: sidebarNav ? getComputedStyle(sidebarNav, '::-webkit-scrollbar').display : null,
      };
    });
    expect(layout.columns).toBe(expectedColumns);
    expect(layout.overflow).toBe(false);
    if (width >= 1024) expect(layout.sidebarScrollbar).toBe('none');
  }
});

test('pilihan tetap pada demo tampil sebagai radio dengan peran yang tersimpan', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await expect(page).toHaveURL('/usaha');
  await page.goto('/usaha/anggota');
  await page.getByRole('group',{name:'Peran undangan'}).getByRole('radio', { name: 'Admin', exact: true }).check();
  await page.getByRole('button', { name: 'Buat tautan demo' }).click();
  await expect(page.getByText('Admin · Aktif')).toBeVisible();
});

test('halaman usaha utama tidak meluber pada ukuran ponsel, tablet dan laptop', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await expect(page).toHaveURL('/usaha');

  for (const route of ['/usaha', '/usaha/keuangan', '/usaha/kapasitas', '/usaha/menu/baru']) {
    await page.goto(route);
    await expect(page.locator('.workspace-main')).toBeVisible();
    for (const [width, height] of [[320, 740], [390, 844], [768, 1024], [1024, 768], [1440, 960]]) {
      await page.setViewportSize({ width, height });
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(documentWidth, route + ' pada ' + width + ' px').toBeLessThanOrEqual(width);
    }
  }
});

test('tombol sidebar tetap terlihat saat diciutkan dan hover lama dibersihkan saat navigasi', async ({ page }) => {
  await page.setViewportSize({ width:1024, height:768 });
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();
  const nav = page.getByRole('navigation', { name:'Menu ruang usaha' });
  await page.getByRole('button', { name:'Ringkas navigasi' }).click();
  const expand = page.getByRole('button', { name:'Perluas navigasi' });
  await expect(expand).toBeVisible();
  await expect(expand.locator('img')).toBeVisible();
  expect((await expand.boundingBox()).width).toBeGreaterThanOrEqual(36);
  await page.locator('.workspace-main').evaluate((main) => { main.style.minHeight = '180vh'; });
  await page.evaluate(() => window.scrollTo(0, 600));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const scrolledBounds = await expand.boundingBox();
  expect(scrolledBounds.y).toBeGreaterThanOrEqual(0);
  expect(scrolledBounds.y + scrolledBounds.height).toBeLessThanOrEqual(768);
  await expand.click();

  const home = nav.getByRole('link', { name:'Beranda' });
  const bounds = await home.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.evaluate(() => document.querySelector('.desktop-workspace-nav a[href="/usaha/pesanan"]').click());
  await expect(page).toHaveURL('/usaha/pesanan');
  await expect(nav).toHaveAttribute('data-route-changed', 'true');
  await expect.poll(() => home.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  const kitchen = nav.getByRole('link', { name:'Dapur' });
  await kitchen.hover();
  await expect(nav).not.toHaveAttribute('data-route-changed');
  await expect.poll(() => kitchen.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
});

test('ukuran tulisan kecil tersimpan pada tampilan usaha', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();
  await page.goto('/usaha/aksesibilitas');
  const small = page.getByRole('radio', { name:'Kecil', exact:true });
  const example=page.getByText('Pesanan hari ini',{exact:true});
  const size=()=>example.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const normal=await size();
  await page.getByRole('radio',{name:'Besar',exact:true}).click();
  await expect.poll(size).toBeGreaterThanOrEqual(normal*1.2);
  await page.getByRole('radio',{name:'Normal',exact:true}).click();
  await expect.poll(size).toBe(normal);
  await small.click();
  await expect(small).toBeChecked();
  await expect.poll(size).toBeLessThanOrEqual(normal*0.9);
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-text-size', 'small');
  await page.reload();
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-text-size', 'small');
  await expect(small).toBeChecked();
});

test('label kapasitas dan kas memakai kalimat normal dan font Nunito', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();

  const capacityLabel = page.locator('.daily-hero > div > span');
  await expect(capacityLabel).toHaveText('Kapasitas hari ini');
  await expect(capacityLabel).toHaveCSS('text-transform', 'none');
  await expect.poll(() => capacityLabel.evaluate(element => getComputedStyle(element).fontFamily)).toContain('Nunito');

  await page.goto('/usaha/keuangan');
  const cashLabel = page.locator('.cash-total > span');
  await expect(cashLabel).toHaveText('Kas operasional');
  await expect(cashLabel).toHaveCSS('text-transform', 'none');
  await expect.poll(() => cashLabel.evaluate(element => getComputedStyle(element).fontFamily)).toContain('Nunito');
});

test('dashboard cards and order shortcut match the requested styling', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();

  await expect(page.locator('.attention')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  for (const link of await page.locator('.check-tabs a').all()) {
    await expect(link).toHaveCSS('background-color', 'rgb(38, 66, 43)');
    await expect(link).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
  const dailyMenu = page.locator('.daily-menu-cta');
  await dailyMenu.hover();
  await expect(dailyMenu).toHaveCSS('text-decoration-line', 'none');

  await page.goto('/usaha/lainnya');
  await expect(page.locator('.quick-create svg')).toHaveClass(/lucide-plus/);
});

test('pengaturan demo tidak menampilkan panel data demo', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();
  await page.goto('/usaha/pengaturan');
  await expect(page.getByRole('heading', { name:'Pengaturan' })).toBeVisible();
  await expect(page.getByText('Data demo', { exact:true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name:'Cadangan data demo' })).toHaveCount(0);
});

test('arus kas berpindah antara ringkasan dan data per tanggal', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name:/Bu Rina · Pemilik/ }).click();
  await page.goto('/usaha/analisis');
  await expect(page.locator('.cash-chart')).toContainText('Belum ada arus kas pada periode ini.');
  await page.evaluate(() => {
    const key = 'pawon.workspace.demo.v2';
    const workspace = JSON.parse(sessionStorage.getItem(key)) ?? {
      setup: { name:'Dapur Bu Rina', mode:'team', orderType:'Harian dan acara', opens:'06:00', closes:'14:00', workers:3, equipment:'2 kompor', cash:800000, portions:150 },
      customers:[], ingredients:[], menus:[], orders:[], tasks:[], movements:[], deliveries:[], payments:[], issues:[], team:[],
    };
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone:'Asia/Jakarta', year:'numeric', month:'2-digit', day:'2-digit',
    }).format(new Date());
    workspace.payments = [
      { id:'test-income', due:today, amount:120000, type:'Pemasukan', name:'Kas masuk uji' },
      { id:'test-expense', due:today, amount:30000, type:'Pengeluaran', name:'Kas keluar uji' },
    ];
    sessionStorage.setItem(key, JSON.stringify(workspace));
  });
  await page.reload();
  await expect(page.locator('.cash-chart')).toHaveAttribute('data-cash-view', 'summary');
  const summaryBar = await page.locator('.cash-chart .recharts-bar-rectangle path').first().evaluate((element) => {
    const bounds = element.getBBox();
    return bounds.width > bounds.height;
  });
  expect(summaryBar).toBe(true);
  await page.getByLabel('Tampilan arus kas').selectOption('daily');
  await expect(page.locator('.cash-chart')).toHaveAttribute('data-cash-view', 'daily');
  await expect(page.locator('.cash-chart')).toContainText('Semua batang menggunakan skala yang sama.');
  const dailyBar = await page.locator('.cash-chart .recharts-bar-rectangle path').first().evaluate((element) => {
    const bounds = element.getBBox();
    return bounds.width > bounds.height;
  });
  expect(dailyBar).toBe(true);
});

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
  await expect(page.getByRole('radio', { name: 'Khusus', exact: true })).toBeChecked();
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
  await page.getByRole('button', { name: 'Periksa data' }).click();
  await expect(page.getByLabel('Porsi', { exact: true })).toHaveValue('24');
  await page.locator('[name=customerId]').selectOption({ label: 'Ibu Ratih' });
  await page.locator('[name=menuId]').selectOption({ label: 'Nasi ayam kecap' });
  await page.getByRole('button', { name: 'Buat draf' }).click();
  await expect(page).toHaveURL('/usaha/pesanan');
  await page.getByRole('button', { name: /Ibu Ratih.*24 porsi/ }).click();
  await expect(page.getByRole('heading',{ name:'Acara keluarga', exact:true })).toBeVisible();
});

test('DP draf bertahan sesudah muat ulang tanpa tagihan dan bisa direfund', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Keuangan', exact: true }).click();
  await page.getByRole('link', { name: 'Uang muka' }).click();
  const draft = page.locator('#advance-list');
  await draft.locator('summary').click();
  await draft.getByLabel('DP diterima (Rp)').fill('100000');
  await draft.getByRole('button', { name:'Simpan DP' }).click();
  await expect(draft.locator('summary')).toContainText('100.000');
  await page.reload();
  await expect(page.getByText('Belum ada tagihan pesanan terkonfirmasi.')).toBeVisible();
  await expect(draft.locator('summary')).toContainText('100.000');
  await draft.locator('summary').click();
  await draft.getByLabel('Nominal refund (Rp)').fill('100000');
  await draft.getByLabel('Alasan refund').fill('Acara ditunda');
  page.once('dialog', dialog => dialog.accept());
  await draft.getByRole('button', {name:'Catat refund'}).click();
  await expect(draft.locator('summary')).toContainText(/DP diterima Rp\s*0$/);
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
  await page.evaluate(() => {
    const key = 'pawon.workspace.demo.v2';
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
    const workspace = JSON.parse(sessionStorage.getItem(key) || 'null') || {
      setup: { name: 'Dapur Bu Rina', mode: 'team', orderType: 'Harian dan acara', opens: '06:00', closes: '14:00', workers: 3, equipment: '2 kompor dan 1 meja kemas', cash: 800000, portions: 150 },
      customers: [{ id: 'customer-1', name: 'Ibu Ratih', subscription: 'Tidak' }],
      ingredients: [{ id: 'rice', name: 'Beras', unit: 'g', stock: 4500, price: 16 }, { id: 'chicken', name: 'Ayam', unit: 'g', stock: 5500, price: 38 }],
      menus: [{ id: 'ayam', name: 'Nasi ayam kecap', price: 15000, ingredients: [{ id: 'rice', quantity: 75 }, { id: 'chicken', quantity: 100 }] }],
      orders: [{ id: 'order-1', name: 'Pesanan acara Ibu Ratih', customerId: 'customer-1', menuId: 'ayam', portions: 40, due: today, status: 'Draf' }],
      tasks: [{ id: 'task-1', name: 'Masak ayam kecap', assignee: 'Sari', due: today, status: 'Belum dimulai' }],
      movements: [], deliveries: [], payments: [], issues: [],
      team: [{ id: 'worker', name: 'Sari', role: 'Pekerja' }, { id: 'admin', name: 'Dewi', role: 'Admin' }],
    };
    workspace.orders.push({
      id: 'timed-order', name: 'Pesanan terjadwal', menuId: 'ayam', customerId: 'customer-1',
      portions: 1, due: today, status: 'Dikonfirmasi', invoice: 1,
      reservation: { start: today + 'T08:00', end: today + 'T09:00', deadline: today + 'T10:00' },
    });
    workspace.tasks.push({
      id: 'timed-task', orderId: 'timed-order', name: 'Masak terjadwal',
      assignee: 'Sari', due: today, status: 'Belum dimulai',
    });
    sessionStorage.setItem(key, JSON.stringify(workspace));
  });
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
  await expect(page.locator('.fc-event-title').filter({ hasText: 'Masak terjadwal' })).toBeVisible();
  await expect(page.locator('.fc-event-title').filter({ hasText: 'Masak ayam kecap' })).toHaveCount(0);
});

test('stok bertambah sesudah bahan diterima', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Dewi · Admin/ }).click();
  await page.goto('/usaha/belanja');
  await page.getByText('Catat pembelian', { exact: true }).click();
  await page.getByLabel(/Bahan dan satuan/).selectOption('rice');
  await page.getByLabel('Jumlah pembelian').fill('200');
  await page.getByLabel('Harga per satuan (Rp)').fill('20');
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
  await page.getByText('Perbarui jumlah stok', { exact: true }).first().click();
  await page.getByLabel('Jumlah stok saat ini (g)').first().fill('4600');
  await page.getByLabel('Alasan', { exact: true }).first().fill('Penimbangan ulang');
  await page.getByRole('button', { name: 'Simpan koreksi' }).click();
  await expect(rice.locator('span')).toHaveText(['Beras', '4600 g', '0 g']);
  await expect(rice.locator('b')).toHaveText('4600 g');
});

test('pemilik bisa mencabut hak sunting menu tanpa membuka laporan',async({page})=>{
  async function choose(name) {
    await page.goto('/demo');
    await page.getByRole('button',{name}).click();
    await expect(page).toHaveURL('/usaha');
  }
  const grant = page.getByLabel('Kelola menu dan resep');
  const edit = page.getByRole('link',{name:'Buat versi resep'});
  await choose(/Bu Rina · Pemilik/);
  await page.goto('/usaha/anggota');
  await expect(grant).not.toBeChecked();
  await grant.click();
  await expect(grant).toBeChecked();

  await choose(/Dewi · Admin/);
  await page.goto('/usaha/menu/resep');
  await edit.click();
  await page.getByLabel('Cara membuat').fill('Masak sesuai resep uji');
  await page.getByRole('button',{name:'Simpan sebagai versi baru'}).click();
  await expect(page.getByText('Masak sesuai resep uji')).toBeVisible();
  await page.goto('/usaha/analisis');
  await expect(page).toHaveURL('/usaha');

  await choose(/Bu Rina · Pemilik/);
  await page.goto('/usaha/anggota');
  await expect(grant).toBeChecked();
  await grant.click();
  await expect(grant).not.toBeChecked();
  await choose(/Dewi · Admin/);
  await page.goto('/usaha/menu/resep/ayam/baru');
  await expect(page).toHaveURL('/usaha/menu/resep');
  await expect(edit).toHaveCount(0);
  await page.getByRole('link',{name:'Lihat riwayat versi'}).click();
  await expect(page.getByText('Masak sesuai resep uji')).toBeVisible();
  await expect(page.getByText('Susun versi baru')).toHaveCount(0);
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
  await expect(page.locator('.check-money').getByText(/Biaya Rp\s?88\.000/)).toBeVisible();
});

test('proyeksi kas memisahkan saldo tercatat dan kategori pengeluaran tersimpan di riwayat', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Bu Rina · Pemilik/ }).click();
  await page.evaluate(() => {
    const key = 'pawon.workspace.demo.v2';
    const workspace = JSON.parse(sessionStorage.getItem(key)) ?? {
      setup: { name: 'Dapur Bu Rina', mode: 'team', orderType: 'Harian dan acara', opens: '06:00', closes: '14:00', workers: 3, equipment: '2 kompor dan 1 meja kemas', cash: 800000, portions: 150 },
      customers: [{ id: 'customer-1', name: 'Ibu Ratih', subscription: 'Tidak' }],
      ingredients: [],
      menus: [],
      orders: [],
      tasks: [],
      movements: [],
      deliveries: [],
      payments: [],
      issues: [],
      team: [],
    };
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
    workspace.orders = [{
      id: 'future-order',
      name: 'Pesanan mendatang',
      due: '2099-12-31',
      status: 'Dikonfirmasi',
      invoice: 500000,
    }];
    workspace.payments = [{
      id: 'received-dp',
      orderId: 'future-order',
      name: 'DP · Pesanan mendatang',
      due: today,
      amount: 100000,
      type: 'Pemasukan',
    }];
    sessionStorage.setItem(key, JSON.stringify(workspace));
  });
  await page.goto('/usaha/keuangan');
  await expect(page.locator('.cash-total > strong')).toHaveText(/Rp\s900\.000/);
  await expect(page.locator('.finance-notes')).toContainText(/Piutang · Rp\s400\.000/);
  await page.getByText('Lihat proyeksi kas', { exact: true }).click();
  await expect(page.locator('.cash-projection-panel')).toContainText(/Rp\s400\.000/);
  await expect(page.locator('.cash-projection-panel')).toContainText('Uang yang belum diterima tidak menambah saldo ini.');

  await page.locator('.finance-action-links a').filter({ hasText: 'Pengeluaran' }).click();
  await expect(page.locator('#expense-entry')).toHaveAttribute('open', '');
  await page.getByLabel('Jumlah').fill('30000');
  await page.getByRole('button', { name: 'Simpan pengeluaran' }).click();
  await expect(page.locator('.record-row').filter({ hasText: 'Operasional' })).toContainText(/Pengeluaran · Rp\s30\.000/);
  await expect(page.locator('.cash-total > strong')).toHaveText(/Rp\s870\.000/);
  await expect(page.locator('.finance-notes')).toContainText(/Pengeluaran · Rp\s30\.000/);
  const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('pawon.workspace.demo.v2')).payments.find((row) => row.name === 'Operasional'));
  expect(saved).toMatchObject({ name: 'Operasional', type: 'Pengeluaran', amount: 30000 });
});
