# Pemeriksaan penerimaan v2.2

| Kode | Bukti di frontend | Sisa pemeriksaan |
| --- | --- | --- |
| T01 | Tes browser draf → penawaran → persetujuan → reservasi → tagihan dan pembayaran. Unit test memeriksa stok dan pembuatan tugas sekali. | Transaksi penyimpanan server. |
| T02 | Tes sisa kapasitas, cadangan dan bentrokan alat/tenaga. Halaman memberi opsi menyesuaikan porsi atau mencari tanggal berikutnya. | Pembatasan lengkap per fase dan per alat dari data sumber daya usaha. |
| T03 | Mode Mandiri tersedia pada pengaturan. Demo pemilik dapat membuat pesanan tanpa undangan. | Uji lengkap dari registrasi akun nyata. |
| T04 | Tes browser bahan belum masuk sebelum diterima dan unit test harga rata-rata. | Riwayat koreksi dan kewajiban pembelian penuh. |
| T05 | Unit test resep dan biaya belum lengkap. | Skenario data yang hilang pada seluruh formulir dan tampilan. Versi resep baru menjaga takaran lama untuk riwayat. |
| T06 | Unit test pembatalan dan pembuatan draf revisi, pelepasan bahan serta riwayat. | Perubahan setelah produksi dimulai. |
| T07 | Konfirmasi menolak status yang berubah, pemeriksaan ulang bentrokan, dan pengujian bahwa konfirmasi gabungan gagal tanpa menulis sebagian. Web Locks mengatur perubahan antartab. | Konfirmasi serentak dari beberapa perangkat melalui database. |
| T08 | Unit test DP, refund, piutang, alokasi dan penolakan pembayaran berlebih. Tes browser mencatat DP. | Uji retry lintas perangkat dan alokasi lintas usaha. |
| T09 | Variasi bahan, menu harian, metode pemenuhan dan tagihan kolektif. Tes browser memastikan variasi diterapkan pada biaya penawaran. | Rekap penyesuaian lintas pesanan dan pengelompokan rute pengiriman. Checklist per penerima sudah memiliki tes jumlah dan kelengkapan. |
| T10 | Tes browser akses pekerja dan pemberian/pencabutan izin keuangan admin demo. | Isolasi data server antar-usaha dan validasi undangan akun yang diundang. |
| T11 | Pemeriksaan rute operasional di 320–1920 px, navigasi keyboard dasar dan preferensi gerak minimum. | Uji pembaca layar, zoom 200% dengan semua dialog terbuka, dan uji pengguna lansia. |
| T12 | Unit test cadangan lokal, versi berkas dan ID ganda. Perubahan lokal menampilkan kegagalan penyimpanan jika terjadi. | Putus koneksi saat transaksi terhubung ke server. |
| T13 | Unit test arus kas, piutang, pembayaran di luar periode dan refund. | Rekonsiliasi terhadap transaksi usaha nyata. |


