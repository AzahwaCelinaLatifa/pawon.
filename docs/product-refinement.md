# PAWON untuk kegiatan usaha sehari-hari

15 Desember 2026 · [Peta fitur F01 sampai F19](feature-map.md) · [Peta antarmuka](page-map.md) · [Bukti uji](testing.md) · [Persiapan rilis](RELEASE.md)

## Masalah yang ditemukan

Pada alur semula, pemilik perlu membuka beberapa alat untuk menjawab pertanyaan pelanggan tentang jumlah, waktu dan harga. Istilah porsi membuat kapasitas toko roti sulit dibaca. Persiapan usaha menuntut banyak keputusan sekaligus. Ringkasan kas dan biaya perkiraan saja belum cukup untuk menjelaskan selisih keuntungan sesudah produksi. Temuan ini berasal dari audit kode dan alur aplikasi. Pengukuran dengan pemilik usaha masih diperlukan.

PAWON diarahkan untuk **usaha kuliner berbasis pesanan**. Satu pengguna bisa menjual nasi kotak dan produk lain dengan satuan berbeda. Pemilik dapat mulai sendiri, kemudian menambahkan pekerja ketika diperlukan. Kas, harga dan persetujuan mengikuti izin anggota.

## Perubahan yang terlihat

| Tempat | Yang berubah | Tujuan |
| --- | --- | --- |
| Panduan, daftar, bantuan | Contoh usaha dan sapaan mencakup produk kuliner yang dibuat sesuai pesanan. | Pemilik usaha kue, minuman atau makanan beku juga mengenali kebutuhannya. |
| Persiapan usaha | Mulai cepat untuk usaha pertama, atau empat langkah dengan jam, kapasitas, cadangan, katalog dan target margin. | Produk boleh dimulai dari biaya perkiraan. Resep tetap diperlukan sebelum penawaran. |
| Beranda | Pemilik melihat kapasitas, empat tindakan, prioritas, jadwal dan keuangan. Tampilan sederhana menambahkan tugas ringkas. Admin melihat tindakan berdasarkan izin. Pekerja mendapat tugasnya. | Langsung membuka pekerjaan yang perlu ditangani. |
| Navigasi | Beranda, Pesanan, Dapur, Keuangan dan Lainnya disaring menurut izin. Pekerja memakai Beranda, Tugas, Jadwal dan Profil. | Jalur yang sama dipakai di ponsel dan desktop, dengan pintasan kendala di desktop Pekerja. |
| Pesanan | Isian minimum memicu pemeriksaan cepat. Pesanan ulang mengisi draf baru. Jumlah dan tanggal simulasi dapat diteruskan ke form. | Tidak perlu membuat transaksi untuk menjawab permintaan awal. |
| Dapur | Bank menu, resep dan stok tetap tersedia. Salin komposisi, lengkapi resep, tetapkan satuan produk, kapasitas per hari dan aturan batch. | Takaran dan satuan sesuai kegiatan produksi. |
| Kapasitas, kelayakan, simulasi | Gunakan pemeriksaan yang sama untuk melihat bahan, alat, tenaga, waktu, beban, modal, harga dan keuntungan. Pilihan menunjukkan dampak, masalah tersisa dan langkah berikutnya. | Uji jumlah, waktu, orang, pembelian, uang muka atau harga sebelum mengambil keputusan. |
| Harga jual | Hitung tanpa produk tersimpan atau lanjutkan hasil hitungan bahan. Bandingkan harga impas, harga minimum, harga pembulatan dan pilihan sendiri. | Bedakan margin penjualan dan persentase tambahan atas biaya. |
| Belanja | Terima langsung bila bahan sudah ada, atau catat penerimaan belakangan. | Stok, harga rata-rata dan pembayaran diperbarui sesuai kejadian. |
| Produksi dan penyerahan | Konfirmasi membuat alokasi, tugas dan tagihan. Catat pemakaian saat memasak, periksa kemasan, lalu antar, serahkan di lokasi pengambilan atau sajikan di tempat. | Pekerjaan dapat ditelusuri dari draf ke penyerahan. |
| Keuangan dan analisis | Pisahkan dana bebas, komitmen, DP dan piutang. Setelah diserahkan, isi biaya aktual di luar bahan. Telusuri perubahan harga bahan, pemakaian dan biaya lainnya. | Membantu menemukan penyebab laba turun. |
| Notifikasi | Beranda dan lonceng memakai sumber prioritas yang sama. Tanda baca terpisah dari penyelesaian. | Membaca pemberitahuan tidak menghapus pekerjaan. |

