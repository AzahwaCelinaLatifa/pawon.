# Bukti pengujian revisi produk PAWON

## Retes perbaikan QA, 15 Desember 2026 malam

Kandidat lokal dari `53fbf8ca` dengan perubahan yang belum di-commit. Data sintetis, Edge pada Windows, satu pekerja Playwright. Angka di bawah berasal dari beberapa putaran. Ulangan tidak dihitung sebagai kasus baru.

| Kasus | Hasil dan cakupan |
| --- | --- |
| QA01 · Izin menu | [Tes API](../backend/test/security.test.js) dan [alur Pemilik dan Admin](../frontend/e2e/workspace.spec.js) lulus. Pemilik mengatur hak semua Admin usaha tersebut. Hak edit menu terpisah dari laporan. Setelah pencabutan, permintaan tulis berikutnya di sesi API yang sama ditolak dan data tetap. [Tes dua peran](../frontend/e2e/roleFixture.js) memeriksa tombol dan rute editor. |
| QA02 · Tata letak | [Pengukuran desktop](../frontend/e2e/production.spec.js) lulus setelah menunggu elemen dan font tersedia. Batas lebar, tinggi dan jarak tidak diubah. |
| QA03 · Foto | [Skenario akun](../frontend/e2e/account.fixture.spec.js) lulus. Saat respons simpan hilang, aplikasi menyatakan status belum pasti dan menawarkan percobaan ulang. Pemeriksaan menggunakan penyimpanan dan sinyal lokal. |
| QA04 · Navigasi awal | Tiga kasus yang sebelumnya melampaui batas waktu lulus dalam pengulangan lokal. [Pemanasan Vite](../frontend/vite.config.js) hanya berjalan saat port pengujian ditentukan. Penyebab awal belum terbukti dan CI Linux belum terverifikasi. |
| QA05 dan QA06 · Zoom dan warna | [Tes pintasan](../frontend/e2e/shortcuts.spec.js) memeriksa posisi setelah layout stabil dan latar putih sesuai keputusan terakhir pemilik produk. [Hasil visual](frontend-audit.md) memuat batas pemeriksaan. |
| Unit dan integrasi | 21 tes backend dan 57 tes frontend lulus. Dua koneksi PostgreSQL menghasilkan tepat satu konfirmasi untuk dua permintaan masing-masing 40 dari kapasitas 60. Sisa 20 porsi dan 6.000 g stok. |
| Browser | 87 dari 88 tes awal lulus. Tes izin baru menggunakan klik dan menunggu keadaan kotak centang setelah simpan. Tes ini lalu lulus. Dua tes zoom tambahan sempat membaca posisi sebelum stabil dan lulus setelah pengukuran diulang sampai stabil. Sepuluh tes akun dan satu tes CAPTCHA sintetis lulus terpisah. |
| Supabase staging | Pemeriksaan baca saja pada skema serta permintaan GET /api/health melalui backend lokal lulus dengan HTTP 200. Tidak ada migrasi atau data baru. Transaksi, email, foto dan Realtime pada situs staging HTTPS versi ini masih harus diuji. |

Hasil GitHub Actions pada versi yang sama, pengujian dua perangkat fisik dan verifikasi seluruh acuan visual masih tertunda. Bagian berikut merekam pemeriksaan revisi produk sebelumnya.

15 Desember 2026 · [Batas penggunaan](product-refinement.md) · [Database](database.md) · [Arsip sebelum revisi](TEST_REPORT.md) · [Daftar sebelum rilis](RELEASE.md)

## Lingkungan dan hasil

Data uji lokal dibuat untuk pemeriksaan ini. Browser Edge berjalan di satu laptop. Pengujian akun memakai layanan pengganti untuk Auth, media dan sinyal perubahan. Pengujian PostgreSQL lokal memakai dua koneksi berbeda. Pemeriksaan Supabase staging mencakup penerapan skema dan pembacaan metadata. Tidak ada pengujian transaksi di produksi.

