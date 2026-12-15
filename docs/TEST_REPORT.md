# Hasil pengujian PAWON

Lihat [hasil revisi produk 15 Desember 2026](testing.md) dan [migrasi ketujuh](database.md). Bukti staging di bawah berasal dari versi sebelumnya. Alur yang berubah perlu diuji kembali dengan aplikasi staging versi baru sebelum rilis.

## Arsip 14 Desember 2026

## Transaksi dan sinkronisasi di Supabase staging

**Alur inti yang diuji LULUS di staging. Uji laptop dan HP fisik BELUM DIUJI. Produksi masih ditahan.** Bagian ini memperbarui status tes pengguna, transaksi dan media pada laporan koneksi sebelumnya.

Pengujian pascamigrasi memakai Vite dan Express sementara di loopback laptop, dengan Supabase Auth, PostgreSQL, Storage privat dan Realtime yang benar-benar berada di proyek staging. Basis Git `3df90fb` termasuk perubahan lokal. API melaporkan `202612140001_member_text_size`. Tidak ada perubahan kode aplikasi atau skema pada tahap ini.

### Lingkungan dan batas pengujian

- Dua akun uji Auth baru dengan alamat sintetis dibuat atas persetujuan pemilik. Email ditandai terkonfirmasi saat penyediaan akun. Tidak ada pengiriman email atau perpindahan uang. Pemilik dan Admin masuk lewat formulir PAWON. Keduanya awalnya tidak memiliki keanggotaan. Pemilik membuat usaha dan Admin bergabung lewat undangan API.
- Pemilik menggunakan Edge 159 pada 1440 × 900. Admin menggunakan Chrome 158 dengan emulasi sentuh 390 × 844. Kedua proses browser berjalan di satu laptop. Pengujian belum mencakup perangkat fisik kedua, perpindahan jaringan atau dua jaringan berbeda.
- Dua akun, ruang `Dapur QA 4194700791`, transaksi dan dua berkas uji tetap ada di staging. Izin finance Admin sudah dicabut. Sandi acak untuk kedua akun uji diganti saat pengukuran ulang. Sesi uji diakhiri dan sandi tidak disimpan di laporan. Jangan jadikan proyek uji ini sebagai database produksi kosong.
- [Catatan transaksi dan media](qa/2026-12-14-staging/4194700791.json) dan [pengukuran ulang Realtime](qa/2026-12-14-staging/04928a04a2.json) menyimpan hasil yang disaring. Tidak ada sandi, token, URL bertanda tangan atau isi lampiran pembayaran di bukti.

### Transaksi

Pengujian memadukan formulir UI dan permintaan terautentikasi ke Express. Pemilik membuat menu melalui UI. Admin memasukkan DP melalui UI. Pembuatan usaha, pelanggan, bahan, pesanan, simulasi, penawaran, konfirmasi, transaksi lanjutan, produksi dan serah terima menggunakan API aplikasi. Kolom kas di bawah adalah arus kas bersih dari transaksi tanggal uji, tanpa saldo awal.

| Tahap | Tagihan | Kas bersih | Piutang |
|---|---:|---:|---:|
| DP yang diterima saat draf | Rp0 | Rp100.000 | Rp0 |
| Konfirmasi 10 porsi × Rp25.000 | Rp250.000 | Rp100.000 | Rp150.000 |
| Cicilan | Rp250.000 | Rp150.000 | Rp100.000 |
| Pelunasan pertama | Rp250.000 | Rp250.000 | Rp0 |
| Refund sebagian | Rp250.000 | Rp235.000 | Rp15.000 |
| Pelunasan kembali | Rp250.000 | Rp250.000 | Rp0 |

Hasil `GET /api/businesses/:id/reports` sesuai pada keenam tahap. Setelah muat ulang, kedua browser menunjukkan [tagihan lunas](qa/2026-12-14-staging/invoice.png). Cek baca PostgreSQL khusus ruang ini menunjukkan satu konfirmasi, satu tagihan, lima entri uang, satu reservasi bahan terpakai, satu tugas selesai, satu serah terima dan dua catatan media aktif. Konfirmasi, cicilan, pelunasan, refund dan hasil produksi dikirim ulang memakai requestId yang sama. Tidak ada penggandaan efek pada skenario ini. Stok awal 10.000 g berkurang menjadi 9.000 g untuk 10 porsi, masing-masing 100 g.

