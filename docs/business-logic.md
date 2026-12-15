# Perhitungan usaha

[Aturan pemeriksaan](decision-engine.md) · [Kas dan laba](../frontend/src/features/workspace/economics.js) · [Pembayaran](../frontend/src/features/workspace/invoices.js)

- Harga impas adalah biaya per produk. Harga minimum = pembulatan ke atas HPP × 100 ÷ (100 − target margin). Bulatkan kembali ke kelipatan pilihan. Pada HPP Rp10.000, margin 20% memerlukan harga Rp12.500. Markup terhadap HPP adalah 25%.
- Harga katalog dapat berubah. Nilai tagihan pesanan yang dikonfirmasi tetap mengikuti kesepakatan. Penawaran terbuka diperiksa kembali.
- Stok fisik = stok bebas + alokasi yang belum dipakai. Setelah konfirmasi, seluruh bahan sudah disisihkan. Daftar belanja membandingkan rencana draf dan penawaran dengan sisa bebas sehingga bahan yang dicadangkan tidak dihitung dua kali. Pembelian tunai menaikkan stok dan mencatat pembayaran saat diterima. Pembelian kredit menambah utang sampai dilunasi.
- Harga rata-rata baru = (stok fisik lama × harga lama + jumlah beli × harga beli) ÷ stok fisik baru. Koreksi tidak boleh mengurangi stok di bawah alokasi. Gunakan alasan bahan rusak atau terbuang untuk mencatat pengurangan.
- Biaya produksi memakai harga bahan saat produksi. Perubahan biaya karena pemakaian = (jumlah terpakai − takaran awal) × harga awal. Perubahan karena harga = jumlah terpakai × (harga saat produksi − harga awal) per batch. Penjumlahan kedua komponen menjelaskan perubahan biaya bahan tanpa menduplikasi belanja.
- **Keuangan → Catat pengeluaran** mengaitkan kas keluar selain bahan ke pesanan terkonfirmasi. **Analisis usaha → Keuntungan per pesanan** menerima total biaya aktual di luar bahan setelah penyerahan, termasuk biaya yang sudah dibayar. Menutup biaya tidak membukukan kas kedua kali. Alokasi alat dicatat sebagai biaya nonkas.
- Pendapatan pada panel laba mengikuti nilai kesepakatan saat pesanan berstatus Diserahkan. Filter memakai tanggal penyerahan pesanan. Piutang adalah sisa tagihan setelah pembayaran bersih. Refund pembayaran membuka kembali piutang. Belum ada potongan pendapatan setelah penyerahan atau jurnal retur terpisah.
- Laba aktual dihitung per pesanan yang sudah diserahkan dan memiliki riwayat harga pemakaian serta biaya lengkap. Pengeluaran umum belum dialokasikan otomatis ke pesanan. Estimasi pesanan terkonfirmasi dan arus kas dilaporkan terpisah.
- Batalkan sebelum produksi setelah menyelesaikan refund. Bahan yang belum dipakai dikembalikan, tugas dibatalkan dan pengeluaran terkait tetap tercatat. Perubahan pesanan terkonfirmasi memerlukan draf revisi baru.
