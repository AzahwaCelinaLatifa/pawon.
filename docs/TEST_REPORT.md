# Hasil pengujian PAWON · 13 Desember 2026

## Persiapan rilis pertama dan keamanan

**Status publik ditahan.** Hasil di bawah memakai database lokal dan identitas sintetis. Catatan akun cloud pada bagian lama mendahului migrasi 0005 dan tidak membuktikan kesiapan versi ini. Lihat [kontrol per endpoint dan ASVS](SECURITY.md) dan [prosedur operator](RELEASE.md).

| Pemeriksaan | Hasil aktual dan lingkup |
|---|---|
| Backend Node, Supertest, PGlite | 16 lulus, 0 gagal. Termasuk dua usaha, enam identitas, penolakan akses lintas usaha, pencabutan, undangan, stok, audit dan berkas. Uji RLS dijalankan lagi setelah penguatan startup dan lulus. Bucket publik atau kebijakan hilang ditolak. |
| Peluncuran pertama | SQL lolos pada skema kosong, menolak satu identitas Auth dan menolak data usaha yang sudah terisi. Tidak dieksekusi pada proyek lama atau produksi. |
| Frontend | Vitest 40 lulus di 14 berkas. ESLint lulus. |
| Edge lokal, kelompok r4191 | 32 lulus. Halaman awal, komposisi masuk dan daftar, konfirmasi keluar, 10 variasi panel profil dan notifikasi, 26 rute pemilik pada lebar 320, 390, 768, 1024, 1280, 1440 dan 1920. Tes rute memeriksa judul, galat JavaScript dan lebar dokumen. |
| Akses awal r4192 | 6 lulus pada 320, 390, 768, 1024, 1440 dan 1920. Rute privat tanpa akun menuju masuk. Parameter pratinjau tidak mengaktifkan profil contoh. Demo dibuka eksplisit lalu keluar, tanpa permintaan usaha atau Auth. |
| Akun r4193, r4194, r4195 | 9 skenario akun dan 1 CAPTCHA lulus setelah uji ulang. Satu timeout awal 75 detik pada 390 saat menuju demo. Dua tes visual yang diulang terpisah selesai dalam 16,5 dan 12,8 detik. Alur termasuk verifikasi pendaftaran tim tanpa membuat usaha, pemulihan, akses halaman setelah perubahan peran dan foto di dua sesi simulasi. |
| Penyesuaian Figma r4196 | Enam pengulangan komposisi dan akses awal pada 390 dan 1440 lulus. Perbandingan visual masuk dan demo memakai referensi Figma, termasuk ilustrasi, lebar panel dan susunan tombol. Tautan demo dan teks akun kosong mengikuti permintaan peluncuran bersih. Kesamaan piksel dan transisi seluruh 676 frame belum diverifikasi. |
| Menu, pesanan, pengaturan, produksi dan tugas r4197–r4198 | 16 dari 18 lulus pada lintasan pertama. Dua pencari teks ambigu karena notifikasi dan konten memuat label sama. Setelah diarahkan ke konten tugas dan judul pesanan, keduanya lulus. Uji pekerja juga memastikan perubahan latihan hilang setelah keluar dan membuka demo lagi. |
| Isolasi demo dengan cloud sintetis r4190 | 2 lulus. Satu kasus baru memastikan referensi foto nonlokal pada demo tidak memicu akses akun atau berkas dan profil demo menawarkan ganti peran. Uji ulang tampilan foto bisnis pada sesi kedua juga lulus. |
| Build dan konfigurasi | Build pengujian sintetis lulus. Build rilis ditolak sesuai harapan ketika rewrite /api belum ada. Pencocokan proxy, CSP dan CAPTCHA diuji dengan konfigurasi sintetis. Ada peringatan ukuran bundel utama di atas 500 kB dan anotasi Zod. Jangan menerbitkan dist uji. |
| Pola rahasia dan lockfile | Lulus lokal. Pendeteksi semula melintasi baris kosong pada contoh konfigurasi. Perbaikan diuji pada LF dan CRLF serta nilai fiktif. Hasil hanya mencakup pola yang diperiksa. Audit dependensi CI dan riwayat repositori belum diverifikasi. |