### Media dan hak akses

| Pemeriksaan | Hasil aktual |
|---|---|
| Foto menu | LULUS. Unggah lewat formulir Pemilik menghasilkan HTTP 201. [Menu pada layar Admin](qa/2026-12-14-staging/admin-menu.png) muncul tanpa muat ulang. Kedua browser memuat gambar selebar 712 piksel asli. Dua akses terotorisasi menghasilkan WebP dengan hash sama. Durasi URL yang dilaporkan 300 detik. Kedaluwarsa aktual URL foto menu belum diuji. |
| Lampiran pembayaran sintetis | LULUS. Admin dengan finance mengunggah melalui API dan Pemilik dapat membaca. URL untuk 60 detik ditolak dengan HTTP 400 setelah 68 detik. URL baru yang diterbitkan untuk Pemilik menghasilkan berkas dengan hash sama. |
| Izin | LULUS untuk dua peran ini. Laporan Admin sebelum izin memberi 403. Setelah izin dicabut, permintaan laporan dan lampiran berikutnya memberi 403. Daftar pembayaran Admin kembali kosong. |

### Sinkronisasi dua arah

Foto dan DP tampil di browser lawan tanpa muat ulang. Dua klien SDK masing-masing menerima 14 sinyal dalam rangkaian pertama. Pengukuran langsung event browser untuk foto dan DP gagal karena alat uji hanya membaca format objek, sedangkan SDK menggunakan format array. Karena itu kedua kasus tersebut tidak memiliki bukti waktu WebSocket khusus per aksi. Pengukuran ulang menggunakan dua perubahan stok yang dapat dipulihkan. Alat uji membaca kedua format, mencocokkan revisi sinyal dengan respons API browser penerima, lalu memeriksa angka di halaman tanpa refresh manual.

| Pengirim → penerima | Revisi | Stok terlihat | Event WebSocket | Respons GET | Tampilan berubah |
|---|---:|---:|---:|---:|---:|
| Pemilik → Admin | 20 | 8.900 g | 5,42 dtk | 11,07 dtk | 11,38 dtk |
| Admin → Pemilik | 21 | 9.000 g | 2,81 dtk | 5,46 dtk | 5,64 dtk |

Keduanya memperbarui layar sebelum interval polling 30 detik. Dua pengamatan ini belum cukup untuk menyimpulkan performa normal. Kedua sesi berakhir pada revisi 21, stok 9.000 g dan lima entri uang. Uji perangkat fisik menunggu alamat HTTPS staging yang dapat dibuka dari HP. Ulangi perubahan dua arah, periksa revisi dan nilai akhir, lalu ulangi setelah HP terputus dari jaringan dan tersambung kembali.

## Koneksi Supabase staging

Pembaruan setelah pemilik mengizinkan dua migrasi pada proyek uji. Hasil bagian ini menggantikan status koneksi yang masih tertunda dalam catatan lokal sebelumnya. Tidak ada deploy web atau migrasi produksi.