| Pemeriksaan | Status dan bukti |
| --- | --- |
| Lint, unit dan integrasi | Lulus. ESLint frontend, 57 tes Vitest dan 21 tes backend Node. [Perhitungan](../frontend/src/features/workspace/decision.test.js), [transaksi](../backend/test/api.test.js), [hak akses](../backend/test/security.test.js), [RLS](../backend/test/rls.test.js). |
| PostgreSQL 17.12 lokal | Lulus. [Pemeriksaan dua koneksi](../backend/checks/local-postgres.mjs) memakai tujuh migrasi, ruang kosong dan simulasi komponen Supabase. Satu respons 200 dan satu 409. Ulangi ID yang berhasil memperoleh 200 tanpa duplikasi. Pengajuan ulang yang melebihi kapasitas memperoleh 422. Sisa 20 porsi dan 6.000 g stok, masing-masing satu alokasi, tugas, tagihan dan catatan audit konfirmasi. |
| Akun, izin dan berkas | Lulus lokal. [10 skenario akun](../frontend/e2e/account.fixture.spec.js) termasuk pemulihan, perubahan izin, foto di sesi kedua, demo tanpa akses ke akun privat, dan tampilan 390 serta 1440 px. Satu skenario terpisah memeriksa CAPTCHA sintetis dan CSP laporan pada masuk, daftar, pemulihan. |
| Staging Supabase | Lulus untuk skema. Tujuh migrasi, 34 tabel dengan RLS, dua bucket privat dan publikasi sinyal. Belum diuji ulang untuk seluruh transaksi, foto dan sinkronisasi melalui versi aplikasi terbaru di hosting HTTPS. |
| Build dan pemeriksaan statis | Lulus untuk build lokal dan [pemeriksaan pola rahasia](../scripts/release-check.mjs). Vite memperingatkan ukuran berkas utama di atas 500 kB dan komentar anotasi dalam Zod. Pemeriksaan pola tidak menjamin semua rahasia atau riwayat Git bebas kebocoran. |

## Sebelas skenario usaha

| Skenario | Bukti dan hasil lokal |
| --- | --- |
| 1. Rutin | Lulus. Delapan indikator terpenuhi. Konfirmasi membutuhkan persetujuan dan membuat tagihan. Pembayaran mengurangi piutang. |
| 2. Melebihi kapasitas | Lulus. Dua pesanan 40 pada kapasitas 60 tidak dapat sama-sama dikonfirmasi. Contoh 200 porsi di demo bisa dicoba ulang menjadi 55 tanpa mengubah stok atau kas. |
| 3. Modal kurang | Lulus. Kas Rp10.000, utang Rp8.000 dan kebutuhan tunai Rp4.000 memberi kekurangan Rp2.000. DP yang baru direncanakan tidak menaikkan kas. |
| 4. Harga merugikan | Lulus. Harga Rp10.000 pada biaya Rp11.000 tertahan. Simulasi harga Rp14.000 menghasilkan laba Rp18.000 untuk enam loyang tanpa menimpa katalog. |
| 5. Bahan kurang | Lulus. Lima belas loyang dibulatkan ke enam belas. Selisih kebutuhan bahan Rp90.000. Belanja tunai simulasi memperbaiki stok sementara kendala kas masih terdeteksi. Penerimaan barang sungguhan diuji di API lokal dengan data sintetis. |
| 6. Data belum lengkap | Lulus. Tanpa jadwal batch atau resep, keputusan lengkap ditahan. Produk roti Rp50.000 dengan biaya perkiraan Rp32.000 hanya menampilkan estimasi laba Rp18.000. |
| 7. Selisih laba | Lulus. Pemakaian 600 menjadi 650 g, harga Rp100 menjadi Rp110 per gram dan kemasan bertambah Rp2.000. Dari estimasi laba Rp55.000 tersisa Rp41.500. |
| 8. Mandiri | Lulus. Pemilik memulai bakery sendiri dan dapat mencatat biaya terakhir tanpa menggandakan pengeluaran. |
| 9. Tim | Lulus lokal. Dua usaha dengan enam identitas, izin Admin, tugas Pekerja, pemisahan data dan file, serta pencabutan izin pada sesi aktif. |
| 10. Revisi dan pembatalan | Lulus lokal. Perubahan draf memerlukan pemeriksaan baru. Pembatalan sebelum produksi mengembalikan alokasi dan mempertahankan pengeluaran. |
| 11. Beragam produk | Lulus lokal. Nasi ayam dan bakery memakai porsi dan loyang. Uji campuran mengonversi enam dari dua belas loyang menjadi pemakaian setengah hari. Produk berkapasitas seratus buah masih memiliki ruang lima puluh buah. |

## Pengujian browser

| Rangkaian Edge | Hasil |
| --- | --- |
| Umum sebelum tambahan pilihan produk di beranda | 75 dari 75 lulus, termasuk panduan, daftar, login, keluar, navigasi peran, pembayaran dan revisi draf. |
| Verifikasi setelah pilihan produk ditambahkan | 14 dari 14 lulus. Lima alur revisi dan sembilan ukuran layar. Sebagian pengujian sama dengan rangkaian umum. |
| Pemeriksaan terakhir setelah perbaikan jarak teks dan ikon | 3 dari 3 lulus. Simulasi di 390 dan 1440 px serta pemilihan produk dengan nama panjang di 360 px. |
| Pratinjau hasil build lokal | Lulus di Edge pada lebar 390 px. Alamat demo memberi HTTP 200. Beranda menampilkan 150 porsi, simulasi 200 porsi menawarkan 55 porsi. Selama alur ini tidak tercatat permintaan keluar atau galat JavaScript. JavaScript utama 862,63 kB sebelum gzip dan 245,12 kB setelah gzip. |