Total 67 kasus Edge unik lulus setelah perbaikan dan pengulangan terarah. Hasil merupakan gabungan beberapa proses uji. Pengulangan tidak dijumlahkan sebagai kasus baru. Untuk menjalankan kembali gunakan salinan lokal bersih, Node 24, dependensi terpasang dan Edge. Jalankan npm test dari akar, lalu npm run lint --prefix frontend. Playwright mengisolasi API pengembang. Untuk kelompok demo gunakan npm run test:e2e --prefix frontend tanpa flag fixture. Untuk akun gunakan PAWON_AUTH_FIXTURE=1 dan PAWON_CLOUD_FIXTURE=1 dengan --grep-invert 'CAPTCHA sintetis'. Untuk CAPTCHA gunakan PAWON_AUTH_FIXTURE=1 dan PAWON_CAPTCHA_FIXTURE=1 dengan --grep 'CAPTCHA sintetis'. Rincian ada pada [workflow](../.github/workflows/security.yml).

## Arsip pengujian versi sebelumnya

## Foto menu dan pembaruan dua sesi

### Akun terverifikasi di Supabase · 13 Desember 2026

Kedua tab masuk ke akun yang sama di laptop. Dapur Uji PAWON menggunakan Mode Tim, kapasitas 80 porsi dan persediaan awal Beras 20.000 g. Sesi pertama menyimpan Paket Nasi Uji seharga Rp15.000 dengan takaran 100 g per porsi. Foto order-meal.png dari aset proyek tampil dalam format WebP 712 × 712 dari URL bertanda tangan pada bucket pawon-menu. Foto terlihat di tab pertama sekitar 6,9 detik setelah klik dan di tab kedua sekitar 7,5 detik setelah klik tanpa memuat ulang. Setelah tab kedua dimuat ulang, foto, harga dan takaran tetap sesuai. Data uji dipertahankan atas izin pemilik.

Pengamatan di browser membuktikan pembaruan otomatis di dua sesi. Aplikasi juga memiliki penyegaran berkala. Penyebab pembaruan di server langsung tidak diisolasi. Uji terpisah di bawah memeriksa penanganan sinyal secara khusus.

### Simulasi dengan gangguan koneksi

Uji Edge dengan dua konteks browser terpisah lulus. Sesi desktop mengunggah PNG yang diubah menjadi WebP. Uji memutus respons API setelah transaksi disimpan, lalu mencoba lagi dari formulir yang sama. Hasilnya satu berkas, satu menu, satu kenaikan revisi. Sesi kedua (390 × 844) memuat data kembali dalam batas lima detik setelah menerima sinyal dan menampilkan foto melalui URL bertanda tangan.

Uji memakai SDK Supabase, API Express dan PostgreSQL sementara (PGlite). Auth, Storage dan pengiriman WebSocket disimulasikan. Sinyal memakai revisi dari tabel WorkspaceSignal. Uji ini belum membuktikan akses bucket privat atau pengiriman Realtime untuk akun asli. Perlindungan coba ulang berlaku selama formulir tetap terbuka dengan berkas dan isi yang sama.

Jalankan dari akar proyek di PowerShell.

```powershell
$env:PAWON_AUTH_FIXTURE='1'
$env:PAWON_CLOUD_FIXTURE='1'
$env:PAWON_TEST_PORT='4197'
npm run test:e2e --prefix frontend -- --workers=1 --grep "foto menu"
```

## Menu dan resep · 13 Desember 2026

