# PAWON · keputusan keamanan sebelum peluncuran

13 Desember 2026 · **Tahan rilis publik**. Kode dan bukti di sini berlaku pada salinan lokal. Tidak ada migrasi jarak jauh, perubahan akun, publikasi, atau penghapusan data. Proyek yang dipakai untuk uji sebelumnya tidak dianggap kosong. [Prosedur rilis dan pemulihan](RELEASE.md) dan [hasil pengujian](TEST_REPORT.md).

Acuan pemetaan adalah [OWASP ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/). Pengelompokan bab berikut bukan sertifikasi ASVS atau pernyataan semua persyaratan level tertentu dipenuhi. Setiap pelanggaran akses, kebocoran kredensial atau inkonsistensi transaksi **menghentikan rilis**. Kontrol kritis yang belum terverifikasi di staging juga menahan pembukaan.

## Batas layanan dan bukti

Pada tabel, B berarti `/api/businesses/:id`. Semua tes lokal memakai data sintetis. Status lulus hanya berlaku untuk lingkup dalam kolom bukti.

| Penerima dan rute | Kontrol dan bukti | Status | ASVS |
|---|---|---|---|
| Vercel, aset SPA dan rute publik /, /panduan/:step, /masuk, /daftar, /undangan, /lupa-kata-sandi, /akun/verifikasi | Uji Edge untuk navigasi, pemulihan dan formulir. File SPA boleh diunduh. Hak atas data ditentukan API | Lulus lokal | V3, V6 |
| SPA /akun, /ruang-usaha, /akun/sandi, /usaha/*, /keluar | Pengunjung baru diarahkan ke halaman masuk. Daftar kosong untuk identitas baru. Pemilik terbentuk saat membuat usaha. Pendaftaran lewat undangan kembali ke formulir kode tim | Lulus lokal | V7, V8 |
| SPA /demo | Tiga profil sintetis hanya dipilih di demo. State per tab, kunci versi baru, dibersihkan saat keluar atau masuk akun. Tes first-launch tidak melihat panggilan API bisnis, Auth, REST atau Storage pada alur pilih dan keluar | Lulus lokal | V8, V14 |
| Supabase Auth langsung /auth/v1/signup, /token, /verify, /user, /recover, /logout | SDK, PKCE, respons pemulihan netral, logout lingkup lokal, verifikasi pengguna di server, email terkonfirmasi. Auth dan pertukaran kode disimulasikan | Lulus lokal | V6, V7 |
| Supabase Auth, Cloudflare Turnstile | Widget simulasi dan pengiriman respons untuk masuk, daftar dan pemulihan diuji. Validasi provider, SMTP, kuota, MFA dan daftar redirect aktif belum disaksikan | Menunggu konfigurasi dashboard | V6 |
| Express GET /api/health | Endpoint publik untuk kesiapan, tanpa isi usaha. Batas global 180/menit/IP, no-store. Penolakan HTTP dan proxy HTTPS diuji secara sintetis | Lulus lokal | V4, V12 |
| Express GET/POST /api/businesses, GET B | Auth /user, keanggotaan aktif, peran terbaru dan pembatasan kolom. POST maksimal 8/menit/pengguna per proses. Dua usaha dan enam identitas | Lulus lokal untuk isolasi, ambang 8 belum diuji | V8, V14 |
| Express POST B/commands | Izin eksplisit, validasi, transaksi, kunci baris usaha, revisi dan requestId beserta digest. Pencabutan izin berlaku pada permintaan berikutnya. Dua permintaan 40 dari 60 memberi 200 dan 409. Percobaan ulang pesanan kedua dengan revisi baru memberi 422. Beras 10.000 g menjadi 6.000 g. Satu reservasi kapasitas dan stok, tugas, tagihan dan audit konfirmasi | Lulus lokal. Konkurensi beberapa koneksi PostgreSQL terkelola belum diuji | V2, V8, V15 |
| Express GET B/reports, GET B/orders/:orderId/history, POST B/simulate | Hak laporan diuji sebelum, selama dan setelah izin keuangan. Riwayat tanpa keuangan hanya menampilkan kejadian. Izin seluruh kombinasi simulasi dan riwayat perlu uji staging | Lulus lokal untuk laporan, sisanya belum diuji menyeluruh | V8 |
| Express GET/POST B/invites, POST B/invites/revoke, POST /api/invites/accept | Pemilik mengatur undangan. Token acak disimpan sebagai digest, masa 24 jam, email dan peran terikat usaha. Konsumsi dan keanggotaan dalam transaksi. Uji salah email, kedaluwarsa, pencabutan, dua penerimaan, pakai ulang. Batas bersama 10/menit/pengguna | Lulus lokal, respons 429 diuji dengan batas diturunkan | V2, V6, V8 |
| Express B/media/:kind/:ref, Supabase Storage /storage/v1/object/* | GET menu untuk dapur, POST menu dengan izin menu, bukti untuk keuangan. PUT/DELETE bukti khusus pemilik. Ubah dan hapus menu lewat jalur media ditutup. Batas 40/menit/pengguna. JPEG, PNG, WebP dicek MIME, decode Sharp, satu frame, 10 MB dan 16 MP, dikodekan ulang ke WebP maksimal 1 MB. Nama acak. URL sementara foto 300 detik, bukti 60 detik | Lulus lokal dengan Storage simulasi. Unduh, penolakan dan kedaluwarsa pada layanan asli belum diuji | V5, V8 |
| PostgreSQL, Supabase Data API /rest/v1, RPC | Aplikasi memakai Express dan transaksi SQL. Tidak ada pemanggilan Data API/RPC langsung dari browser. Di skema simulasi, 34 tabel aplikasi publik dan 2 privat memakai RLS. Untuk anon dan authenticated, grants baca/tulis ditutup kecuali SELECT WorkspaceSignal bagi anggota aktif. Tidak ditemukan view aplikasi pada skema uji. Relasi lintas usaha ditolak. Fungsi publik internal invoker dan hak eksekusi dicabut. Helper member_of definer dengan search_path kosong memeriksa auth.uid() | Lulus lokal, grants dan objek tambahan proyek tujuan belum diuji | V8, V13 |
| Supabase Realtime /realtime/v1/websocket | Perubahan WorkspaceSignal memicu pembacaan ulang API. Uji SQL membedakan A, B dan anggota nonaktif. Dua konteks Edge menerima sinyal simulasi, foto tampil. Polling cadangan 30 detik | Lulus lokal, isolasi WebSocket terkelola belum diuji | V4, V8 |
| Supabase Storage, bucket pawon-menu dan pawon-proofs | Bucket privat. Kebijakan restrictive FOR ALL dengan USING dan WITH CHECK menutup akses langsung kedua peran web. Operasi server setelah otorisasi. Pemulihan otomatis objek pada kegagalan bersifat upaya terbaik | Lulus lokal pada skema dan adaptor simulasi. Rekonsiliasi objek yatim di staging belum diuji | V5, V8 |
| Vercel, proxy API, TLS dan CSP | HSTS, nosniff, Referrer-Policy, Permissions-Policy, CSP Report-Only. Pembatasan frame, script, koneksi, formulir dan objek. Header diperiksa di lokal. Belum ada kolektor laporan, pemantauan lewat konsol browser | Menunggu konfigurasi dashboard. TLS jaringan, WAF dan tidak adanya pelanggaran CSP belum diuji | V3, V12, V13 |
| Express dan database privat | Jurnal append-only untuk izin, undangan, media, konfirmasi, stok dan pembayaran. Log operasional hanya metode, pola rute, status dan kategori. Ambang per proses. Tidak mencatat header, isi permintaan, URL bertanda tangan atau kode | Lulus lokal untuk jurnal dan contoh log. Pengiriman peringatan belum diuji | V16 |
| CI dan hasil build | Workflow security.yml menjalankan instalasi dari lockfile, lint, build, uji lokal, pemeriksaan pola rahasia dan pemeriksaan dependensi. Pemindaian lokal mengecualikan file privat dan riwayat Git. Di CI daftar file berasal dari git ls-files | CI dan audit dependensi di GitHub belum diuji | V13, V15 |

Tidak ada Edge Function PAWON yang dipanggil kode ini. Firewall Vercel hanya berlaku pada permintaan yang melewati Vercel. Auth, Realtime dan URL unduhan Supabase memerlukan kontrol layanan masing-masing. Rujukan [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage](https://supabase.com/docs/guides/storage/security/access-control) dan [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes).

## Keputusan hak akses

| Aksi | Pemilik | Admin | Pekerja |
|---|---|---|---|
| Pesanan, pelanggan operasional, baca menu dan resep, stok, belanja, pengemasan dan kirim | Ya | Ya | Tidak |
| Buat menu tanpa harga, unggah foto menu, ubah resep dan menu harian | Ya | Jika menu | Tidak |
| Buat menu berharga, simpan harga dan patokan, lengkapi produk estimasi | Ya | Jika menu dan finance | Tidak |
| Lihat harga, penawaran keuangan, laporan, pembayaran dan baca/tambah bukti | Ya | Jika finance | Tidak |
| Alat perhitungan dapur | Ya | Jika tools | Tidak |
| Konfirmasi rutin yang memenuhi aturan | Ya | Jika confirm | Tidak |
| Keanggotaan, peran, pemberian izin, pengaturan usaha, ubah/hapus bukti | Ya | Tidak | Tidak |
| Tugas, produksi, kendala dan preferensi | Sesuai penugasan dan aksi | Sesuai penugasan dan aksi | Hanya tugas dan data yang diperlukan |
| Aksi yang tidak ditetapkan dan override | Ditutup | Ditutup | Ditutup |

Opsi Admin berlaku bagi kelompok Admin di satu usaha. Perubahan peran anggota individual hanya antara Admin dan Pekerja. Penugasan memakai nama unik per usaha pada model saat ini. Teks bebas pada nama pesanan dan tugas masih dapat memuat informasi yang ditulis operator. Jangan isi dengan data pribadi yang tidak perlu. Pembatasan permintaan Express memakai memori tiap proses. Untuk beberapa replika, siapkan penghitung bersama atau gerbang tepercaya sebelum membuka trafik publik.

## Bukti yang dapat ditinjau

- [Kontrol database dan pemeriksaan peluncuran](../backend/test/rls.test.js), [identitas Auth](../backend/test/identity.test.js), [transaksi dan isolasi](../backend/test/security.test.js).
- [Akses awal](../frontend/e2e/first-launch.spec.js), [uji akun dan media](../frontend/e2e/account.fixture.spec.js), [izin halaman](../frontend/e2e/roleFixture.js), [responsivitas](../frontend/e2e/responsive.spec.js).
- [Migrasi keamanan](../backend/prisma/migrations/202612130005_security/migration.sql), [pemeriksa statis](../scripts/release-check.mjs), [workflow CI](../.github/workflows/security.yml). PostgreSQL lokal memakai PGlite yang menserialkan eksekusi. Pengujian dua permintaan bersamaan tidak membuktikan perilaku dua koneksi independen pada database tujuan.