Pada percobaan awal, tes memilih tiga gambar sekaligus, mengukur kartu keluar di tengah animasi dan masih mencari judul pendaftaran lama. Tes sekarang memeriksa slide aktif, pergantian foto, ukuran kartu sesudah animasi dan teks yang tampil. Pada uji revisi, komponen juga pernah mengembalikan alat dan biaya ke patokan awal. Sesudah perbaikan, perubahan 40 ke 36 porsi tetap memakai Kompor biru dan Rp7.500 hingga penawaran tersimpan.

### Tangkapan layar contoh

| Tahap | Ponsel | Desktop |
| --- | --- | --- |
| Beranda | [390 px](visual/refinement/beranda-390.png) | [1440 px](visual/refinement/beranda-1440.png) |
| Alternatif pesanan besar | [390 px](visual/refinement/risiko-390.png) | [1440 px](visual/refinement/risiko-1440.png) |
| Saran harga | [390 px](visual/refinement/harga-390.png) | [1440 px](visual/refinement/harga-1440.png) |
| Bakery | [Mulai cepat](visual/refinement/mulai-360.png) dan [pilih kapasitas produk](visual/refinement/campuran-360.png) pada 360 px | Contoh khusus ponsel |

Gambar beranda memakai ukuran layar. Beberapa gambar formulir merekam seluruh halaman sekaligus. Bilah navigasi ponsel tetap pada tepi layar ketika halaman digulir.

[Alur revisi](../frontend/e2e/refinement.spec.js) · [Alur operasional](../frontend/e2e/workspace.spec.js) · [Responsif](../frontend/e2e/responsive.spec.js) · [Pengantar](../frontend/e2e/public.spec.js)

Pemeriksaan lintas ukuran membuka 26 rute operasional Pemilik pada 320, 360, 390, 430, 768, 1024, 1280, 1440 dan 1920 px. Pemeriksaan membaca judul, lebar dokumen dan galat JavaScript. Kalender harus sudah tampil sebelum pengukuran. Tampilan masuk, daftar dan keluar memeriksa foto aktif serta posisi kartu setelah animasi. Pengujian ini tidak menilai kecocokan piksel seluruh layar atau aksesibilitas dengan pembaca layar.

## Menjalankan ulang

Gunakan salinan proyek dengan data sintetis dan tanpa variabel produksi. Dari folder utama jalankan `npm run lint --prefix frontend`, `npm test`, `npm run build` dan `node scripts/release-check.mjs`. Untuk browser lokal yang memiliki Edge, jalankan `npm run test:e2e --prefix frontend -- --workers=1 --timeout=65000`. [Konfigurasi Playwright](../frontend/playwright.config.js) menyediakan mode khusus akun. Untuk sepuluh skenario akun aktifkan PAWON_AUTH_FIXTURE dan PAWON_CLOUD_FIXTURE dengan nilai 1 serta kecualikan CAPTCHA. Jalankan CAPTCHA sendiri dengan PAWON_AUTH_FIXTURE dan PAWON_CAPTCHA_FIXTURE bernilai 1, tanpa cloud. Gunakan proses berbeda agar variabel uji tidak tertinggal.

## Sebelum membuka akses publik

- **Belum diuji** — laptop dan ponsel fisik pada alamat HTTPS staging yang sama. Ulangi pemulihan akun, penerimaan undangan, foto dari akun kedua, konfirmasi, DP, serah terima dan penutupan biaya untuk versi ini. Periksa pembatasan akses lintas usaha dan pencabutan izin.
- **Menunggu konfigurasi** — origin dan redirect Auth, CAPTCHA pada penyedia sebenarnya, pengaturan hosting dan firewall, CSP setelah periode laporan serta prosedur pencadangan dan pemulihan. Lihat [panduan rilis](RELEASE.md).
- **Belum diukur dengan pengguna** — berikan data yang sama kepada pemilik usaha nasi kotak dan bakery. Catat waktu menghitung HPP dan menilai pesanan secara manual, lalu di PAWON. Ulangi dengan urutan terbalik pada peserta lain. Catat jawaban, biaya yang terlewat, kebutuhan bantuan dan bagian yang membingungkan. Jangan memasukkan identitas pelanggan. Tidak ada klaim penghematan waktu sebelum pengukuran ini.
- Tahan peluncuran jika terjadi pelanggaran izin, akses silang usaha, kebocoran rahasia, selisih transaksi, atau pemulihan data belum dapat dibuktikan.
