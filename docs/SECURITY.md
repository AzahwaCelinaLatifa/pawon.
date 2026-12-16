## Keamanan Sistem

PAWON menerapkan pendekatan *Security by Design* dengan mengintegrasikan mekanisme keamanan pada lapisan frontend, backend, database, dan infrastruktur cloud. Pengelolaan keamanan mencakup perlindungan identitas pengguna, pembatasan hak akses, isolasi data antarusaha, serta penjagaan integritas transaksi operasional.

### Authentication & Authorization

- Autentikasi pengguna melalui Supabase Auth.
- Verifikasi alamat email saat pendaftaran akun.
- Pemulihan kata sandi melalui email.
- Pengelolaan sesi autentikasi pengguna.
- Penerapan Role-Based Access Control (RBAC).
- Pengaturan hak akses berdasarkan peran Pemilik, Admin, dan Pekerja.
- Pemeriksaan kewenangan pengguna pada sisi backend.
- Undangan anggota tim dengan batas waktu penggunaan.

### Data Protection & Privacy

- Penerapan Row Level Security (RLS) pada database.
- Isolasi data berdasarkan ruang usaha (*Multi-Tenant Data Isolation*).
- Pembatasan akses informasi pelanggan dan transaksi keuangan.
- Penyimpanan berkas menggunakan private storage.
- Penggunaan signed URLs dengan masa berlaku terbatas.
- Validasi format, ukuran, dan isi berkas unggahan.
- Pemisahan kredensial server dari kode frontend.

### Transaction & Data Integrity

- Penggunaan transaksi database untuk menjaga konsistensi data.
- Validasi aturan bisnis pada sisi server.
- Pengendalian transaksi yang berlangsung secara bersamaan.
- Pencegahan duplikasi operasi melalui mekanisme idempotensi.
- Pengelolaan reservasi stok berdasarkan pesanan terkonfirmasi.
- Pencatatan aktivitas sensitif melalui audit log.

### Application & Infrastructure Security

- Enkripsi komunikasi menggunakan HTTPS/TLS.
- Penerapan HTTP Strict Transport Security (HSTS).
- Integrasi Cloudflare Turnstile pada alur autentikasi.
- Pembatasan frekuensi permintaan API melalui rate limiting.
- Pemantauan kebijakan Content Security Policy (CSP) dalam mode Report-Only.
- Pengelolaan kredensial melalui environment variables.
- Penyimpanan konfigurasi sensitif melalui Vercel Sensitive Environment Variables.
- Pemeriksaan dependensi dan kualitas kode melalui GitHub Actions.

### Security Overview

| Security Layer | Implementation |
|---|---|
| Authentication | Supabase Auth |
| Email Verification | Email Confirmation |
| Session Management | Supabase Session Management |
| Authorization | Role-Based Access Control (RBAC) |
| Database Security | Row Level Security (RLS) |
| Data Isolation | Multi-Tenant Architecture |
| Data Validation | Zod & Server-Side Validation |
| Transaction Integrity | PostgreSQL Transactions |
| File Protection | Private Storage & Signed URLs |
| Bot Protection | Cloudflare Turnstile Integration |
| Request Limiting | Express Rate Limit |
| Transport Security | HTTPS/TLS & HSTS |
| Browser Security | CSP Report-Only & Security Headers |
| Secret Management | Vercel Sensitive Environment Variables |
| Activity Monitoring | Audit Logging |
| Continuous Integration | GitHub Actions |

PAWON menggunakan prinsip *Least Privilege* dalam pengelolaan hak akses, sehingga setiap pengguna memperoleh kewenangan sesuai dengan peran dan tanggung jawabnya. Operasi yang berkaitan dengan data usaha, transaksi keuangan, dan pengelolaan anggota melalui proses validasi dan otorisasi pada sisi server.

Pengembangan keamanan sistem mengacu pada praktik yang relevan dalam **OWASP Application Security Verification Standard (ASVS)** sebagai pedoman pengelolaan autentikasi, otorisasi, validasi data, dan perlindungan informasi.

Dokumentasi implementasi dan hasil evaluasi keamanan dapat dilihat pada [Security Documentation](docs/SECURITY.md).