| Pemeriksaan | Hasil aktual |
|---|---|
| Tujuan dan konfigurasi | LULUS. Origin Auth dan publishable key frontend serta backend cocok. Pooler PostgreSQL merujuk proyek yang sama. Git mengabaikan kedua berkas lingkungan dan kunci server tidak ditemukan di konfigurasi frontend. |
| Pemeriksaan sebelum migrasi | LULUS. Empat checksum sesuai. Nilai preferensi dan format referensi foto lama kompatibel. Tidak ada isi foto yang dibaca. |
| Migrasi Prisma pada staging | LULUS. `202612130005_security` dan `202612140001_member_text_size` diterapkan. Enam migrasi selesai, tidak ada yang tertunda. |
| Auth dan Realtime | LULUS untuk konektivitas. GET /auth/v1/settings dengan publishable key memberi 200 dan WebSocket tersambung. Publikasi WorkspaceSignal tersedia. |
| Storage | LULUS untuk metadata layanan. SDK dengan konfigurasi server berhasil membaca pengaturan pawon-menu dan pawon-proofs. Keduanya privat dan menerima WebP dengan batas 1.000.000 byte. |
| Jalur aplikasi | LULUS. Vite dan Express dijalankan pada port loopback sementara. Target proxy diarahkan ke port API uji. Prisma memakai transaksi baca saja pada Supabase. GET /masuk memberi 200, GET /api/health memberi 200 dengan database supabase dan schema 202612140001_member_text_size. GET /api/businesses tanpa login memberi 401. |
| Stabilitas koneksi | Koneksi awal CLI sempat gagal dan satu transaksi pengujian memberi P2028. Setelah penyesuaian batas waktu untuk pooler, jalur aplikasi dan `npm.cmd run db:check` dari root LULUS. 34 tabel dengan RLS aktif dan dua bucket privat terverifikasi. Uji beban jangka panjang belum dilakukan. |
| Regresi lokal setelah perubahan | LULUS. 19/19 backend dalam 48,83 detik, tanpa kegagalan atau tes yang dilewati. Pemeriksaan statis lokal juga lulus. |

**BELUM DIUJI pada layanan nyata dalam tahap ini** meliputi login pengguna, verifikasi email di HP, transaksi pengguna, unggah dan pengambilan gambar melalui akun, kedaluwarsa URL, penerimaan event Realtime terisolasi di dua perangkat serta domain Vercel. Tidak ada akun atau transaksi bisnis baru yang dibuat untuk uji koneksi. Hasil ini tidak memberi persetujuan rilis publik.

## Hasil setelah perbaikan lokal

**BACKEND SIAP UNTUK STAGING. Produksi ditahan.** Kandidat lokal berbasis `3df90fb`, termasuk berkas baru dan modifikasi yang belum di-commit. Rincian versi, matriks layanan, kasus yang belum bisa diuji dan penanggung jawab tercantum di [handoff backend](backend-handoff.md).

| Langkah pada Windows | Status dan bukti | Waktu |
|---|---|---|
| Baseline sebelum perbaikan | LULUS. Prisma generate, tes backend 16/16, tes root 16 backend dan 45 frontend | 10,06 dtk, 33,06 dtk dan 39,22 dtk |
| `npm.cmd run generate --prefix backend` dan Prisma validate | LULUS. Prisma Client 6.19.3, skema valid setelah pembaruan dependensi | 4,94 dan 5,49 dtk |
| `npm.cmd ci --prefix backend --dry-run --ignore-scripts --no-audit --no-fund --offline` | LULUS. Konsistensi lockfile lokal, instalasi bersih runner GitHub BELUM DIUJI | npm melaporkan 7 dtk |
| `npm.cmd audit --prefix backend --audit-level=high` dan padanannya di frontend | LULUS. Kedua perintah melaporkan 0 saat diperiksa. Override percobaan deepmerge-ts 7.1.6 gagal. Kandidat final memakai 8.0.2 dan effect 3.22.6 | 5,88 dtk backend akhir. Waktu terpisah frontend tidak dicatat |
| `npm.cmd test --prefix backend` | LULUS 18/18 setelah perubahan. Tes tambahan izin DP dijalankan dalam suite root terakhir | 86,45 dtk |
| `npm.cmd test` terakhir | LULUS 19/19 backend, 45/45 Vitest dari 15 berkas, 0 gagal dan 0 dilewati | 80,51 dtk total, Node test 51,14 dtk dan Vitest 5,54 dtk |
| `node backend/checks/local-postgres.mjs` | LULUS PostgreSQL 17.12. Enam migrasi dari kosong, 34 tabel ber-RLS, versi terbaru, dua koneksi, pemeriksaan proyek kosong. Auth, bucket dan publikasi memakai pengganti lokal | 75,89 dtk |
| `npm.cmd run lint --prefix frontend` | LULUS | 31,77 dtk |
| `npm.cmd run build` | LULUS. Aplikasi frontend dibangun secara lokal | 93,88 dtk |
| `node scripts/release-check.mjs` | LULUS. Pola dan integritas yang diperiksa skrip pada sumber dan build lokal. Riwayat Git dan dashboard tidak tercakup | 4,96 dtk sebelum pembaruan laporan |
| `node scripts/prepare-hosting.mjs` lalu `--write` dan `npm.cmd run build:release --prefix frontend` dalam salinan terpisah | LULUS dengan origin sintetis. Peringatan anotasi Zod dan bundel JS 805,62 kB sebelum gzip. Host staging sebenarnya MENUNGGU KONFIGURASI | Pemeriksaan tanpa penulisan 0,25 dtk, build 40,79 dtk |
| [GitHub Actions](../.github/workflows/security.yml) | BELUM DIUJI di GitHub. Checkout dan setup-node disesuaikan ke v6. Tidak ada push atau pemicu run. Hasil lokal tidak mengubah status run lama | — |

