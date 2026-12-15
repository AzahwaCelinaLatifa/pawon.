# Pembersihan frontend PAWON

## Revisi 15 Desember 2026

Pemeriksaan dan simulasi di [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) sekarang diarahkan ke [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx). Harga memakai [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx). Fungsi recommendPrice lama dihapus dan pengujian pembulatan memakai priceAdvice yang juga digunakan aplikasi. Kebutuhan bahan dan kapasitas tetap memakai ToolForm.

Tidak ada penghapusan aset atau dependensi pada revisi ini. Foto, ornamen dan ikon yang masih dirujuk oleh komponen, CSS dan pemuatan dinamis dipertahankan. Tidak ada aset pihak ketiga pengganti atau perubahan pada Storage. Inventaris dan status lisensi di bawah berasal dari audit sebelumnya.

## Arsip inventaris awal

14 Desember 2026 · [Peta halaman](page-map.md) · [Audit visual](frontend-audit.md)

## Ukuran aset lokal

Revisi setelah inventaris: favicon [frontend/public/favicon.svg](../frontend/public/favicon.svg) memakai simbol P dari Figma Page 2 node `297:18630`; hak penggunaan belum diverifikasi terpisah untuk publikasi. [dropdown-chevron.svg](../frontend/src/assets/dropdown-chevron.svg) adalah SVG lokal untuk panah select. Slider masuk/daftar menggunakan ulang foto Page 2 yang sudah ada, tanpa menambah salinan.

Ukuran berkas di [src/assets](../frontend/src/assets), sebelum kompresi HTTP. Hasil build dan unggahan pengguna tidak dihitung.

| Tahap | Berkas | Byte |
| --- | ---: | ---: |
| Awal | 253 | 8282137 |
| Simulasi awal ditambah semua aset Page 2 | 399 | 13309798 |
| Akhir | 331 | 5565937 |

Berkurang 2716200 byte (32,8%) dari kondisi awal. Salinan awal berada di luar proyek. Tidak ada penghapusan file Supabase Storage.

## Kode dan dependensi

| Lokasi | Tindakan dan alasan |
| --- | --- |
| [package.json](../frontend/package.json) dan [package-lock.json](../frontend/package-lock.json) | dayjs dihapus dengan npm secara offline. Tidak ada pemanggilan dari kode, skrip, konfigurasi, atau tes. Versi pustaka utama dipertahankan. |
| [Gaya dasar](../frontend/src/styles/global.css) dan [ruang kerja](../frontend/src/styles/workspace.css) | Aturan lama untuk pemilih ruang, pilihan demo, dan formulir penyiapan yang tidak lagi dirender dibersihkan. Gaya halaman awal ada di [welcome.css](../frontend/src/features/welcome/welcome.css). |
| [Fitur](../frontend/src/features) | Impor gambar lama dan cabang kondisi Pemilik yang tidak terjangkau dibersihkan. Foto bersama memakai [FeaturePhoto](../frontend/src/features/workspace/FeaturePhoto.jsx). Tidak ada file halaman, komponen, tes atau migrasi yang dihapus. |

## Aset yang dilepas (69)