## Keputusan lingkup

- **Dipertahankan** — peran, akses usaha, Auth, undangan, stok, resep berversi, kalender, penanganan kendala, tagihan, refund dan demo terisolasi. Lihat [matriks awal](FEATURE_MATRIX.md).
- **Digabungkan** — pemeriksaan draf dan simulasi memakai [Planner](../frontend/src/features/workspace/CheckPanel.jsx). Perhitungan harga memakai [priceAdvice](../frontend/src/features/workspace/economics.js). [dailyActions](../frontend/src/features/workspace/dailyActions.js) menyiapkan daftar perhatian.
- **Opsional** — tim, katalog harian, rincian biaya, patokan menu, variasi bahan serta penempelan pesan pelanggan. Pilihan tersebut tidak menggantikan data wajib untuk menghitung kelayakan.
- **Dilepas** — cabang tampilan simulasi dan harga lama yang menduplikasi pemeriksaan, serta fungsi rekomendasi harga lama. Foto, lisensi, data pengguna dan file Storage tetap utuh. Lihat [catatan pembersihan](cleanup-report.md).
- **Ditunda** — pencatatan bahan terbuang per lot dan kedaluwarsa, proyeksi kas menyeluruh per tanggal, pembacaan pesan bebas yang lebih kompleks, analisis ekspansi dan produksi untuk stok. Koreksi stok dengan alasan, proyeksi kas dasar dan impor pesan yang ditinjau pengguna tetap bisa dipakai.

## Cara mencoba

1. Dari folder PAWON jalankan `npm run dev:local`, buka [demo](http://127.0.0.1:5173/demo), lalu pilih Bu Rina.
2. Pilih **Cek kemampuan dapur**, masukkan 200 porsi dan buka **Bandingkan pilihan**. Data contoh membatasi alternatif menjadi 55 porsi. Periksa kembali jadwal, total biaya dan kendala yang tersisa. Nilai ini mengikuti contoh dan bisa berubah setelah stok berubah.
3. Pilih **Coba pilihan ini** lalu **Lanjut ke draf pesanan**. Periksa tanggal dan data pelanggan. Hanya jumlah, produk dan tanggal yang diteruskan dari simulasi mandiri. Periksa rincian produksi dan biaya sebelum menyepakati penawaran.
4. Pada pesanan yang sudah lengkap, periksa kelayakan, catat penawaran, lalu konfirmasi setelah pelanggan setuju. Cocokkan tugas, stok dan tagihan. Catat kemajuan produksi, lakukan penyerahan dan lengkapi biaya untuk meninjau laba.

## Batas penggunaan

Status siap bergantung pada keakuratan stok, takaran, kas, nama unit alat dan jadwal yang dicatat. Satu rencana memakai satu pelaksana, slot waktu dan alat paralel. Waktu tunggu pemasok perlu dikonfirmasi sendiri. Pencarian hari alternatif menjangkau 14 hari. Penggantian komposisi dilakukan dari revisi draf. Penawaran lama tanpa rincian batch perlu dikembalikan ke draf dan diperiksa ulang. Data produksi lama yang tidak menyimpan harga saat pemakaian tidak menghasilkan laba aktual lengkap.

[Aturan keputusan dan contoh](decision-engine.md) · [Rumus bisnis](business-logic.md) · [Database dan kompatibilitas](database.md) · [Kontrak API](API_CONTRACT.md) · [Peninjauan visual](frontend-audit.md)