### Playwright di Edge

Sebanyak **42 skenario unik** selesai lulus setelah pengulangan terarah. Empat skenario sempat gagal. Jangan menganggap seluruh suite telah lulus sekaligus. Percobaan awal di sandbox gagal membuka Edge sebelum pengujian UI dan dihentikan. Hasil di bawah menggunakan profil Edge sementara, Vite lokal serta satu worker.

| Kelompok | Percobaan pertama yang bisa membuka browser | Pengulangan |
|---|---|---|
| `first-launch.spec.js responsive.spec.js workspace.spec.js production.spec.js` | 30 lulus, 3 gagal dari 33 dalam 510,73 dtk. Eksekusi halaman 1440 px terputus saat navigasi, 1920 px melampaui waktu dan kontrol radio Kecil diperiksa sebelum status berubah | LULUS 3/3 dalam 138,33 dtk. Tes Kecil sekarang menunggu status checked dan memeriksa ulang sesudah reload. Waktu muat dua resolusi perlu dipantau di CI |
| `account.fixture.spec.js` dengan PAWON_AUTH_FIXTURE dan PAWON_CLOUD_FIXTURE bernilai 1, filter akun dari workflow | 7 lulus, 1 gagal dari 8 dalam 208,35 dtk. Skenario demo melewati batas waktu 30 detik | LULUS 1/1 dalam 55,48 dtk termasuk startup dan penutupan. Waktu kasus 13,2 dtk, tanpa memperlonggar batas |
| Fixture akun dengan PAWON_CAPTCHA_FIXTURE bernilai 1 dan filter CAPTCHA sintetis | LULUS 1/1 dalam 75,25 dtk termasuk startup dan penutupan | Tidak diulang |

Jalankan `npm.cmd run test:e2e --prefix frontend -- first-launch.spec.js responsive.spec.js workspace.spec.js production.spec.js --workers=1` dari root. Untuk dua kelompok fixture gunakan variabel dan filter persis seperti workflow, masing-masing pada proses terpisah. Ini pengujian alur dan responsivitas terpilih. Kesamaan seluruh frame Figma belum diperiksa.

### Bukti transaksi dan pemisahan lingkungan

