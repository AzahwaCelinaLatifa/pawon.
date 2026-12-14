# Matriks fitur PAWON v2.2

## Persiapan publik · 13 Desember 2026

| Cakupan | Perilaku saat ini |
|---|---|
| Akses awal | /ruang-usaha memeriksa akun. Hanya /demo menawarkan pilihan contoh. Data latihan berada di sessionStorage per tab. |
| Akun kosong dan undangan | Pemilik memulai usaha tanpa data contoh. Anggota tim dapat mendaftar lewat undangan dan kembali langsung ke formulir kode. |
| Peran, transaksi dan media | [Matriks hak serta status per endpoint](SECURITY.md). Perubahan server menunggu migrasi 0005 di lingkungan tujuan. |
| Peluncuran | [Pemeriksaan database kosong](../backend/checks/first-launch.sql), pemeriksaan bucket saat startup produksi dan build rilis dengan konfigurasi wajib. [Prosedur operator](RELEASE.md). |
| Tampilan | Frame 1:99 dan 24:3455 untuk masuk, 23:1446 dan 24:3461 untuk demo. Tautan eksplisit ke demo ditambahkan pada layar masuk. Konten contoh dari 6:988 dan 24:3460 tidak dipakai pada pemilih akun asli. |

Inventaris FIGMA_FRAMES.csv mencakup 299 frame mobile, 299 desktop, 20 overlay dan 58 frame pendukung. Rute menunjukkan lokasi awal pemeriksaan. Kolom label membandingkan teks layer dengan literal di seluruh kode frontend. Data pesanan dinamis, teks contoh, posisi, warna, aset dan transisi memerlukan pemeriksaan di tampilan yang sesuai.

Pada F11, penerimaan mencatat pergerakan stok. Pembelian tunai mencatat pengeluaran saat diterima, sedangkan pembelian kredit dapat dilunasi kemudian. Koreksi fisik menjaga alokasi bahan. Pada F14, petugas dapat mencatat pemakaian bahan, hasil produksi susulan, masalah pengiriman dan penyelesaiannya. Pada F18, status baca tersimpan per peran demo.

| Modul | Alur utama dan kriteria penerimaan | Keterkaitan |
| --- | --- | --- |
| F01 | Landing, masuk, daftar dan undangan. Verifikasi identitas, masa berlaku, dan penggunaan tunggal token. | F02, F13 |
| F02 | Buat usaha dan atur mode, kapasitas dasar dan data awal. Mode mandiri dapat dilanjutkan tanpa undangan. | F03, F08, F13 |
| F03 | Beranda mengikuti mode dan peran, dengan aktivitas dan tanggal WIB. | F04, F08, F12, F13, F18 |
| F04 | Kelola pelanggan, langganan, pesanan dan perubahan status. Konfirmasi pembatalan. | F06, F09, F12, F15 |
| F05 | Cari menu dan resep, susun menu satuan atau paket, unggah foto, kelola variasi dan komponen, lihat takaran serta simpan langkah, alat dan waktu per versi. | F06, F07, F11, F15 |
| F06 | Susun komponen menu harian secara fleksibel dan kaitkan pesanan individual. | F04, F05, F07 |
| F07 | Skala resep, konversi satuan, bandingkan stok, hitung biaya dan biaya per porsi. | F05, F06, F09, F11, F15 |
| F08 | Hitung kapasitas berdasarkan jadwal, tenaga, alat dan jumlah porsi. | F02, F09, F10, F12 |
| F09 | Tampilkan alasan dan alternatif berdasarkan kapasitas, bahan, modal, tenggat dan laba. Terima pesanan melalui keputusan eksplisit. | F04, F07, F08, F10, F11, F15 |
| F10 | Coba alternatif porsi, jadwal dan penawaran. Terapkan hanya setelah persetujuan. | F04, F08, F09 |
| F11 | Catat persediaan dan susun daftar belanja dari kekurangan bahan. | F05, F07, F09 |
| F12 | Kelola kalender dan jadwal produksi WIB termasuk lintas tanggal. | F04, F08, F13, F14 |
| F13 | Kelola anggota, izin dan tugas. Admin memperoleh izin tambahan melalui pemberian eksplisit. | F01, F02, F12, F14 |
| F14 | Catat progres produksi, pengemasan dan serah terima menurut pesanan. | F04, F12, F13 |
| F15 | Catat pembayaran, biaya dan harga. Hitung margin dari harga jual dan simpan pilihan dengan persetujuan. | F04, F07, F09, F17 |
| F16 | Tinjau hasil ekstraksi pesan WhatsApp sebelum membuat data pesanan. | F04, F06 |
| F17 | Sajikan analisis usaha dari data transaksi dan operasional sesuai izin. | F04, F12, F15 |
| F18 | Tampilkan notifikasi terkait aktivitas dan izin pengguna. | F04, F11, F12, F13, F15 |
| F19 | Kelola akun, usaha, pengaturan, bantuan dan aksesibilitas. | F01, F02, F13 |

## Integrasi server lokal per 12 Desember 2026

| Cakupan | Implementasi |
| --- | --- |
| Akses dan pemulihan | Tampilan masuk, daftar, formulir pemulihan, konfirmasi email pemulihan dan sandi baru. PKCE diuji dengan tautan yang dibuka di tab lain pada profil browser yang sama. Pengulangan sandi wajib sebelum simpan. Petunjuk pendaftaran lokal menjelaskan cara masuk di laptop setelah konfirmasi di HP. Pemilih ruang usaha menyediakan tautan untuk mengatur sandi. |
| Undangan | Pratinjau pekerja dan admin serta undangan tidak berlaku. Undangan asli memakai email dan kode dari pemilik. Tautan penerimaan membuka formulir kode setelah masuk. |
| Akun dan usaha | Supabase Auth, daftar ruang usaha, pembuatan, profil, onboarding empat tahap, pengaturan dan muat ulang sesi |
| Tim | Peran pemilik, admin dan pekerja, izin admin, undangan sekali pakai, pencabutan, nonaktif dan tinjauan perpindahan ke Mandiri |
| Pesanan | Pelanggan, draf, revisi, simulasi server, penawaran, konfirmasi, reservasi atomik dan pembatalan |
| Dapur | Menu, resep berversi, bahan, belanja, koreksi, jadwal, tugas, hasil produksi, pengemasan, kendala dan serah terima |
| Keuangan | Kas, DP, pembayaran, alokasi, pengembalian dana, harga, utang pembelian dan laporan |
| Preferensi | Status baca dan ukuran tulisan per anggota, terpisah dari data lokal demo |
| Database | 34 tabel PostgreSQL dengan RLS, relasi per usaha, migrasi data lama dan cadangan lokal otomatis sebelum konversi |
| Riwayat | API riwayat pesanan, keputusan dan simulasi dengan maksimal delapan skenario per simulasi. Akses mengikuti izin pesanan dan keuangan |
| Cloud | Empat migrasi terpasang di Supabase. Unggah WebP ke bucket privat dan pemuatan menu di dua sesi akun nyata berhasil. Foto tetap tampil setelah halaman dimuat ulang. Sinyal WorkspaceSignal dan coba ulang tanpa duplikasi diuji secara terpisah dengan simulasi. |

Rincian batas pengujian terdapat di [hasil pengujian](TEST_REPORT.md).
