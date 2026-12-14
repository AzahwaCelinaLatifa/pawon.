# Status PAWON

## Yang tersedia di frontend

| Modul | Alur |
| --- | --- |
| F01 | Landing, panduan, formulir akun, adaptor Supabase untuk daftar, login, verifikasi dan pemulihan, serta undangan lokal demo yang dapat dicabut dan dipakai sekali. |
| F02–F03 | Pengaturan bertahap dengan draf per tab, mode Mandiri/Tim, beranda sederhana/lengkap, akses peran dan tanggal WIB. |
| F04–F06 | Pelanggan, draf harian/khusus, revisi dengan riwayat, variasi bahan, penanggung tagihan, menu dan resep berversi dengan foto, salinan menu harian dan teks WhatsApp. |
| F07–F10 | Kalkulator bahan, konversi g/kg dan ml/l, yield, buffer dan batch, simulasi alternatif, cadangan harian dan cutoff WIB, penawaran dengan masa berlaku, pemeriksaan slot, konfirmasi gabungan, serta reservasi yang dihitung pada tanggal mulai produksi. |
| F11–F14 | Belanja berdasarkan kekurangan, penerimaan bahan, biaya rata-rata, kalender produksi, izin admin demo, laporan kendala, pengemasan dengan checklist per penerima, pengiriman, pengambilan sendiri dan serah terima. |
| F15–F16 | Saran margin, tagihan, DP, cicilan, pelunasan, refund, alokasi pembayaran kolektif, dan tinjau hasil ekstraksi pesan sebelum membuat draf. |
| F17–F19 | Grafik dan rekonsiliasi kas, piutang per periode, menu terlaris, notifikasi dalam aplikasi, pengaturan usaha, cadangan dan pemulihan data demo. |

## Verifikasi yang tersisa

- API lokal sudah menangani autentikasi melalui Supabase, keanggotaan, undangan, transaksi dan laporan. Skenario akun menggunakan respons autentikasi simulasi. Verifikasi email di HP dan proses masuk di laptop berhasil untuk akun uji pengganti. Pengalihan ke alamat lokal hanya bekerja pada laptop yang menjalankan PAWON. Uji unggah foto dan sinkronisasi antarsesi pengguna nyata masih terbuka.
- Pesanan terkonfirmasi dapat dibuatkan draf revisi sebelum produksi dan setelah saldo pembayaran direkonsiliasi. Untuk pesanan yang sedang diproduksi, perubahan masih membutuhkan penyelesaian manual. Penggabungan rute pengiriman dan batch bertahap masih menggunakan alur dasar. Skenario v2.2 bergantung pada data operasional yang dimasukkan pengguna.
- Audit kesetaraan setiap frame desktop, mobile dan state prototipe Figma masih tertunda. Pemeriksaan uji pengguna akhir, pembaca layar dan penerimaan seluruh ketentuan T01–T13 juga masih tertunda.



## Verifikasi tambahan per 12 Desember 2026

Inventaris seluruh frame tingkat atas dan lokasi alur tersedia di FIGMA_FRAMES.csv. Referensi desain dan interaksi untuk pengiriman, koreksi stok, pembelian, notifikasi, tampilan nyaman, bantuan dan hasil memasak diperiksa. Pemeriksaan visual per state, khususnya kombinasi peran serta tata letak desktop, masih terbuka.

Pada pengujian lokal, registrasi, verifikasi PKCE, masuk, keluar dan pemulihan sandi telah melewati SDK. Endpoint pengaturan Supabase Auth merespons. Dua callback lokal terdaftar untuk alur pendaftaran dan pemulihan. Pengujian simulasi mencakup pembukaan email di tab kedua dalam profil browser yang sama. Skenario akun dapat diulang dengan PAWON_AUTH_FIXTURE=1 dan PAWON_TEST_PORT=4197 saat menjalankan npm run test:e2e.

## Database operasional

Migrasi 202612120003_operational sudah diterapkan pada database lokal di laptop setelah membuat cadangan. API berjalan dengan 34 tabel. Uji mencakup simulasi, riwayat dan keputusan pesanan, penanganan bentrok, migrasi dan pemulihan. Lihat [pemetaan tabel](../backend/README.md) dan [hasil pengujian](TEST_REPORT.md). Keempat migrasi Prisma sudah diterapkan pada Supabase PAWON. API telah dialihkan ke cloud dan uji tulis serta baca ulang berhasil. Sebelum pengalihan, PGlite tidak memuat usaha atau pesanan.

## Backend dan visual

Aplikasi dan API berjalan dari folder induk melalui npm run dev. Dengan konfigurasi laptop saat ini, API menggunakan PostgreSQL Supabase. PostgreSQL tersemat tersedia untuk pengembangan tanpa DATABASE_URL. Panduan koneksi database cloud berada di [README backend](../backend/README.md). Alur akun baru menyimpan pengaturan, memuat ulang ruang usaha, mengubah profil lalu keluar dalam tes integrasi Edge.

Perbandingan tambahan mencakup beranda enam variasi peran dan mode, pemilih ruang, pratinjau, menu lainnya, pengaturan, profil pemilik, dan empat langkah onboarding pada 390 dan 1440 px. Tangkapan frontend lokal tersedia di [galeri](visual/index.html). Tampilan dengan data berbeda akan memiliki jadwal dan panjang teks yang berbeda.
