# PAWON

**Persiapan peluncuran pertama** · [Keamanan dan hasil verifikasi](docs/SECURITY.md) · [Prosedur rilis bersih](docs/RELEASE.md) · [Laporan uji lokal](docs/TEST_REPORT.md)

Pilih **Masuk → Jelajahi mode demo** untuk mencoba peran tanpa akun. Perubahan demo berlaku pada tab tersebut sampai keluar. Pengguna terverifikasi hanya melihat keanggotaan aktif. Rilis publik menunggu uji staging, proyek produksi kosong dan konfigurasi hosting. Jangan menerapkan migrasi atau menjalankan server dengan kredensial proyek lama untuk tes ini.

**Dapur tertata, usaha berdaya.** PAWON membantu usaha kuliner berbasis pesanan mengecek kapasitas, menyiapkan modal dan menjaga keuntungan. Gunakan untuk nasi kotak, kue, roti, snack box, minuman, atau produk beku sesuai pesanan.

Untuk mencoba, buka **Masuk → Jelajahi mode demo → Pemilik → Cek kemampuan dapur**. Masukkan 200 porsi dan buka **Bandingkan pilihan**. Data simulasi tetap terpisah sampai Anda membuat draf dan menyetujui penawaran.

[Catatan produk](docs/product-refinement.md) · [Peta fitur](docs/feature-map.md) · [Aturan keputusan](docs/decision-engine.md) · [Keuangan](docs/business-logic.md) · [Database](docs/database.md) · [Hasil tes](docs/testing.md)

Aplikasi React berada di `frontend`. REST API Express, skema Prisma, migrasi PostgreSQL dan pengujian server berada di `backend`.

## Jalankan di laptop

Gunakan Node.js 24. Dari folder PAWON, jalankan `npm run setup` sekali untuk instalasi baru. Jika dependensi sudah ada, jalankan langsung perintah berikut.

```powershell
Set-Location "$HOME\Downloads\PAWON"
npm run dev
```

Jika `backend/.env` berisi `DATABASE_URL` ke Supabase yang belum memiliki skema PAWON, gunakan `npm run dev:local` untuk menjalankan database lokal PGlite tanpa mengubah file `.env`. Data lokal tersimpan di `backend/.postgres` dan terpisah dari database cloud.

Buka [PAWON](http://127.0.0.1:5173/) dan [kesehatan API](http://127.0.0.1:5173/api/health). Tekan Ctrl+C pada terminal yang menjalankan aplikasi untuk menghentikan kedua layanan. Hanya satu proses yang boleh membuka database lokal dalam satu waktu.

- [Masuk](http://127.0.0.1:5173/masuk) menggunakan Supabase Auth. Setelah verifikasi, buat ruang usaha atau masukkan kode undangan dari pemilik. Server memeriksa keanggotaan sebelum mengirim data.
- [Coba peran](http://127.0.0.1:5173/demo) untuk melihat contoh Pemilik, Admin, dan Pekerja. Data demo disimpan terpisah di browser.
- Saat mulai, server memeriksa 34 tabel PAWON dan kebijakan akses baris. Sebelum memindahkan data lokal lama ke tabel baru, server menyimpan cadangan di `backend/.backups`. Versi skema terlihat di [kesehatan API](http://127.0.0.1:5173/api/health).
- [Cara mengonfigurasi server](backend/README.md) menjelaskan database lokal, koneksi PostgreSQL cloud, Storage, dan Realtime.
- [Hasil pengujian](docs/TEST_REPORT.md), [matriks fitur](docs/FEATURE_MATRIX.md), dan [kontrak API](docs/API_CONTRACT.md) memuat cakupan dan batas verifikasi.

## Verifikasi lokal

```powershell
npm test
npm run lint --prefix frontend
npm run build
npm run test:e2e --prefix frontend
$env:PAWON_AUTH_FIXTURE='1'
$env:PAWON_TEST_PORT='4197'
npm run test:e2e --prefix frontend -- --workers=1
```

Playwright menggunakan Microsoft Edge dan memisahkan konfigurasi tes dari proyek Supabase yang sesungguhnya.
