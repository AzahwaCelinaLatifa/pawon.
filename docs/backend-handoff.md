# Serah terima backend PAWON

## Pembaruan 14 Desember 2026 — Pengujian akun setelah migrasi

**Transaksi, unggah media privat dan sinkronisasi dua sesi telah lulus pada skenario staging yang diuji. Produksi masih ditahan.** Lihat [angka transaksi, bukti gambar dan waktu sinkronisasi](TEST_REPORT.md#transaksi-dan-sinkronisasi-di-supabase-staging). Status di bagian ini memperbarui catatan tahap sebelumnya.

Pemilik dan Admin memakai akun Auth nyata dengan data sintetis. Kedua browser mencapai revisi 21 dan stok akhir 9.000 g. Pengujian tidak menemukan transaksi ganda pada pengiriman ulang. Perubahan tampilan membutuhkan 5,64 dan 11,38 detik dalam dua pengamatan. Periksa latensi lagi pada jalur hosting sesungguhnya.

Belum ada URL HTTPS staging untuk HP. Verifikasi dua perangkat fisik, alur email dan CAPTCHA nyata, peran Pekerja dan pemisahan dua usaha pada cloud, CI dari commit rilis, backup dan pemulihan layanan tetap diperlukan sebelum persetujuan produksi. Tidak ada deploy atau perubahan produksi dalam pengujian ini.

## Pembaruan 14 Desember 2026 — Supabase staging terhubung

**Koneksi staging LULUS. Produksi tetap ditahan.** Pemilik proyek menyetujui migrasi di lingkungan uji. Empat checksum yang sudah ada sesuai dengan repo. Referensi foto lama diperiksa sebelum dua migrasi yang tertunda diterapkan. Tidak ada perubahan pada proyek produksi.

Frontend dan backend menggunakan proyek Supabase yang sama. Backend kini memiliki pengaturan Auth eksplisit dan menerima akses server ke kedua bucket privat. Konfigurasi lokal diabaikan Git. Saat koneksi awal Prisma sempat gagal dan pengujian berikutnya mengalami P2028, batas tunggu koneksi pooler disesuaikan tanpa pengulangan otomatis transaksi bisnis. Uji ulang Vite → Express → Prisma → Supabase dan `npm run db:check` lulus. Lihat [rincian uji staging](TEST_REPORT.md#koneksi-supabase-staging).

Untuk menggunakan konfigurasi ini di laptop, jalankan `npm run dev` dari root. `npm run dev:local` secara khusus memilih PGlite. Proyek staging sudah berisi file uji dan harus tetap terpisah dari proyek produksi baru. Jangan menyalin kredensial staging ke frontend atau menyertakan berkas lingkungan dalam commit.

## Keputusan tahap lokal sebelum akses staging

**14 Desember 2026 · BACKEND SIAP UNTUK STAGING** pada lingkup lokal. **Produksi ditahan.** Kandidat ini perlu integrasi dengan proyek staging khusus dan CI pada commit yang sama sebelum keputusan untuk publik. Tidak ada publikasi, email nyata, migrasi cloud atau perubahan akun produksi.

## Versi dan bukti

- Basis Git `main` pada `3df90fb1f711733782fe8d136c8b3731e5b46a02` dengan perubahan lokal, termasuk pekerjaan sebelumnya yang belum di-commit. Sidik SHA-256 dari 493 berkas kode, aset, tes, workflow dan konfigurasi publik yang diurutkan menurut path adalah `449e4c32c75fcda57169fe77d6041d540b7793cd9d1d399897df4b4f1f57f090`. Identitas ini mencakup berkas baru, di luar dokumen Markdown, data lokal dan .env.
- Rujukan aturan berasal dari salinan 8 Desember [spesifikasi final v2.2](https://docs.google.com/document/d/1lcH7vN4Z-Xc-PuTsmTcEl7D2Y4rJvLEkNxy4zvaDX7w/edit), bagian 2, 3.1 dan keuangan. Pembacaan ulang Google Docs dibatasi 429. Status visual terpisah di [handoff frontend](frontend-handoff.md). Belum ada validasi visual ulang Page 2.
- Lihat [hasil dan waktu tes](TEST_REPORT.md), [kontrak API](API_CONTRACT.md) dan [panduan operator](RELEASE.md). Salinan build uji tidak boleh diunggah. Origin berakhiran .test hanya digunakan saat simulasi.
- Windows, Node 24.9.0, npm 11.17.0, Prisma 6.19.3, PGlite sementara dan PostgreSQL 17.12 lokal pada loopback. Skema metadata Supabase di PostgreSQL diisi dengan fixture kosong. Kredensial sementara dibuat oleh proses tes. Tes lokal tidak menggunakan alamat database dari .env pengguna.
- Enam migrasi berurutan ialah `202612120001_pawon`, `202612120002_signals`, `202612120003_operational`, `202612120004_prisma_metadata`, `202612130005_security` dan [202612140001_member_text_size](../backend/prisma/migrations/202612140001_member_text_size/migration.sql). Pastikan migrasi terakhir yang sudah ada di worktree ikut dalam paket. Tidak ada migrasi baru untuk DP. PostgreSQL menyimpan referensi pesanan dengan FK gabungan usaha dan pesanan, serta metadata penanggung pada Payment.extra.

## Jalur aktual

| Aksi | Penerima, izin dan input | Hasil berhasil | Kondisi gagal | Bukti |
|---|---|---|---|---|
| Membuka web, memuat ulang halaman, memeriksa kesiapan | Vercel menyajikan SPA. Rewrite pertama meneruskan /api ke Express. GET /api/health memakai koneksi DB | 200 dengan schema terbaru dan penyedia | 503 bila migrasi belum siap, build ditahan bila origin tidak cocok | [Tes konfigurasi](../frontend/src/services/publicConfig.test.js), [tes API](../backend/test/api.test.js), build salinan sintetis |
| Daftar, verifikasi, login, pemulihan, logout | [SDK Supabase Auth](../frontend/src/services/auth.js) langsung, origin terdaftar, PKCE dan Turnstile bila aktif | Sesi pengguna terverifikasi, belum otomatis memiliki usaha | Sesi tidak tersedia, email belum terverifikasi, redirect tak sesuai | [Fixture akun](../frontend/e2e/account.fixture.spec.js), [identitas](../backend/src/identity.js) |
| Buat atau buka usaha | [businessApi](../frontend/src/services/businessApi.js) ke GET/POST /api/businesses atau GET /api/businesses/:id. Express memverifikasi identitas melalui Auth lalu membaca Member di PostgreSQL | 201 untuk usaha baru dengan Pemilik, 200 untuk anggota aktif | 401 tanpa sesi atau 403 tanpa keanggotaan | [API](../backend/test/api.test.js), [keanggotaan](../backend/test/membership.test.js) |
| Undang, cabut, terima | Pemilik mengirim email tujuan dan peran melalui /api/businesses/:id/invites. Penerima terverifikasi memakai /api/invites/accept | Anggota dibuat sekali dalam transaksi tanpa membuat usaha baru | 403 email tidak cocok atau kode tak berlaku, 409 kedaluwarsa atau konflik, 429 batas percobaan | [Tes integrasi](../backend/test/security.test.js), fixture akun |
| Pelanggan, menu, resep, bahan, jadwal, stok, belanja, produksi, pengemasan, pengiriman, notifikasi | POST /api/businesses/:id/commands dengan operation, payload, revision dan requestId. [Izin](../backend/src/policy.js) dan [validasi](../backend/src/operations.js) sesuai tindakan | 200 dan data sesuai peran. read untuk status notifikasi, task dan production untuk tugas terkait | 400 format, 403 izin, 409 revisi, 422 aturan bisnis | [Alur browser](../frontend/e2e/workspace.spec.js), [produksi](../frontend/e2e/production.spec.js), tes API. Belum semua kombinasi diuji end-to-end |
| Simulasi, penawaran, konfirmasi, pembatalan | /simulate, /commands dan /orders/:orderId/history di bawah /api/businesses/:id. finance untuk simulasi, penawaran dan pembatalan reservasi. confirm untuk persetujuan | Simulasi menyimpan skenario. Konfirmasi membentuk reservasi, tugas dan invoice satu kali | 409 revisi berubah, 422 kapasitas atau stok tidak cukup | [Dua koneksi](../backend/checks/local-postgres.mjs) dan tes API |
| DP, kas, cicilan, pelunasan, refund dan laporan | finance, operasi pay/refund/allocate dan GET /api/businesses/:id/reports dengan rentang tanggal | Kas aktual tersimpan sekali, piutang memakai saldo bersih | 403 tanpa izin, 422 nominal tidak sesuai atau pembatalan dengan sisa DP | [Perhitungan](../frontend/src/features/workspace/invoices.js), tes API dan Playwright |
| Foto dan bukti | /api/businesses/:id/media/:kind/:ref melalui [Express](../backend/src/media.js) ke Storage privat. kitchen untuk foto, finance untuk baca/tambah bukti, Pemilik untuk ganti/hapus bukti | 201 unggah. URL sementara 300 detik untuk foto dan 60 untuk bukti | 403 izin, 413 batas ukuran, 415 format, 422 isi gambar, 503 Storage belum tersedia | Sharp dan Storage dalam memori. Masa berlaku aktual cloud belum diuji |
| Sinkronisasi | Frontend berlangganan WorkspaceSignal melalui [Realtime](../frontend/src/services/cloud.js) dan mengambil ulang data resmi lewat Express | Sinyal revisi atau polling 30 detik pada sesi aktif | Bila WebSocket putus, verifikasi pemulihan melalui polling di staging | [Fixture dua sesi](../frontend/e2e/cloudFixture.js), simulasi RLS |
| Jelajahi | [Sesi demo](../frontend/src/stores/session.js) dan sessionStorage per tab | Contoh sintetis terpisah dari data akun | Tidak boleh memanggil API usaha atau file privat dari demo | Tes awal bersih dan demo dengan konfigurasi sintetis |

Frontend tidak memakai Supabase Data API atau RPC secara langsung untuk transaksi. Express memakai Prisma dan fungsi PostgreSQL pawon_read serta pawon_store. Tidak ada Edge Function dalam jalur transaksi yang diperiksa.

## Keputusan aturan dan batas fitur

- Pemilik mengatur usaha, anggota, izin dan transaksi. Admin memiliki orders dan kitchen, sedangkan finance, tools dan confirm berasal dari pengaturan usaha. Harga, pembayaran dan laporan memerlukan finance. Pekerja menerima tugas relevan, tanpa akses umum ke pembayaran. Tindakan tanpa izin yang didefinisikan tetap tertutup. Izin keputusan risiko terpisah dan override khusus belum tersedia sebagai aksi tersendiri.
- Uang muka mengikuti pesanan Draf atau Ditawarkan. Penanggung berasal dari pesanan. Nilai DP dibatasi estimasi harga atau nilai penawaran. DP tanpa pesanan tidak disediakan. Refund diperlukan sebelum pembatalan draf dengan saldo positif atau pengalihan pembayar. Nominal dalam rupiah bulat, bahan dalam g, ml atau buah, tanggal penerimaan DP memakai WIB.
- Tinjau ulang /usaha/keuangan, /usaha/pesanan dan /usaha/analisis setelah integrasi. Estimasi laba tetap bergantung pada biaya reservasi. Biaya aktual produksi, ketepatan waktu dan beberapa petugas per tugas belum lengkap. Perlu keputusan produk sebelum mengklaim cakupan seluruh desain.
- Semua status LULUS di bawah dibatasi lingkungan dan skenario yang tertulis. Referensi [OWASP ASVS 5.0.0](https://asvs.owasp.org/) digunakan untuk mengelompokkan pemeriksaan, tanpa klaim sertifikasi.

## Temuan, perbaikan dan verifikasi

| Jenis dan status | Harapan, dampak dan hasil aktual | Penanggung jawab dan cara verifikasi ulang |
|---|---|---|
| Dependensi dan CI · LULUS lokal | Pemeriksaan backend sebelumnya gagal. [Override terbatas](../backend/package.json) memakai deepmerge-ts 8.0.2 dan effect 3.22.6 di @prisma/config 6.19.3. Generator, migrasi dan audit npm lulus. Perubahan mayor deepmerge-ts perlu ditinjau lagi saat memperbarui Prisma. | Backend memeriksa npm ci, generate, migrasi dan audit. DevOps menjalankan [workflow](../.github/workflows/security.yml) pada commit kandidat. Run GitHub baru BELUM DIUJI. |
| Kesiapan skema · LULUS lokal | Health dahulu menampilkan migrasi 0005. [Database](../backend/src/database.js) dan health kini memeriksa constraint ukuran teks. Skema tak lengkap ditahan. | Backend mengulangi [tes API](../backend/test/api.test.js) dan pemeriksaan database kosong. |
| Transaksi dan validasi · LULUS lokal | DP dahulu ditolak sampai konfirmasi. Sekarang kas, invoice, batas pembayaran dan refund cocok dengan laporan. Dua transaksi lintas koneksi menyisakan 20 porsi. | Backend dan QA mengulangi tes pesanan serta dua sesi pada staging. Saldo ganda atau kehilangan perubahan menahan rilis. |
| Identitas, sesi dan izin · LULUS lokal | Enam identitas di dua usaha, undangan, pembatasan Admin/Pekerja, perubahan izin, relasi dan pembaruan sinyal lulus di fixture. Belum ada bukti untuk seluruh kombinasi layanan nyata. | QA menguji akun tiap peran di dua usaha staging, termasuk pencabutan, laporan dan pembaruan dua perangkat. |
| Media dan Realtime · MENUNGGU KONFIGURASI | db:check dan startup produksi kini memakai [pemeriksaan yang sama](../backend/src/check-cloud.js). Kedua bucket privat wajib, Realtime wajib kecuali konfigurasi polling disepakati. Tes file lokal memeriksa JPEG/PNG/WebP, 10 MB, 16 MP dan keluaran WebP sampai 1 MB. | Operator Supabase memverifikasi bucket nyata, URL kedaluwarsa, izin baca/ubah/hapus, publikasi, pemulihan koneksi dan objek. |
| Hosting dan autentikasi · MENUNGGU KONFIGURASI | Template langsung belum berisi tujuan API staging. [Skrip persiapan](../scripts/prepare-hosting.mjs) menghasilkan rewrite dan CSP sesuai origin pada salinan build. Build uji lulus. Email HP, SMTP, MFA, CAPTCHA, TLS, CSP Report-Only dan proxy nyata belum diverifikasi. | DevOps menyiapkan origin resmi sesuai [panduan](RELEASE.md). Uji /api/health sebagai JSON, redirect HP, login, pemulihan, foto dan CAPTCHA. |
| Log, pemantauan dan pemulihan · BELUM DIUJI di staging | Batas percobaan dan audit lokal diuji. Pemulihan arsip PGlite lokal lulus. Belum ada latihan pemulihan gabungan PostgreSQL dan file cloud, alarm error atau batas lintas replika. | Operator melakukan latihan restore pada salinan terpisah dan memeriksa alarm, log tersamarkan serta pembatasan trafik staging. |
| Peluncuran kosong · BELUM DIUJI di tujuan | [Pemeriksaan awal](../backend/checks/first-launch.sql) lulus di PostgreSQL kosong dengan pengganti layanan lokal. Tidak ada pengguna cloud yang dihapus. | Operator menjalankan pemeriksaan baca saja pada proyek produksi baru sebelum membuka pendaftaran. |

Tahan pembukaan publik jika ada kegagalan akses, paparan rahasia, inkonsistensi transaksi, kehilangan data, migrasi gagal, atau pemeriksaan kritis belum terbukti. Tidak ada kewenangan deploy dalam tugas ini.

<details>
<summary>Arsip audit sebelum perbaikan. Semua keputusan di bawah ini bersifat historis.</summary>

## Arsip audit backend sebelum perbaikan

14 Desember 2026 · **BACKEND TERTUNDA**

## Keputusan dan cakupan

Belum ada bukti cukup untuk menyatakan backend siap ke staging. Tes backend dan integrasi browser memakai PGlite atau fixture untuk layanan eksternal; lint, build dan pemeriksaan statis dijalankan lokal. Sebelum keputusan berubah, selesaikan blocker kode/konfigurasi di bawah dan uji kontrol kritis pada staging yang memang disetujui. Tidak ada deploy, migrasi jarak jauh, atau koneksi Supabase dalam audit ini.

- Identitas sumber: Git `main`, `HEAD` `3df90fb1f711733782fe8d136c8b3731e5b46a02` (14 Desember 2026). Worktree sudah berisi perubahan lokal, termasuk perubahan backend/frontend dan migrasi `202612140001_member_text_size`; hasil ini mencakup snapshot tersebut, bukan commit bersih.
- Lingkungan: Windows, Node `v24.9.0`, npm `11.17.0`, Prisma Client `6.19.3`. `npm run generate --prefix backend` berhasil tanpa koneksi database. Prisma menyatakan `.env` dimuat; nilainya tidak dibaca atau dicatat dan tidak dipakai untuk memilih target uji.
- Migrasi pada worktree: `202612120001_pawon`, `202612120002_signals`, `202612120003_operational`, `202612120004_prisma_metadata`, `202612130005_security`, `202612140001_member_text_size`.
- Akses Supabase staging, kredensial pengujian, hostname Vercel dan persetujuan untuk database staging tidak tersedia. `db:check`, `prisma migrate deploy`, build rilis dan semua tes yang memerlukan layanan terkelola tidak dijalankan.
- Acuan fungsi ialah [rancangan PAWON final v2.2](https://docs.google.com/document/d/1lcH7vN4Z-Xc-PuTsmTcEl7D2Y4rJvLEkNxy4zvaDX7w/edit). Acuan status frontend yang relevan ialah [handoff frontend](frontend-handoff.md). Pemeriksaan ini bukan audit ulang visual Figma.

## Alur layanan yang teramati

| Tindakan | Jalur dan layanan penerima | Identitas/izin dan data utama | Berhasil / gagal | Bukti dan batas |
|---|---|---|---|---|
| Masuk, daftar, verifikasi, pemulihan dan keluar | Frontend memakai Supabase Auth SDK langsung (`/auth/v1/*`); Vercel hanya menyajikan SPA. | Email/sandi, PKCE, kode verifikasi/pemulihan, Turnstile bila dikonfigurasi. | Auth memberi sesi; kegagalan sesi ditangani frontend. Permintaan API berikutnya membawa Bearer token. | Playwright Auth dan CAPTCHA sintetis lulus; provider, SMTP, redirect, kuota dan email nyata belum diuji. |
| Membuat/memilih usaha dan memuat data | Frontend `businessApi` → `/api/businesses`; API Express → PostgreSQL melalui Prisma. Express memverifikasi Bearer token ke Supabase Auth `/auth/v1/user`, lalu membaca keanggotaan aktif dan izin terkini dari database. | Nama usaha untuk pembuatan; sesi dan `businessId` untuk baca. Pemilik tercipta sebagai anggota usaha. | Pembuatan `201`; sesi kosong `401`; keanggotaan yang tidak cocok/aktif ditolak. | Tes Supertest/PGlite dan E2E fixture memeriksa pemisahan dua usaha dan akses peran. Tidak ada PostgreSQL atau Auth terkelola yang dihubungi. |
| Mengubah pesanan, stok, produksi, tugas, pembelian, keuangan atau pengaturan | Frontend → `POST /api/businesses/:id/commands` → Express → transaksi PostgreSQL. | `operation`, payload tervalidasi, revisi, UUID `requestId`; peran dan izin terkini diperiksa server-side. Baris usaha dikunci, digest permintaan mencegah pengulangan berbeda. | Data terbaru dikembalikan; kesalahan kontrak `400`, sesi `401`, izin `403`, konflik revisi/idempotensi `409`, aturan bisnis `422`, batas `429`, layanan tersedia `503`. | Unit/integrasi lokal meliputi izin, transaksi, pembatalan atomik, pembayaran/refund, revisi dan penolakan akses. Belum membuktikan perilaku konkurensi pada dua koneksi PostgreSQL independen. |
| Membuat dan menerima undangan | Express `POST /api/businesses/:id/invites`, `POST /api/invites/accept`, serta rute daftar/cabut; data undangan dan anggota disimpan di PostgreSQL. | Pemilik mengundang Admin/Pekerja; token acak disimpan sebagai digest, terikat email/role/usaha dan berlaku 24 jam. Penerima harus masuk dengan email yang cocok. | Penerimaan satu kali menambah anggota usaha; token salah, email berbeda, kadaluarsa, dicabut atau dipakai ulang ditolak. | Tes backend dan E2E sintetis lulus untuk alur inti. Email serta tautan pada Auth terkelola belum diuji. |
| Unggah/lihat foto menu atau bukti pembayaran | Browser mengirim byte ke Express `/api/businesses/:id/media/:kind/:ref`; Express mengotorisasi, memvalidasi/konversi Sharp, lalu mengakses Supabase Storage privat dengan kredensial server. | Menu: izin dapur; bukti: izin finance; ubah/hapus bukti dibatasi pemilik. Format JPEG/PNG/WebP divalidasi lalu disimpan WebP; batas 10 MB/16 MP input dan 1 MB hasil. | Path disimpan di data usaha; URL bertanda tangan 300 detik untuk menu dan 60 detik untuk bukti. Data/berkas invalid ditolak; URL dan kredensial tidak semestinya muncul di log. | E2E foto memakai `syntheticStorage`, bukan bucket Supabase; akses objek, expiry, kebijakan dan pemulihan objek yatim di cloud belum diuji. |
| Memperbarui tampilan dua sesi | Browser berlangganan Supabase Realtime `WorkspaceSignal`; sinyal memicu baca ulang melalui Express. Polling menjadi fallback sekitar 30 detik. | Sinyal dibatasi RLS per anggota aktif/usaha; isi bisnis tetap dibaca lewat API berizin. | Perubahan terlihat setelah sinyal atau polling. | Tes dua konteks browser memakai `cloudFixture`, bukan WebSocket/RLS Supabase asli. |
| Memakai demo | Frontend menyimpan state terpisah di `sessionStorage` per tab; bukan akun, API usaha, database atau Storage. | Profil dan data sintetis saja; tidak ada hak atas usaha nyata. | Perubahan demo tidak tersimpan sebagai transaksi backend dan keluar mengakhiri konteks demo. | E2E mengintersep API/Auth dan memastikan tidak ada panggilan; lulus. |
| Menyajikan aplikasi dan mem-proxy API | Vercel menyajikan SPA; API tetap Express terpisah. Frontend memakai `/api` sebagai base URL default. | Origin HTTPS, konfigurasi CSP, Auth dan API harus cocok di deployment. | `frontend/vercel.json` saat ini memiliki fallback SPA, tetapi belum memiliki rewrite `/api/:path*`; rilis akan memerlukan rewrite dan host/CSP yang tepat sebagaimana [prosedur rilis](RELEASE.md). | Belum ada deploy atau verifikasi TLS, header jaringan, proxy API maupun CSP di Vercel. |

Supabase Data API/RPC tidak dipanggil langsung oleh browser untuk transaksi PAWON. Storage dan Realtime adalah jalur cloud terpisah yang digunakan sesuai batas di atas. Tidak ditemukan layanan pihak ketiga lain yang menjadi penerima transaksi bisnis.

## Hasil baseline saat ini

| Pemeriksaan | Hasil | Lingkup |
|---|---|---|
| `npm.cmd run generate --prefix backend` | **LULUS**, Prisma Client 6.19.3 dihasilkan (11,22 dtk). | Generasi klien lokal; bukan uji koneksi/migrasi. |
| `npm.cmd test --prefix backend` | **LULUS**, 16 lulus, 0 gagal, 0 dilewati (45,51 dtk). | Node test, Supertest dan PGlite sementara. |
| `npm.cmd test` | **LULUS**, backend 16/16 dan Vitest frontend 45/45 (63,57 dtk). | Semua data uji lokal/sintetis. |
| `npm.cmd run lint --prefix frontend` | **LULUS** (25,86 dtk). | ESLint. Tidak ada skrip lint backend. |
| `npm.cmd run build` | **LULUS** (47,14 dtk; Vite 38,26 dtk). | Build produksi lokal, bukan `build:release`; muncul peringatan chunk JS terbesar 802,56 kB dan anotasi dependency Zod. |
| Playwright akses awal + responsif | **LULUS 13/13**: akses awal 6/6 pada 320, 390, 768, 1024, 1440, 1920 px; responsif operasional 7/7 pada 320–1920 px. | Akses awal sempat gagal 6/6 karena tes mencari heading lama “Undangan tim”. Assertion tes diperbarui menjadi “Terima undangan”; pengulangan lulus. Tidak ada logika aplikasi yang diubah. |
| Playwright akun/cloud fixture | **LULUS 8/8** (123,18 dtk). | Supabase Auth, Storage, Realtime dan API diintersep/disimulasikan; alur izin, demo, undangan, PKCE dan pemulihan. Satu skenario memakai PGlite sementara. |
| Playwright CAPTCHA fixture | **LULUS 1/1** (34,41 dtk). | Widget dan respons sintetis, bukan verifikasi Cloudflare/Supabase nyata. |
| `node scripts/release-check.mjs` | **LULUS**. | Pemeriksaan pola lokal yang disediakan skrip, bukan pemindaian histori Git atau verifikasi dashboard. |
| `npm.cmd audit --prefix frontend --audit-level=high` | **LULUS**, 0 kerentanan high. | Lockfile saat audit. |
| `npm.cmd audit --prefix backend --audit-level=high` | **GAGAL**, 4 kerentanan high pada dependency backend, termasuk rantai `deepmerge-ts` dan `effect` yang dipakai Prisma. `npm audit fix --force` akan memerlukan lompatan Prisma mayor yang breaking; tidak dijalankan. | Workflow `security.yml` menjalankan audit ini sehingga pemeriksaan CI terkait belum hijau. |

### Database, transaksi dan skema

- Bootstrap tes membuka PGlite memory kosong, menerapkan migrasi inti `0001`–`0003`, migrasi preferensi lokal `0006` dan migrasi keamanan `0005`, kemudian memeriksa 34 tabel/RLS. Ini bukti untuk jalur PGlite lokal, bukan bukti `prisma migrate deploy` berjalan dari kosong pada PostgreSQL.
- Bootstrap PGlite tidak menjalankan migrasi metadata `0004_prisma_metadata`. Dampak dan hasil migrasi itu pada PostgreSQL baru masih **BELUM DIUJI**.
- Skema mendefinisikan relasi/foreign key per usaha, `BigInt` untuk jumlah rupiah, tanggal transaksi, timestamp dan satuan stok `g`, `ml`, `buah`. Tes lokal memeriksa relasi lintas usaha, stok, jurnal, waktu WIB dan operasi bisnis, tetapi bukan keseluruhan skenario produksi.
- Tes konkurensi PGlite yang tersedia membuktikan hanya satu dari dua operasi pada revisi sama tersimpan. Bukti lokal terdahulu juga menunjukkan satu dari dua pesanan 40 porsi pada kapasitas 60 ditolak. Tes tidak membuktikan lock lintas koneksi PostgreSQL terkelola dan assertion kapasitas sisa tepat 20 belum ditemukan.
- Pembayaran, percobaan ulang `requestId` yang sama, refund, laporan dan pembatalan atomik diuji lokal. Namun, `addPayment` hanya menerima pesanan berstatus `Dikonfirmasi`. Handoff frontend mencatat rancangan v2.2 mengizinkan DP sebelum konfirmasi. Perilaku ini **GAGAL terhadap kebutuhan bisnis** dan belum mempunyai tes regresi yang mendemonstrasikan alur v2.2.
- Checkpoint API tidak selaras dengan skema: `/api/health` masih menyatakan `202612130005_security`, sementara migrasi terbaru pada worktree adalah `202612140001_member_text_size`. `checkSchema()` juga tidak memeriksa constraint baru dari migrasi 0006. Ini dapat menghasilkan laporan kesiapan yang keliru.
- `check-cloud.js` hanya menjalankan validasi Storage jika `storage.buckets` tersedia dan sekadar mencetak status publikasi Realtime. Karena itu, `db:check` dapat selesai tanpa mewajibkan Storage/Realtime; sebaliknya server produksi memanggil `checkPrivateStorage()` saat startup. Perbedaan gate ini perlu diselaraskan atau dijelaskan sebagai konfigurasi opsional sebelum mengandalkan preflight.

## Keputusan per kontrol

`LULUS` di tabel berarti hanya lulus pada lingkup lokal/simulasi yang disebutkan, bukan pada proyek terkelola.

| Area | Status | Bukti aktual / dampak |
|---|---|---|
| Pembuatan skema lokal kosong dan RLS | **LULUS lokal / BELUM DIUJI PostgreSQL staging** | PGlite memeriksa 34 tabel/RLS. Prisma deploy ke PostgreSQL kosong belum dijalankan. |
| Isolasi tenant dan identitas terbaru | **LULUS fixture lokal / BELUM DIUJI staging** | Backend memakai identitas Auth yang diverifikasi dan keanggotaan aktif DB; tes lokal dua usaha dan role fixture lulus. Hak di database cloud tujuan, view/RPC tambahan dan RLS terpasang belum diperiksa. |
| Pemilik/Admin/Pekerja dan pencabutan | **LULUS sebagian lokal / BELUM DIUJI staging** | Fixture halaman Admin/Pekerja mengikuti izin terbaru; backend menolak operasi tertentu. Matriks izin v2.2 untuk setiap operasi dan semua kombinasi finance/tools/confirm belum lengkap. |
| Signup, verifikasi, undangan dan pemulihan | **LULUS simulasi / MENUNGGU KONFIGURASI** | PKCE, undangan dan jalur UI diuji dengan identitas sintetis. Email nyata, redirect dashboard, undangan kedaluwarsa di Auth, penerimaan ulang serta keterhubungan dua perangkat belum diuji. |
| Mode demo tanpa penulisan | **LULUS fixture** | E2E memastikan tidak ada Auth/API usaha/Storage pada alur demo yang diuji; ini bukan uji layanan cloud. |
| Kapasitas, stok, konfirmasi, idempotensi | **LULUS lokal terbatas / BELUM DIUJI PostgreSQL** | Validasi atomik, konflik revisi dan data turunan diperiksa di PGlite. Sisa kapasitas 20 dan konkurensi lintas koneksi belum dibuktikan. |
| DP sebelum konfirmasi | **GAGAL kebutuhan v2.2** | Operasi `pay` memerlukan invoice pesanan terkonfirmasi. UI/kontrak membutuhkan dukungan backend yang tervalidasi atomik; jangan mengakali dengan izin UI. |
| Storage privat dan URL sementara | **LULUS adapter sintetis / BELUM DIUJI Storage cloud** | Validasi media dan alur dua sesi memakai storage tiruan. Bucket, RLS Storage, MIME/batas cloud, URL bertanda tangan, expiry serta objek yatim perlu dites staging. |
| Realtime dan isolasi sinyal | **LULUS simulasi / BELUM DIUJI Realtime cloud** | Fixture dua konteks dan SQL simulasi bukan WebSocket Supabase nyata. Polling fallback ada. |
| HTTPS, CSP, CAPTCHA dan Vercel proxy | **MENUNGGU KONFIGURASI** | Tes header/CAPTCHA bersifat lokal. CSP masih Report-Only; host Supabase harus disesuaikan dan rewrite `/api` belum tersedia di konfigurasi Vercel saat ini. |
| Dependensi backend | **GAGAL CI saat ini** | Audit menemukan 4 high. Jangan menjalankan `--force` tanpa evaluasi kompatibilitas Prisma dan perubahan migrasi. |
| Backup, pemulihan dan pemantauan | **BELUM DIUJI staging** | Prosedur tertulis ada, tetapi belum ada restore drill, pemeriksaan alarm, notifikasi atau pemulihan DB+objek yang diuji di lingkungan staging. |

## Tindakan sebelum keputusan staging

### Blocker kode atau konfigurasi

1. Perbarui pemindaian dependency backend secara kompatibel dengan Prisma 6, atau dokumentasikan/mitigasi advisori setelah evaluasi. Jalankan kembali audit dan workflow `security.yml`; jangan memakai `npm audit fix --force` secara otomatis.
2. Selaraskan nilai versi di `/api/health`, pemeriksaan skema dan instruksi rilis dengan migrasi terakhir. Tambahkan pemeriksaan migrasi/constraint yang diperlukan agar health tidak mengiklankan skema lama sebagai versi terkini.
3. Sepakati implementasi pembayaran DP pra-konfirmasi sesuai v2.2. Tambahkan validasi transaksi, izin finance, idempotensi dan tes backend untuk saldo/alokasi sebelum mengubah UI.
4. Lengkapi gate preflight Storage supaya tidak melaporkan sukses bila bucket privat wajib tidak tersedia. Tegaskan apakah Realtime wajib untuk release atau opsional dengan fallback polling, lalu sesuaikan check dan dokumentasi.
5. Untuk staging Vercel, tambahkan rewrite `/api/:path*` ke origin Express yang disetujui, ganti host CSP dengan origin Supabase yang benar, dan pastikan CSP/redirect/Auth cocok. Konfigurasi ini belum dimasukkan karena host staging belum diberikan.

### Verifikasi yang memerlukan staging terotorisasi

- Jalankan `prisma migrate deploy` dan pemeriksaan skema dari database PostgreSQL staging baru yang dapat dibuang; uji rollback/pemulihan sesuai persetujuan. Pastikan migrasi 0004–0006.
- Uji dua transaksi konfirmasi bersamaan melalui koneksi PostgreSQL independen: tepat satu sukses, satu ditolak, sisa 20 porsi, stok/alokasi/task/invoice tunggal, pengiriman ulang tidak menggandakan efek.
- Uji dua tenant dengan Pemilik/Admin/Pekerja; perubahan/pencabutan izin berlaku pada permintaan selanjutnya; relasi, laporan, Storage, status pembayaran dan sinyal tenant lain tetap tertutup.
- Uji Auth/PKCE, email, redirect, undangan cocok/tidak cocok/kedaluwarsa/penerimaan ulang, recovery dan CAPTCHA dengan akun/email sintetis.
- Verifikasi bucket privat, upload/download WebP, penolakan akses langsung, URL signed dan expiry; verifikasi Realtime/RLS dari dua sesi dan fallback polling.
- Verifikasi TLS/proxy/CSP dari origin resmi, rate limit lintas replika, log tanpa token/URL signed, alarm, backup serta pemulihan terpisah untuk database dan objek Storage.

Tidak ada perubahan kontrak yang diterapkan pada audit ini. Jika DP pra-konfirmasi kelak ditambahkan, layar pembayaran/keuangan, ringkasan kas, laporan dan riwayat pesanan harus diuji ulang bersama kontrak API.

Rujukan keamanan yang dipakai [OWASP ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/); pemetaan ini bukan sertifikasi ASVS. Ringkasan perintah dan bukti pengujian juga dicatat di [TEST_REPORT.md](TEST_REPORT.md).

</details>