Nama relatif terhadap src/assets. Pemeriksaan mencakup impor, pemuatan dinamis, glob, string, JSX, CSS, HTML, konfigurasi, route, tes, dokumentasi dan acuan backend lokal. Berkas tanpa kepastian tetap dipertahankan. Lihat [inventaris aset](page-map.md#aset), termasuk kandidat tanpa acuan langsung. order-meal.png masih dipakai pengujian.

| Nama lama | Byte | Alasan |
| --- | ---: | --- |
| `0b2978a387f192f1.svg` | 544 | Isi SHA-256 sama dengan [order-search.svg](../frontend/src/assets/order-search.svg) |
| `4add82e7f82ab645.png` | 270371 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `4d05af059495312d.svg` | 357 | Isi SHA-256 sama dengan [settings-d-HeritageAksenJudul.svg](../frontend/src/assets/settings-d-HeritageAksenJudul.svg) |
| `62b6c0545da109cd.png` | 70471 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `6b1b42a009d8c09d.svg` | 496 | Isi SHA-256 sama dengan [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg) |
| `7293767a5dafbb87.svg` | 2332 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `955b78ee28d0c440.svg` | 2244 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `9a8388000307c982.svg` | 369 | Isi SHA-256 sama dengan [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |
| `account/18cd1815d7ff8935.svg` | 1148 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `account/eda51a1c785fbc61.svg` | 1177 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `admin-IlustrasiEditorialAdministrasi.png` | 69586 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `auth-login-desktop.svg` | 2316 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `auth-register-desktop.svg` | 2316 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `auth-waves.svg` | 11958 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `calculator-kontur.svg` | 656 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `capacity-kontur.svg` | 657 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `daftar.png` | 1802941 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `dashboard-activity.png` | 56439 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `decision-kontur.svg` | 657 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `decision-latar.svg` | 2264 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `demo-d-DapurPawon.png` | 67354 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `e5621d222fd9231e.svg` | 355 | Isi SHA-256 sama dengan [settings-m-HeritageAksenJudul.svg](../frontend/src/assets/settings-m-HeritageAksenJudul.svg) |
| `fad003d24a449582.png` | 508393 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `header-back.svg` | 323 | Isi SHA-256 sama dengan [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |
| `home-d-Group3.svg` | 901 | Isi SHA-256 sama dengan [home-d-Group.svg](../frontend/src/assets/home-d-Group.svg) |
| `home-d-IconBack.svg` | 323 | Isi SHA-256 sama dengan [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |
| `home-d-PawonArchAktivitasUsaha.png` | 56439 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `home-d-PawonLatarOrganik.svg` | 2334 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `imgGroup4.svg` | 885 | Isi SHA-256 sama dengan [imgGroup3.svg](../frontend/src/assets/imgGroup3.svg) |
| `imgMobile01Landing.svg` | 11433 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `imgMobile01Landing1.svg` | 1181 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `imgTimKatering.png` | 508393 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `landing-desktop-contours.svg` | 1148 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `landing-desktop-waves.svg` | 11264 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-base.svg` | 11433 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-desktop-Desktop176KonfirmasiKeluar.svg` | 11264 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-desktop-Desktop176KonfirmasiKeluar1.svg` | 1150 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-desktop-Group5.svg` | 2458 | Isi SHA-256 sama dengan [logout-desktop-Group2.svg](../frontend/src/assets/logout-desktop-Group2.svg) |
| `logout-desktop-Group6.svg` | 2406 | Isi SHA-256 sama dengan [logout-desktop-Group4.svg](../frontend/src/assets/logout-desktop-Group4.svg) |
| `logout-kitchen.png` | 70177 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-mobile-Mobile176KonfirmasiKeluar.svg` | 11433 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-mobile-Mobile176KonfirmasiKeluar1.svg` | 1179 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `logout-waves.svg` | 1179 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `masuk.png` | 2195252 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `mobile-orders-latar.svg` | 2249 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `more-d-PawonLatarOrganik.svg` | 2334 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `order-editorial.png` | 55297 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `order-event.png` | 270371 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-2-contours.svg` | 1181 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-2-waves.svg` | 11433 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-3-contours.svg` | 1179 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-3-waves.svg` | 11433 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-alur.png` | 473811 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-kapasitas.png` | 442132 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panduan-pesanan.png` | 404204 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `panel-IconUser.svg` | 689 | Isi SHA-256 sama dengan [header-profile.svg](../frontend/src/assets/header-profile.svg) |
| `picker-1-DapurPawon.png` | 70378 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `pricing-kontur.svg` | 656 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `pricing-latar.svg` | 2262 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `pulihkan.png` | 69586 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `settings-d-PawonLatarOrganik.svg` | 2336 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `settings-m-IconOrders.svg` | 561 | Isi SHA-256 sama dengan [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) |
| `settings-m-IconUser.svg` | 689 | Isi SHA-256 sama dengan [header-profile.svg](../frontend/src/assets/header-profile.svg) |
| `settings-m-PawonLatarOrganik.svg` | 2244 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `setup-contours.svg` | 654 | Isi SHA-256 sama dengan [wizard-m-HeritageKonturTepi.svg](../frontend/src/assets/wizard-m-HeritageKonturTepi.svg) |
| `setup-organic.svg` | 2247 | Isi SHA-256 sama dengan [wizard-m-PawonLatarOrganik.svg](../frontend/src/assets/wizard-m-PawonLatarOrganik.svg) |
| `undangan.png` | 68936 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |
| `wizard-m-IconBack.svg` | 323 | Isi SHA-256 sama dengan [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |
| `worker-IlustrasiEditorialPekerjaanDapur.png` | 68936 | Acuan lama sudah tidak dipakai setelah sinkronisasi. |

## Aset yang ditambahkan (146)

Terdapat 54 WebP dan 92 SVG. Angka antara di tabel ukuran adalah penjumlahan inventaris awal dengan seluruh tambahan, termasuk ornamen yang diambil setelah pembersihan.

Sumber [Figma PAWON, Page 2](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18629). Foto diekspor dari gambar desain dan disimpan sebagai WebP lokal. Ikon, pola dan bingkai memakai SVG. Tidak ada tangkapan satu layar yang digunakan sebagai UI. Lisensi foto dan ilustrasi sumber belum terverifikasi untuk publikasi. Pemilik proyek perlu memeriksa hak pakai sebelum rilis.

| Berkas yang digunakan | Byte |
| --- | ---: |
| [page2/admin-bingkai-desktop.svg](../frontend/src/assets/page2/admin-bingkai-desktop.svg) | 1165 |
| [page2/admin-bingkai-mobile.svg](../frontend/src/assets/page2/admin-bingkai-mobile.svg) | 1194 |
| [page2/admin-desktop.webp](../frontend/src/assets/page2/admin-desktop.webp) | 49158 |
| [page2/admin-mobile.webp](../frontend/src/assets/page2/admin-mobile.webp) | 38776 |
| [page2/aksesibilitas-bingkai-desktop.svg](../frontend/src/assets/page2/aksesibilitas-bingkai-desktop.svg) | 2335 |
| [page2/aksesibilitas-bingkai-mobile.svg](../frontend/src/assets/page2/aksesibilitas-bingkai-mobile.svg) | 2244 |
| [page2/alur-gelombang-desktop.svg](../frontend/src/assets/page2/alur-gelombang-desktop.svg) | 11265 |
| [page2/alur-gelombang-mobile.svg](../frontend/src/assets/page2/alur-gelombang-mobile.svg) | 11434 |
| [page2/alur-kontur-desktop.svg](../frontend/src/assets/page2/alur-kontur-desktop.svg) | 1165 |
| [page2/alur-kontur-mobile.svg](../frontend/src/assets/page2/alur-kontur-mobile.svg) | 1196 |
| [page2/analisis-desktop.webp](../frontend/src/assets/page2/analisis-desktop.webp) | 34470 |
| [page2/analisis-latar-desktop.svg](../frontend/src/assets/page2/analisis-latar-desktop.svg) | 2335 |
| [page2/analisis-latar-mobile.svg](../frontend/src/assets/page2/analisis-latar-mobile.svg) | 2245 |
| [page2/analisis-mobile.webp](../frontend/src/assets/page2/analisis-mobile.webp) | 30538 |
| [page2/awal-gelombang-desktop.svg](../frontend/src/assets/page2/awal-gelombang-desktop.svg) | 11265 |
| [page2/awal-gelombang-mobile.svg](../frontend/src/assets/page2/awal-gelombang-mobile.svg) | 11434 |
| [page2/awal-kontur-desktop.svg](../frontend/src/assets/page2/awal-kontur-desktop.svg) | 1165 |
| [page2/awal-kontur-mobile.svg](../frontend/src/assets/page2/awal-kontur-mobile.svg) | 1194 |
| [page2/bantuan-latar-desktop.svg](../frontend/src/assets/page2/bantuan-latar-desktop.svg) | 2335 |
| [page2/bantuan-latar-mobile.svg](../frontend/src/assets/page2/bantuan-latar-mobile.svg) | 2243 |
| [page2/belanja-latar-desktop.svg](../frontend/src/assets/page2/belanja-latar-desktop.svg) | 2349 |
| [page2/belanja-latar-mobile.svg](../frontend/src/assets/page2/belanja-latar-mobile.svg) | 2266 |
| [page2/daftar-desktop.webp](../frontend/src/assets/page2/daftar-desktop.webp) | 282406 |
| [page2/daftar-kontur-desktop.svg](../frontend/src/assets/page2/daftar-kontur-desktop.svg) | 1165 |
| [page2/daftar-mobile.webp](../frontend/src/assets/page2/daftar-mobile.webp) | 124730 |
| [page2/dapur-bingkai-desktop.svg](../frontend/src/assets/page2/dapur-bingkai-desktop.svg) | 2332 |
| [page2/dapur-bingkai-mobile.svg](../frontend/src/assets/page2/dapur-bingkai-mobile.svg) | 2244 |
| [page2/demo-ruang.webp](../frontend/src/assets/page2/demo-ruang.webp) | 110948 |
| [page2/fitur-kontur-desktop.svg](../frontend/src/assets/page2/fitur-kontur-desktop.svg) | 636 |
| [page2/fitur-kontur-mobile.svg](../frontend/src/assets/page2/fitur-kontur-mobile.svg) | 657 |
| [page2/harga-bingkai-desktop.svg](../frontend/src/assets/page2/harga-bingkai-desktop.svg) | 2349 |
| [page2/harga-bingkai-mobile.svg](../frontend/src/assets/page2/harga-bingkai-mobile.svg) | 2264 |
| [page2/harian-ayam-desktop.webp](../frontend/src/assets/page2/harian-ayam-desktop.webp) | 75250 |
| [page2/harian-ayam-mobile.webp](../frontend/src/assets/page2/harian-ayam-mobile.webp) | 21482 |
| [page2/harian-latar-desktop.svg](../frontend/src/assets/page2/harian-latar-desktop.svg) | 2336 |
| [page2/harian-latar-mobile.svg](../frontend/src/assets/page2/harian-latar-mobile.svg) | 2246 |
| [page2/invalid-bingkai-desktop.svg](../frontend/src/assets/page2/invalid-bingkai-desktop.svg) | 1165 |
| [page2/invalid-bingkai-mobile.svg](../frontend/src/assets/page2/invalid-bingkai-mobile.svg) | 1194 |
| [page2/jadwal-bingkai-desktop.svg](../frontend/src/assets/page2/jadwal-bingkai-desktop.svg) | 2352 |
| [page2/jadwal-bingkai-mobile.svg](../frontend/src/assets/page2/jadwal-bingkai-mobile.svg) | 2262 |
| [page2/kalkulator-bingkai-desktop.svg](../frontend/src/assets/page2/kalkulator-bingkai-desktop.svg) | 2349 |
| [page2/kapasitas-bingkai-desktop.svg](../frontend/src/assets/page2/kapasitas-bingkai-desktop.svg) | 2332 |
| [page2/kapasitas-bingkai-mobile.svg](../frontend/src/assets/page2/kapasitas-bingkai-mobile.svg) | 2244 |
| [page2/kapasitas-gelombang-desktop.svg](../frontend/src/assets/page2/kapasitas-gelombang-desktop.svg) | 11265 |
| [page2/kapasitas-gelombang-mobile.svg](../frontend/src/assets/page2/kapasitas-gelombang-mobile.svg) | 11434 |
| [page2/kapasitas-kontur-desktop.svg](../frontend/src/assets/page2/kapasitas-kontur-desktop.svg) | 1163 |
| [page2/kapasitas-kontur-mobile.svg](../frontend/src/assets/page2/kapasitas-kontur-mobile.svg) | 1194 |
| [page2/kelayakan-bingkai-desktop.svg](../frontend/src/assets/page2/kelayakan-bingkai-desktop.svg) | 2336 |
| [page2/kelayakan-bingkai-mobile.svg](../frontend/src/assets/page2/kelayakan-bingkai-mobile.svg) | 2246 |
| [page2/keluar-kontur-desktop.svg](../frontend/src/assets/page2/keluar-kontur-desktop.svg) | 1163 |
| [page2/keluar-kontur-mobile.svg](../frontend/src/assets/page2/keluar-kontur-mobile.svg) | 1196 |
| [page2/kemas-desktop.webp](../frontend/src/assets/page2/kemas-desktop.webp) | 27778 |
| [page2/kemas-latar-desktop.svg](../frontend/src/assets/page2/kemas-latar-desktop.svg) | 2349 |
| [page2/kemas-latar-mobile.svg](../frontend/src/assets/page2/kemas-latar-mobile.svg) | 2266 |
| [page2/kemas-mobile.webp](../frontend/src/assets/page2/kemas-mobile.webp) | 30596 |
| [page2/kendala-bingkai-desktop.svg](../frontend/src/assets/page2/kendala-bingkai-desktop.svg) | 2337 |
| [page2/kendala-bingkai-mobile.svg](../frontend/src/assets/page2/kendala-bingkai-mobile.svg) | 2243 |
| [page2/keuangan-desktop.webp](../frontend/src/assets/page2/keuangan-desktop.webp) | 38848 |
| [page2/keuangan-latar-desktop.svg](../frontend/src/assets/page2/keuangan-latar-desktop.svg) | 2349 |
| [page2/keuangan-latar-mobile.svg](../frontend/src/assets/page2/keuangan-latar-mobile.svg) | 2265 |
| [page2/keuangan-mobile.webp](../frontend/src/assets/page2/keuangan-mobile.webp) | 36364 |
| [page2/lainnya-bingkai-desktop.svg](../frontend/src/assets/page2/lainnya-bingkai-desktop.svg) | 2334 |
| [page2/landing-desktop.webp](../frontend/src/assets/page2/landing-desktop.webp) | 168436 |
| [page2/landing-mobile.webp](../frontend/src/assets/page2/landing-mobile.webp) | 113496 |
| [page2/masuk-desktop.webp](../frontend/src/assets/page2/masuk-desktop.webp) | 149430 |
| [page2/masuk-kontur-desktop.svg](../frontend/src/assets/page2/masuk-kontur-desktop.svg) | 1165 |
| [page2/masuk-mobile.webp](../frontend/src/assets/page2/masuk-mobile.webp) | 67934 |
| [page2/menu-ayam-desktop.webp](../frontend/src/assets/page2/menu-ayam-desktop.webp) | 41268 |
| [page2/menu-ayam-mobile.webp](../frontend/src/assets/page2/menu-ayam-mobile.webp) | 62238 |
| [page2/menu-bingkai-desktop.svg](../frontend/src/assets/page2/menu-bingkai-desktop.svg) | 2332 |
| [page2/menu-bingkai-mobile.svg](../frontend/src/assets/page2/menu-bingkai-mobile.svg) | 2244 |
| [page2/menu-dapur-desktop.webp](../frontend/src/assets/page2/menu-dapur-desktop.webp) | 50884 |
| [page2/menu-dapur-mobile.webp](../frontend/src/assets/page2/menu-dapur-mobile.webp) | 24272 |
| [page2/menu-resep-desktop.webp](../frontend/src/assets/page2/menu-resep-desktop.webp) | 50272 |
| [page2/menu-resep-mobile.webp](../frontend/src/assets/page2/menu-resep-mobile.webp) | 45964 |
| [page2/notifikasi-latar-desktop.svg](../frontend/src/assets/page2/notifikasi-latar-desktop.svg) | 2349 |
| [page2/notifikasi-latar-mobile.svg](../frontend/src/assets/page2/notifikasi-latar-mobile.svg) | 2265 |
| [page2/panduan-alur-desktop.webp](../frontend/src/assets/page2/panduan-alur-desktop.webp) | 279682 |
| [page2/panduan-alur-mobile.webp](../frontend/src/assets/page2/panduan-alur-mobile.webp) | 57582 |
| [page2/panduan-desktop.webp](../frontend/src/assets/page2/panduan-desktop.webp) | 160240 |
| [page2/panduan-kapasitas-desktop.webp](../frontend/src/assets/page2/panduan-kapasitas-desktop.webp) | 110878 |
| [page2/panduan-kapasitas-mobile.webp](../frontend/src/assets/page2/panduan-kapasitas-mobile.webp) | 268958 |
| [page2/panduan-mobile.webp](../frontend/src/assets/page2/panduan-mobile.webp) | 65234 |
| [page2/panduan-pesanan-desktop.webp](../frontend/src/assets/page2/panduan-pesanan-desktop.webp) | 53044 |
| [page2/panduan-pesanan-mobile.webp](../frontend/src/assets/page2/panduan-pesanan-mobile.webp) | 60346 |
| [page2/pekerja-desktop.webp](../frontend/src/assets/page2/pekerja-desktop.webp) | 31472 |
| [page2/pekerja-mobile.webp](../frontend/src/assets/page2/pekerja-mobile.webp) | 35600 |
| [page2/pelanggan-latar-desktop.svg](../frontend/src/assets/page2/pelanggan-latar-desktop.svg) | 2334 |
| [page2/pelanggan-latar-mobile.svg](../frontend/src/assets/page2/pelanggan-latar-mobile.svg) | 2249 |
| [page2/pemilik-desktop.webp](../frontend/src/assets/page2/pemilik-desktop.webp) | 92154 |
| [page2/pemilik-latar-desktop.svg](../frontend/src/assets/page2/pemilik-latar-desktop.svg) | 2334 |
| [page2/pemilik-latar-mobile.svg](../frontend/src/assets/page2/pemilik-latar-mobile.svg) | 2247 |
| [page2/pemilik-mobile.webp](../frontend/src/assets/page2/pemilik-mobile.webp) | 34660 |
| [page2/pengaturan-bingkai-desktop.svg](../frontend/src/assets/page2/pengaturan-bingkai-desktop.svg) | 2335 |
| [page2/pengaturan-bingkai-mobile.svg](../frontend/src/assets/page2/pengaturan-bingkai-mobile.svg) | 2244 |
| [page2/pesan-bingkai-desktop.svg](../frontend/src/assets/page2/pesan-bingkai-desktop.svg) | 2352 |
| [page2/pesan-bingkai-mobile.svg](../frontend/src/assets/page2/pesan-bingkai-mobile.svg) | 2263 |
| [page2/pesanan-bingkai-desktop.svg](../frontend/src/assets/page2/pesanan-bingkai-desktop.svg) | 2334 |
| [page2/pesanan-bingkai-mobile.svg](../frontend/src/assets/page2/pesanan-bingkai-mobile.svg) | 2249 |
| [page2/pesanan-desktop.webp](../frontend/src/assets/page2/pesanan-desktop.webp) | 18602 |
| [page2/pesanan-harian-desktop.webp](../frontend/src/assets/page2/pesanan-harian-desktop.webp) | 43862 |
| [page2/pesanan-harian-mobile.webp](../frontend/src/assets/page2/pesanan-harian-mobile.webp) | 38698 |
| [page2/pesanan-khusus-desktop.webp](../frontend/src/assets/page2/pesanan-khusus-desktop.webp) | 41430 |
| [page2/pesanan-khusus-mobile.webp](../frontend/src/assets/page2/pesanan-khusus-mobile.webp) | 41146 |
| [page2/pesanan-kontur-desktop.svg](../frontend/src/assets/page2/pesanan-kontur-desktop.svg) | 1165 |
| [page2/pesanan-kontur-mobile.svg](../frontend/src/assets/page2/pesanan-kontur-mobile.svg) | 1194 |
| [page2/pesanan-mobile.webp](../frontend/src/assets/page2/pesanan-mobile.webp) | 19146 |
| [page2/pilih-ruang.webp](../frontend/src/assets/page2/pilih-ruang.webp) | 43136 |
| [page2/pilih-tipe-desktop.svg](../frontend/src/assets/page2/pilih-tipe-desktop.svg) | 2336 |
| [page2/pilih-tipe-mobile.svg](../frontend/src/assets/page2/pilih-tipe-mobile.svg) | 2246 |
| [page2/produksi-desktop.webp](../frontend/src/assets/page2/produksi-desktop.webp) | 37832 |
| [page2/produksi-latar-desktop.svg](../frontend/src/assets/page2/produksi-latar-desktop.svg) | 2332 |
| [page2/produksi-latar-mobile.svg](../frontend/src/assets/page2/produksi-latar-mobile.svg) | 2244 |
| [page2/produksi-mobile.webp](../frontend/src/assets/page2/produksi-mobile.webp) | 34384 |
| [page2/profil-bingkai-desktop.svg](../frontend/src/assets/page2/profil-bingkai-desktop.svg) | 2335 |
| [page2/profil-bingkai-mobile.svg](../frontend/src/assets/page2/profil-bingkai-mobile.svg) | 2246 |
| [page2/pulihkan-bingkai-desktop.svg](../frontend/src/assets/page2/pulihkan-bingkai-desktop.svg) | 1165 |
| [page2/pulihkan-bingkai-mobile.svg](../frontend/src/assets/page2/pulihkan-bingkai-mobile.svg) | 1196 |
| [page2/pulihkan-desktop.webp](../frontend/src/assets/page2/pulihkan-desktop.webp) | 165040 |
| [page2/pulihkan-mobile.webp](../frontend/src/assets/page2/pulihkan-mobile.webp) | 50526 |
| [page2/sandi-bingkai-desktop.svg](../frontend/src/assets/page2/sandi-bingkai-desktop.svg) | 1163 |
| [page2/sandi-bingkai-mobile.svg](../frontend/src/assets/page2/sandi-bingkai-mobile.svg) | 1196 |
| [page2/sandi-desktop.webp](../frontend/src/assets/page2/sandi-desktop.webp) | 288468 |
| [page2/sandi-mobile.webp](../frontend/src/assets/page2/sandi-mobile.webp) | 72670 |
| [page2/simulasi-bingkai-desktop.svg](../frontend/src/assets/page2/simulasi-bingkai-desktop.svg) | 2335 |
| [page2/splash-bingkai-desktop.svg](../frontend/src/assets/page2/splash-bingkai-desktop.svg) | 1154 |
| [page2/splash-bingkai-mobile.svg](../frontend/src/assets/page2/splash-bingkai-mobile.svg) | 1187 |
| [page2/splash-daun-atas-desktop.svg](../frontend/src/assets/page2/splash-daun-atas-desktop.svg) | 6348 |
| [page2/splash-daun-atas-mobile.svg](../frontend/src/assets/page2/splash-daun-atas-mobile.svg) | 6401 |
| [page2/splash-daun-bawah-desktop.svg](../frontend/src/assets/page2/splash-daun-bawah-desktop.svg) | 6410 |
| [page2/splash-daun-bawah-mobile.svg](../frontend/src/assets/page2/splash-daun-bawah-mobile.svg) | 6431 |
| [page2/splash-motif-desktop.svg](../frontend/src/assets/page2/splash-motif-desktop.svg) | 4045 |
| [page2/splash-motif-mobile.svg](../frontend/src/assets/page2/splash-motif-mobile.svg) | 4038 |
| [page2/stok-desktop.webp](../frontend/src/assets/page2/stok-desktop.webp) | 43476 |
| [page2/stok-latar-desktop.svg](../frontend/src/assets/page2/stok-latar-desktop.svg) | 2335 |
| [page2/stok-latar-mobile.svg](../frontend/src/assets/page2/stok-latar-mobile.svg) | 2245 |
| [page2/stok-mobile.webp](../frontend/src/assets/page2/stok-mobile.webp) | 59266 |
| [page2/terkirim-bingkai-desktop.svg](../frontend/src/assets/page2/terkirim-bingkai-desktop.svg) | 1163 |
| [page2/terkirim-bingkai-mobile.svg](../frontend/src/assets/page2/terkirim-bingkai-mobile.svg) | 1194 |
| [page2/tim-latar-desktop.svg](../frontend/src/assets/page2/tim-latar-desktop.svg) | 2332 |
| [page2/tim-latar-mobile.svg](../frontend/src/assets/page2/tim-latar-mobile.svg) | 2244 |
| [page2/undangan-admin-desktop.webp](../frontend/src/assets/page2/undangan-admin-desktop.webp) | 256852 |
| [page2/undangan-admin-mobile.webp](../frontend/src/assets/page2/undangan-admin-mobile.webp) | 130322 |
| [page2/undangan-bingkai-desktop.svg](../frontend/src/assets/page2/undangan-bingkai-desktop.svg) | 1165 |
| [page2/undangan-desktop.webp](../frontend/src/assets/page2/undangan-desktop.webp) | 329908 |
| [page2/undangan-mobile.webp](../frontend/src/assets/page2/undangan-mobile.webp) | 133272 |
