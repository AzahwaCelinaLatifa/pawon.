# Server PAWON

Migrasi kelima menambah tabel privat audit dan media serta membatasi Storage dan fungsi SQL. Server produksi memerlukan dua bucket privat beserta kebijakan pembatasnya, koneksi database, Auth dan kunci server khusus. Jangan jalankan petunjuk migrasi di bawah pada proyek uji lama untuk peluncuran perdana. Ikuti [panduan rilis](../docs/RELEASE.md) dan periksa [matriks kontrol](../docs/SECURITY.md).

## Menjalankan server

Dari folder PAWON jalankan `npm run dev` untuk menjalankan aplikasi dan API sekaligus. Untuk menjalankan API saja, gunakan `npm start --prefix backend`. Sudah tersedia pemeriksaan database di [GET /api/health](http://127.0.0.1:4310/api/health).

Node.js memuat `backend/.env`. Untuk pengembangan lokal, server juga bisa membaca URL dan publishable key dari `frontend/.env.local`. Daftarkan URL callback aplikasi di Supabase Auth termasuk `http://127.0.0.1:5173/akun/verifikasi` beserta parameter alur pendaftaran dan pemulihan. Pengguna perlu memverifikasi email. Server memeriksa pengguna melalui endpoint Auth untuk setiap permintaan bisnis.

## Pemeriksaan lokal untuk kandidat rilis

Dengan PostgreSQL lokal yang sudah tersedia, atur `PAWON_PG_BIN` ke folder bin. Dari root jalankan `node backend/checks/local-postgres.mjs`. Skrip menyiapkan klaster baru di direktori sementara, terikat pada 127.0.0.1 dan ditutup setelah tes. Data uji sintetis tetap di direktori sementara. Tidak memakai alamat database proyek. Migrasi, simulasi katalog Supabase dan dua koneksi independen diuji bersama.

## Pilihan database

Tanpa DATABASE_URL, proses pengembangan menyimpan data di `backend/.postgres` dengan PGlite. Database ini menggunakan PostgreSQL lokal dan bertahan setelah aplikasi ditutup. Foto WebP lokal tersimpan bersama data menu. Jangan masukkan direktori database ke Git. Sebelum menyalin cadangan direktori lokal, hentikan server.

Untuk PostgreSQL Supabase, isi DATABASE_URL di `backend/.env` dengan URI koneksi privat PostgreSQL dari proyek yang sama. Gunakan koneksi langsung atau session pooler yang mendukung migrasi. Jaga kredensial server tetap privat dan jauhkan dari variabel VITE. URL REST dan publishable key digunakan untuk autentikasi aplikasi dan tidak dapat memasang skema PostgreSQL.

```powershell
Set-Location "$HOME\Downloads\PAWON"
npm run generate --prefix backend
npm run db:deploy
npm run dev
```

Jalankan `npm run db:deploy` pada database tujuan yang kosong atau sudah dikelola migrasi Prisma PAWON. Cadangkan database tujuan lebih dulu. Skrip menjalankan migrasi tertunda lalu memeriksa 34 tabel, RLS, dua fungsi utama, data lama dan dua bucket privat, constraint member_preference_size_valid serta publikasi WorkspaceSignal (opsional hanya jika PAWON_REQUIRE_REALTIME=false). Gunakan `npm run db:check` untuk pemeriksaan ulang tanpa menulis. Hentikan API versi lama sebelum konversi. Jangan menjalankan migrasi ketiga dua kali secara manual.

Migrasi pertama membuat Business, Member, Invite dan Change. Migrasi kedua membuat sinyal revisi. Jika skema Supabase tersedia, migrasi juga menambahkan kebijakan untuk anggota aktif, bucket privat pawon-menu dan publikasi WorkspaceSignal bila publikasi supabase_realtime tersedia. Akun migrasi memerlukan akses membuat kebijakan pada storage.objects. Verifikasi migrasi pada proyek tujuan sebelum mengaktifkan VITE_SUPABASE_STORAGE dan VITE_SUPABASE_REALTIME di frontend/.env.local. Mulai ulang Vite setelah mengubah konfigurasi. Data lama di PGlite tetap terpisah dan tidak disalin otomatis ke cloud.

Migrasi keempat mengaktifkan RLS pada tabel internal _prisma_migrations dan membatasi akses dari peran browser. Tabel tersebut terpisah dari 34 tabel PAWON. Saat terhubung ke Supabase, koneksi runtime Prisma mensyaratkan TLS dan memakai batas awal empat koneksi. GET /api/health melaporkan penyedia database. Nilai supabase menandakan API sudah menggunakan database cloud.

## Penyimpanan relasional

[Migrasi ketiga](prisma/migrations/202612120003_operational/migration.sql) memindahkan data lama dalam satu transaksi. Jika konversi gagal, server berhenti dan perubahan migrasi itu dibatalkan. Server lokal menyimpan arsip sebelum konversi di `backend/.backups/before-relational-*.tar.gz`. Arsip berisi data usaha dan harus dijaga seperti database aslinya. Pemulihan diuji dengan membuka arsip sebagai database PGlite terpisah, lihat [tes pemulihan](test/relational.test.js).

| Bidang | Tabel |
| --- | --- |
| Ruang dan akses | Business, Member, Invite, Change, WorkspaceSignal, MemberPreference, Notification, MemberSkill |
| Pelanggan dan pesanan | Customer, CustomerOrder, OrderItem, OrderEvent, FeasibilityRun, Scenario, Decision |
| Bahan dan resep | Ingredient, Menu, DailyMenu, Recipe, RecipeItem, RecipeStep, StockMovement, StockReservation |
| Dapur dan distribusi | ProductionTask, Assignment, KitchenIssue, Resource, CapacityReservation, ProductionBatch, Delivery, DeliveryEvent |
| Keuangan | Purchase, Invoice, Payment |

RLS aktif untuk 34 tabel. Akses transaksi menggunakan API dan koneksi server pemilik skema. Pengguna aplikasi yang terautentikasi dapat membaca sinyal revisi sesuai keanggotaan melalui kebijakan Supabase. Ketersediaan tabel tidak otomatis menyediakan formulir pengelolaan di UI. Misalnya, MemberSkill dan RecipeStep disediakan di skema tanpa operasi pengisian khusus di API.

## Arsitektur dan batas

- Produksi memerlukan DATABASE_URL. Jalankan frontend dan /api melalui origin yang sama menggunakan reverse proxy. Simpan kedua folder dalam deployment karena API memakai fungsi perhitungan JavaScript murni dari frontend/src/features/workspace.
- Business.data memuat konfigurasi usaha. Fungsi pawon_read menyusun data operasional dari tabel untuk API. Fungsi pawon_store menyimpan perubahan beserta tabel turunannya dalam transaksi yang sama dengan revisi dan jurnal permintaan. JSONB masih dipakai untuk rincian seperti salinan reservasi dan hasil simulasi. Server mengunci baris usaha sebelum membaca revisi untuk perubahan. Pengujian volume besar masih diperlukan.
- Relasi mengikat data pada usaha yang sama. Database menolak bentrok pekerja atau alat pada jadwal aktif, tetapi mengizinkan satu giliran dimulai ketika giliran sebelumnya berakhir. Jurnal pembayaran, pergerakan stok, peristiwa pesanan dan perubahan tidak dapat diubah atau dihapus lewat UPDATE atau DELETE.
- Pekerja mendapatkan tugas yang ditugaskan kepadanya. Pemilik dapat memberi izin tambahan kepada peran admin. Penerima mendapat kode undangan dari pemilik secara manual. Server menyimpan hash kode dan membersihkan undangan yang sudah lewat setiap jam pada menit ke-15 WIB.
- Supabase Realtime mengirim perubahan nomor revisi. Frontend mengambil ulang data resmi setelah perubahan dan setiap 30 detik saat aktif. URL tampilan berlaku 5 menit untuk foto menu dan 1 menit untuk bukti pembayaran.
- `npm test` menjalankan Supertest dan PostgreSQL sementara. Tes memakai identitas simulasi dan tidak mengirim email atau mengubah data produksi.