- PostgreSQL dijalankan dengan [skrip lokal](../backend/checks/local-postgres.mjs) dan PAWON_PG_BIN menuju folder bin instalasi uji. Percobaan pertama tertahan pada pipe pg_ctl di Windows. Sesudah perbaikan, proses berakhir dengan kode 0 dan klaster uji dihentikan. Prisma menerapkan keenam migrasi pada klaster baru. Pemeriksaan cloud dan first-launch memakai tabel Auth dan Storage serta publikasi sintetis. Tidak ada koneksi ke Supabase tujuan.
- Dua sesi PostgreSQL dengan PID berbeda menjalankan dua konfirmasi 40 porsi, slot terpisah di hari yang sama, batas 60, stok awal 10.000 g dan kebutuhan 100 g/porsi. Hasil 200 dan 409. Pengulangan pemenang dengan requestId sama memberi 200 tanpa perubahan tambahan. Permintaan yang kalah setelah baca ulang mendapat 422. Sisa 20 porsi, stok 6.000 g, satu reservasi stok, satu reservasi kapasitas, satu tugas, satu invoice dan satu audit konfirmasi.
- [Tes DP](../backend/test/api.test.js) mencatat Rp100.000 pada draf dua kali memakai requestId yang sama. Kas menjadi Rp100.000, invoice masih kosong dan piutang nol. Saat pesanan 10 × Rp25.000 dikonfirmasi, piutang Rp150.000. Cicilan Rp50.000 dan pelunasan Rp100.000 menutup tagihan. Refund Rp15.000 menyisakan kas bersih Rp235.000 dan piutang Rp15.000. Browser juga memeriksa DP sebelum konfirmasi, reload dan refund.
- [Tes peran](../backend/test/security.test.js) memeriksa dua usaha dan enam identitas, perubahan hak Admin, undangan sekali pakai, media sintetis, serta DP saat penawaran. Refund penuh diikuti pembatalan draf menyisakan kas dan piutang nol. [Tes tabel lokal](../backend/test/rls.test.js) memeriksa pemisahan sinyal, bucket, pemeriksaan Realtime dan penolakan proyek berisi data pada first-launch.
- BELUM DIUJI di layanan terkelola mencakup verifikasi lewat HP, reset email, CAPTCHA nyata, file privat dan kedaluwarsa URL, Realtime lintas perangkat, proxy HTTPS, CSP, alarm, pemulihan database beserta file dan penerapan CI dari commit kandidat. Persetujuan rilis publik menunggu bukti ini.

## Arsip sebelum perbaikan

Seluruh hasil berikut berasal dari tahap sebelumnya. Gunakan hasil terbaru di atas untuk mengambil keputusan.



## Audit backend dan integrasi · 14 Desember 2026

Keputusan audit sebelumnya adalah **BACKEND TERTUNDA**. Rincian layanan, status kontrol, temuan dan langkah verifikasi ada di [handoff backend](backend-handoff.md). Hasil ini mencakup worktree lokal yang kotor pada Git `3df90fb1f711733782fe8d136c8b3731e5b46a02`; bukan hanya commit tersebut.

| Pemeriksaan saat audit | Hasil |
|---|---|
| Prisma generate | Lulus, Prisma Client 6.19.3. Tidak terhubung ke database. |
| Backend tests | 16 lulus, 0 gagal, 0 dilewati menggunakan PGlite/Supertest. |
| `npm test` dari root | Backend 16/16 dan Vitest frontend 45/45 lulus. |
| ESLint frontend dan build | Lulus. Build memberi peringatan chunk JavaScript terbesar 802,56 kB dan anotasi dependency Zod. |
| Playwright | 22/22 lulus setelah assertion tes akses awal diperbarui agar mencari judul UI aktual “Terima undangan”: 6 akses awal, 7 responsif, 8 akun/cloud fixture, 1 CAPTCHA fixture. Layanan Auth, Storage, Realtime dan CAPTCHA di suite fixture adalah simulasi. |
| `scripts/release-check.mjs` | Lulus pada pola lokal yang diperiksa. |
| Audit dependency | Frontend 0 high; backend gagal dengan 4 high. Workflow CI yang menjalankan audit backend belum hijau. |
| PostgreSQL/Supabase staging, migrasi, Auth/email, Storage/Realtime nyata, backup/restore | Belum diuji; tidak ada target staging terotorisasi dan `.env` lama tidak digunakan untuk memilih koneksi. |

Audit tidak menjalankan migrasi, deploy, atau perubahan implementasi/schema. Satu assertion Playwright yang usang diselaraskan dengan judul yang sekarang dipakai aplikasi; tidak ada perubahan UI/aturan bisnis pada tindak lanjut itu. **Arsip pengujian di bawah tetap dipertahankan sebagai riwayat dan bukan bukti baru untuk versi audit ini.**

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
