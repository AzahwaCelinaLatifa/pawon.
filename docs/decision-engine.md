# Cara PAWON memeriksa pesanan

Mulai dari [evaluateOrder](../frontend/src/features/workspace/decision.js). [Pemeriksaan cepat dan panel](../frontend/src/features/workspace/CheckPanel.jsx), [alternatif](../frontend/src/features/workspace/planning.js) dan [penawaran](../frontend/src/features/workspace/orderReview.js) menggunakan fungsi ini. [Server](../backend/src/operations.js) memvalidasi masukan dan pelaksana. Hanya perintah yang diizinkan mengubah data.

## Aturan keputusan

Urutan status dari yang paling membatasi adalah **Data belum lengkap**, **Tidak direkomendasikan**, **Perlu penyesuaian**, lalu **Siap diterima**. Semua masalah tetap terlihat. Kekurangan data kritis atau hambatan fisik menahan penawaran dan konfirmasi. Margin positif di bawah target merupakan peringatan. Tidak ada skor rata-rata. Hanya pengguna dengan izin konfirmasi yang dapat menyatakan bahwa pelanggan sudah setuju.

| Indikator | Sumber dan rumus | Jika bermasalah |
| --- | --- | --- |
| Bahan | Hasil produksi × takaran per unit × (1 + cadangan/100) ÷ (rendemen/100). Gabungkan bahan yang sama setelah variasi. Bandingkan dengan stok bebas. | Kurangi jumlah, revisi komposisi dengan satuan yang sama atau terima belanja. |
| Alat | Batch = pembulatan ke atas hasil produksi ÷ kapasitas satu alat. Putaran = pembulatan ke atas batch ÷ alat paralel. Waktu proses = putaran × menit per batch. | Cocokkan jumlah nama alat unik dan periksa pemakaian bersamaan. |
| Tenaga | Pelaksana aktif dari usaha yang sama. Dua interval bentrok bila awal A lebih kecil dari akhir B dan akhir A lebih besar dari awal B. | Pilih orang lain atau jadwal berikut. Pergantian tepat saat slot sebelumnya selesai diizinkan. |
| Waktu | Slot mencakup produksi dan kemas. Sisa sebelum tenggat mencakup perjalanan dan cadangan. Periksa jam kerja, tanggal penyerahan dan masa penawaran bila diisi. | Ubah awal, akhir, atau tenggat dalam WIB. |
| Beban | Beban setiap produk = hasil yang dijadwalkan ÷ kapasitas per hari produk itu. Jumlah fraksi hari dan cadangan dikonversi ke satuan calon pesanan lalu dibulatkan ke atas. Cadangan harian berkurang oleh pesanan harian dan dilepas sesudah jam tutup. | Isi batas harian jika satuannya berbeda, coba jumlah lain atau pindahkan hari. |
| Modal | Kas bebas = kas awal + kas masuk − kas keluar − alokasi pesanan − utang bahan − pengeluaran terjadwal. Kebutuhan baru = belanja yang kurang + biaya selain bahan − alokasi alat nonkas. | Tambahan DP maksimal sebesar kekurangan dana atau sisa harga yang belum dibayar, mana yang lebih kecil. |
| Biaya dan harga | Biaya bahan memakai harga rata-rata stok dan resep terkini. HPP pesanan = bahan + biaya tambahan. Nilai penawaran = harga produk × jumlah yang dijual. | Periksa harga dan DP. Harga, versi atau takaran yang berubah memerlukan penawaran baru. |
| Keuntungan | Laba = nilai penawaran − HPP. Margin = laba ÷ penjualan × 100%. | Laba nol atau negatif menahan penawaran. Tinjau margin yang lebih rendah dari target. |

## Contoh yang bisa dihitung ulang

Enam loyang membutuhkan 100 g cokelat per loyang dengan harga Rp100/g. Biaya bahan Rp60.000 dan biaya tambahan Rp6.000. Pada harga Rp20.000 per loyang, nilai pesanan Rp120.000, laba Rp54.000 dan margin 45%. Oven memuat dua loyang per 25 menit. Tiga putaran dan 10 menit mengemas membutuhkan 85 menit. Slot 90 menit cukup untuk produksi. Sisakan juga waktu penyerahan.

Bila kas Rp10.000 dan utang bahan Rp8.000, kas bebas Rp2.000. Jika Rp2.000 dari biaya tambahan adalah alokasi alat, pengeluaran baru tinggal Rp4.000. Usulkan tambahan DP Rp2.000. Simulasi hanya menambah penerimaan pada salinan data. Kas aktual menunggu pembayaran benar-benar diterima.

## Pilihan dan batas

- Pengurangan jumlah memperhitungkan stok dan pembulatan batch. Pencarian tanggal melihat hingga 14 hari berikutnya dengan jam yang sama. Setiap pilihan diperiksa ulang sehingga masalah lain tetap terlihat.
- Pembelian simulasi mengasumsikan stok tiba sebelum produksi dengan harga tercatat. Waktu tunggu pemasok perlu dipastikan. Simulasi DP dan harga menampilkan perbandingan dan membuka pencatatan. Jumlah atau tanggal yang disetujui pengguna baru mengganti draf setelah disimpan.
- Patokan berisi jam, alat, pelaksana, kapasitas, durasi dan biaya contoh. Biaya patokan dinormalisasi menurut jumlah produk. Periksa kembali biaya tetap serta alat sebelum menawar. Satu pelaksana dan alat paralel digunakan per jendela produksi. Belum ada penjadwalan banyak proses dengan kalender cuti terpisah.
- Server mengunci revisi usaha, memeriksa ulang stok, anggota dan penawaran. Satu operasi konfirmasi menghasilkan alokasi, tugas dan tagihan. Lihat [skenario pengujian](testing.md).