Dua belas frame acuan Figma mencakup enam layar di mobile dan desktop. [Galeri menu dan resep](visual/index.html#menu-daftar) memuat hasil Edge 390 × 844 dan 1440 × 960 dengan tautan langsung ke setiap frame. Tes pada lebar 320, 390, 768, 1024 dan 1440 px memeriksa luapan horizontal, pencarian, pilihan menu satuan atau paket, tambah dan hapus komponen, perpindahan ke resep, rincian takaran, riwayat dan penyimpanan versi baru. Pengujian API memakai database sementara dan memastikan variasi, komponen, cara membuat serta alat dan waktu terbaca setelah muat ulang.

Pada 390 px posisi judul daftar berada di (20, 74), pencarian (37, 186), ilustrasi (37, 246) dan produk pertama (37, 404). Pada 1440 px posisi yang sama berada di (284, 78), (307, 181), (307, 241) dan (307, 441). Kotak unggah berada di (20, 280) dan (881, 330). Perpindahan halaman memakai 200 ms ease-out ketika pengguna mengizinkan animasi.

Isi demo memiliki satu menu, sehingga posisi bagian setelah daftar dapat berbeda dari Figma. Takaran, ukuran batch, buffer dan pengaturan produksi tetap dapat diedit. Resep tanpa instruksi menampilkan keadaan kosong. Hasil ini tidak menjamin seluruh frame atau variasi peran sudah sama piksel demi piksel.

## Pemeriksaan umum

- ESLint lulus.
- Vitest lulus 38 tes pada 13 berkas. Cakupan tambahan mencakup pembayaran pembelian sekali, stok fisik dan alokasi, hasil masak aktual, produksi tambahan, pengiriman per tujuan dan penanganan masalah.
- Playwright lulus 26 skenario demo, termasuk koreksi stok serta alur hasil masak kurang → produksi tambahan → pengemasan → pengiriman bermasalah → penyelesaian → serah terima. Landing dan 24 rute pemilik diperiksa pada 320, 390, 768, 1024, 1280, 1440 dan 1920 px.
- Tiga skenario akun lulus di Edge dengan SDK Supabase dan layanan identitas simulasi. Pendaftaran, PKCE, masuk, keluar, pemulihan sandi dan penyimpanan profil diuji. Satu skenario memakai API Express dan PostgreSQL sementara untuk membuat usaha, menyimpan pengaturan, memuat ulang halaman, mengubah profil dan keluar.
- Tujuh pemeriksaan responsif rute pemilik lulus pada lebar 320, 390, 768, 1024, 1280, 1440 dan 1920 px. Pemeriksaan mencakup judul halaman, lebar konten, dan error JavaScript. Hasil tes demo sebelumnya dan pemeriksaan ukuran bukan bukti kesetaraan piksel.
- Build produksi lulus dengan peringatan anotasi Zod dan ukuran berkas JavaScript utama 777,36 kB sebelum gzip.
- Konfigurasi Supabase Auth dapat dibaca. Pengujian database cloud tercatat di bawah. Supabase mengonfirmasi email akun uji pengganti. Masuk melalui aplikasi di laptop berhasil membuka pemilih ruang usaha. Lihat [kriteria penerimaan](ACCEPTANCE_TESTS.md).

## Akun dan undangan

- Empat pengujian Edge lulus dengan layanan identitas simulasi. Pendaftaran PKCE diuji dengan tautan yang dibuka di tab lain, lalu keluar dan masuk kembali. Pemulihan menolak isian yang tidak sama sebelum memanggil layanan dan kembali ke formulir masuk sesudah sandi disimpan.
- Enam belas gambar pada lebar 390 dan 1440 px merekam layar masuk, daftar, pemulihan, email pemulihan, penggantian sandi, undangan pekerja, undangan admin dan undangan tidak berlaku. Tes memeriksa gambar dapat dimuat dan halaman tidak melebar keluar viewport. Perbandingan visual tidak otomatis membuktikan kesamaan setiap piksel.
- Rute contoh undangan memakai nama dan peran Figma. Pada akses langsung tanpa kode, aplikasi memberikan petunjuk untuk undangan asli. Tombol Buka tautan pemulihan menampilkan petunjuk membuka email. Formulir sandi baru memerlukan verifikasi melalui tautan dari Supabase atau sesi pengguna aktif.

## Server

Sembilan pengujian Node.js lulus menggunakan Supertest dan PGlite.

1. Isolasi data usaha, undangan sesuai email dan penonaktifan anggota.
2. Dua operasi yang bersamaan pada revisi sama menghasilkan satu penyimpanan dan satu konflik.
3. Konfirmasi pesanan, pembatalan transaksi yang gagal secara atomik, pembayaran idempoten, pengembalian dana, laporan, hasil masak, pengemasan dan serah terima.
4. Pembatalan undangan, preferensi per anggota, perubahan izin admin, sinyal revisi, perpindahan ke mode Mandiri dan perubahan profil.
5. Migrasi sinyal dapat dijalankan dua kali pada skema Auth dan Storage simulasi. Migrasi operasional ikut diuji dengan hak awal untuk anon dan authenticated, termasuk pembatasan fungsi database, tiga kebijakan dan bucket privat.
6. Konversi data lama menjaga revisi, resep berversi dan pengaturan anggota. Arsip sebelum konversi dapat dipulihkan dan database baru dapat dibuka kembali.
7. Referensi lintas usaha, stok negatif serta perubahan jurnal pembayaran dan peristiwa pesanan ditolak.
8. Jadwal aktif di WIB menolak petugas atau alat yang sama pada rentang bertumpuk dan mengizinkan pergantian tepat di batas waktu.
9. Kegagalan konversi karena pelanggan tidak ditemukan membatalkan migrasi tanpa mengubah data lama.

Uji pesanan mencakup penyimpanan simulasi, skenario, keputusan, riwayat pesanan, tagihan, penggunaan stok dan penyelesaian pengiriman. Server lokal telah memeriksa 34 tabel dengan RLS aktif. Setelah migrasi, GET /api/health melalui Vite mengembalikan status ok dan skema 202612120003_operational.

Setelah perubahan skema, satu skenario Edge terarah dengan akun simulasi dan database sementara lulus. Tes memeriksa nama menu pertama dan kapasitas, memastikan pesanan belum ada di tabel CustomerOrder, memuat ulang beranda, menyimpan perubahan profil, lalu keluar. Pemeriksaan identitas kini mengikuti posisi nama pemilik di bawah judul beranda. Skenario visual lain di atas berasal dari pengujian sebelumnya.

API lokal mengembalikan status ok baik langsung maupun lewat proxy Vite. Permintaan daftar usaha tanpa sesi ditolak. Uji lokal dan uji cloud dilakukan terpisah.

## Supabase PAWON

- Empat migrasi Prisma selesai. Skema public sebelumnya kosong. Terverifikasi 34 tabel aplikasi dengan RLS, 77 kunci asing, 6 trigger aplikasi, serta satu tabel internal _prisma_migrations dengan RLS.
- Bucket pawon-menu privat menerima WebP hingga 1.000.000 byte. Publikasi supabase_realtime memuat WorkspaceSignal. Pemeriksaan menemukan tiga kebijakan terkait Storage dan Realtime.
- Uji API Express dengan identitas simulasi dan koneksi PostgreSQL Supabase berhasil membuat usaha (201), menyimpan pelanggan (200) dan membaca ulang (200). Revisi sinyal berubah menjadi 1. Transaksi dibatalkan dan tidak ada usaha atau pelanggan uji tertinggal.
- Setelah server dimulai ulang, GET /api/health lewat port 5173 mengembalikan status ok dan database supabase. Salinan database lokal sebelum peralihan memuat nol usaha dan nol pesanan. Data demo browser tetap terpisah.
- Dua alamat pengalihan lokal untuk pendaftaran dan pemulihan terdaftar di Supabase. Tautan email dibuka di HP dan alamat lokal sesudah konfirmasi tidak terjangkau dari HP. Status email di Supabase sudah terkonfirmasi. Halaman verifikasi dan API di laptop merespons HTTP 200. Untuk akses dari HP diperlukan alamat aplikasi yang terjangkau dari perangkat tersebut.

## Visual

[Galeri 78 tangkapan layar](visual/index.html) mencakup 29 layar dan variasi per ukuran serta 20 overlay. Pemeriksaan posisi label menggunakan rentang teks browser dan posisi layer Figma. Teks input, angka yang berubah, perataan di dalam kotak teks dan data contoh dapat menyebabkan hasil berbeda. Pada pemilih ruang dan pratinjau peran, label yang diukur cocok dengan toleransi 4 px di kedua ukuran. Pengaturan desktop juga memenuhi toleransi tersebut. Setelah koreksi navigasi bawah, pengujian pada lebar 320, 390 dan 768 px dengan tinggi 844 px memeriksa posisi bagian atas label aktif di y=805 px dan diameter lingkaran 50 px di y=746 px. Tes yang sama memeriksa navigasi desktop pada 1440 px. Onboarding memuat isian kapasitas tambahan untuk operasi dapur. Data contoh beranda mengikuti waktu Jakarta dan isi database. Pemeriksaan seluruh state halaman, aset, dan durasi transisi Figma belum tuntas.

## Overlay

Sepuluh skenario Playwright lulus di Microsoft Edge. Setiap skenario membuka Profil dan Notifikasi untuk satu kombinasi peran dan ukuran layar. Dua puluh panel sesuai ukuran frame Figma. Uji memeriksa penutupan melalui tombol, tombol Escape dan pemulihan fokus profil. Status kosong diperiksa pada admin dasar, pekerja, dan Mandiri. Dua notifikasi terisi diperiksa pada pemilik dan admin lengkap dengan data uji. Perbandingan ukuran tidak mengukur setiap piksel atau durasi transisi.
