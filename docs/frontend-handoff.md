# Handoff audit frontend Page 2

14 Desember 2026 · **FRONTEND TERTUNDA**

## Identitas dan cakupan

- Repository `C:/Users/ASUS/Downloads/PAWON`, Git `HEAD` saat mulai audit: `3df90fb`. Perubahan lokal di `README.md`, `dev.mjs`, dan `package.json` dari perbaikan cara menjalankan mode lokal dipertahankan.
- Framelink Figma MCP berhasil membaca node `297:18629`, yang dikembalikan sebagai kanvas **Page 2**. Tidak ada halaman Figma lain yang diminta atau dibaca.
- [Inventaris Page 2](page-2-status.csv) berisi 640 frame dan 36 component set (676 baris). Dari frame: 254 pasangan uji, 24 pasangan halaman induk, dan 362 tanpa pasangan gambar. Seluruh 676 baris memiliki kolom status visual; yang belum ditinjau tetap **Belum diperiksa**.
- Follow-up M75 menambahkan pratinjau pembagian sebelum menyimpan alokasi kolektif, menggunakan aturan oldest-first yang sudah ada. Kontrak API, backend, database, izin, dan aturan bisnis tidak diubah.

## Pemeriksaan visual pertama

Pemeriksaan manual dilakukan pada enam frame mobile 390 × 844. Hasilnya belum mewakili audit penuh:

| Frame | Status | Temuan dan bukti |
| --- | --- | --- |
| 30 Produksi | Belum diperiksa | Kalender bulanan kini hanya memuat tugas pesanan dengan reservasi berjam; tugas manual tetap ada di agenda. E2E memeriksa perilaku ini, tetapi capture visual belum diperbarui. |
| 34 Pengemasan | Salah kondisi | Fixture lama memakai satu pesanan; Figma menunjukkan beberapa penerima. Buat fixture multi-penerima sebelum menilai layout. Bukti berpasangan ada pada baris node `297:27053` di CSV. |
| 35 Pengiriman | Salah kondisi | Fixture lama memakai satu tujuan; Figma menunjukkan rekap lintas lokasi. Buat fixture multi-pesanan yang sesuai. Bukti berpasangan ada pada baris node `297:27321` di CSV. |
| 36 Serah terima | Masih berbeda | Aplikasi kini menampilkan pilihan eksplisit diterima lengkap atau terlambat/kotak kurang; E2E menguji laporan masalah, penyelesaian, lalu serah terima. Perbandingan visual ulang masih diperlukan karena pilihan dan formulir tetap berada di kartu pesanan. |
| 38 Tagihan | Masih berbeda | Skrip lama membuka rincian pembayaran per pesanan sebelum tangkapan M38. Tangkapan ulang dengan kelompok Rina dibuka tetap memperlihatkan halaman keuangan gabungan, bukan hierarki daftar tagihan Figma. [Tangkapan aplikasi terkini](../../../Documents/Codex/2026-12-11/u/work/pawon-page2/recheck-20261214-1324/M38-local-collective-expanded.png). |
| 39 Pembayaran | Salah kondisi | Bukti lama masih berupa form pembayaran inline. Figma menunjukkan tahap tersendiri dengan ringkasan pembayar serta pilihan penerimaan penuh/sebagian; kondisi target belum direproduksi. |
| 40 DP | Terhambat | Figma menampilkan DP saat pesanan masih menunggu persetujuan. v2.2 mengizinkan DP sebelum konfirmasi bila perlu, tetapi operasi `pay` saat ini menolak pesanan yang belum terkonfirmasi. Jangan mengizinkan transaksi di UI tanpa dukungan validasi atomik backend. |

Tangkapan awal berada di `C:/Users/ASUS/Documents/Codex/2026-12-11/u/work/pawon-page2/`. Tangkapan ulang M38 menggunakan fixture demo sintetis dan disimpan di subfolder `recheck-20261214-1324`, di luar repository/build. MAE pada galeri lama bukan bukti kelulusan visual.

## Pemeriksaan prioritas lanjutan

Hanya node Page 2 yang diperiksa. Figma menetapkan contoh tanggal 8 Desember, sementara demo lokal berjalan pada 14 Desember 2026 dan tidak memiliki data keuangan terkonfirmasi. Kondisi ini mencegah perbandingan visual yang sah untuk beberapa frame.

Follow-up M37/M74 menambahkan saldo kas dari saldo awal dan transaksi bertanggal hingga hari ini, catatan Piutang/Pengeluaran/Riwayat, serta detail proyeksi yang memisahkan saldo kas dari sisa tagihan terkonfirmasi dan penerimaan bertanggal mendatang. Pengeluaran masa depan yang belum dicatat tidak diprediksi. M41 mendapat form kategori, jumlah, dan tanggal; kategori disimpan pada `payments.name` karena kontrak backend tidak menyediakan field kategori. Pintasan uang muka tetap mengarah ke tagihan terkonfirmasi; DP sebelum konfirmasi masih memerlukan operasi backend yang sah. Tinjauan visual M37, M41, dan M74 tetap belum dilakukan.

| Frame | Status | Temuan dan tindak lanjut |
| --- | --- | --- |
| 75 Alokasi pembayaran | Salah kondisi | Demo Pemilik tidak memiliki tagihan terkonfirmasi/payer kolektif. Ditambahkan pratinjau alokasi tertua-dahulu sebelum simpan, tetapi frame belum bisa di-capture dengan fixture yang sesuai dan UI tetap di halaman keuangan. |
| 76 Analisis rinci | Salah kondisi | Capture aplikasi 390 × 844 menunjukkan nol kas, nol tagihan, serta rentang tanggal; Figma berisi angka contoh dan metrik biaya/laba/ketepatan waktu. Ulangi dengan transaksi dan pesanan fixture yang setara sebelum menilai visual. |
| 42 Analisis | Belum diperiksa | Analisis kini menampilkan estimasi biaya/laba/margin dari reservation cost yang tersimpan. Biaya aktual produksi dan ketepatan waktu belum tersedia; capture visual setelah perubahan masih pending. |
| 112 Tugas saya | Salah kondisi | Demo Pekerja hanya menampilkan satu tugas pada 14 Desember; Figma menampilkan tiga tugas pada 8 Desember. |
| 118 Jadwal tim | Salah kondisi | Demo Admin hanya menampilkan satu tugas pada 14 Desember; Figma menampilkan tiga tugas pada 8 Desember. Model/API tugas hanya menyimpan satu `assignee`, sehingga contoh “Dewi dibantu Sari” belum dapat direpresentasikan tanpa perubahan backend. |
| 119 Pengemasan tim | Belum diperiksa | Perlu fixture pesanan terkonfirmasi dengan beberapa penerima dan progres 2 dari 5 sebelum membandingkan tampilan. |
| 173 Jadwal saya | Salah kondisi | Demo Pekerja hanya menampilkan satu tugas pada 14 Desember; Figma menampilkan tiga tugas pada 8 Desember. |

## Pembaruan integrasi backend

DP sebelum konfirmasi sudah terhubung untuk Draf dan Ditawarkan dengan pesanan yang dipilih. Lihat [hasil tes](TEST_REPORT.md) dan [kontrak pembayaran](API_CONTRACT.md). Ulangi perbandingan visual layar keuangan, pesanan dan analisis setelah perubahan. Catatan kebutuhan di bawah ini berasal dari audit sebelum perbaikan.

## Kebutuhan pada audit awal

Untuk DP sebelum konfirmasi (v2.2 bagian 3.1 dan 7), kontrak operasi pembayaran perlu mendukung pencatatan transaksi aktual yang belum dialokasikan ke tagihan. Usulan untuk agen backend, tanpa mengubah izin atau tenant:

- **Aktor:** Pemilik dan Admin dengan izin finance; Pekerja tetap tidak berwenang.
- **Rute/aksi:** `POST /api/businesses/:id/commands`, operasi `pay`, dengan `requestId` idempoten.
- **Data minimum yang perlu disepakati:** nominal integer positif, metode, tanggal diterima, payer, dan referensi pesanan calon yang opsional untuk DP sebelum konfirmasi.
- **Hasil:** transaksi aktual tercatat sekali dan kas diperbarui sekali; jangan membuat tagihan atau mengalokasikan pembayaran sebelum tahap konfirmasi yang sesuai. Saat tagihan terbentuk, alokasi dan sisa saldo harus konsisten.
- **Validasi wajib:** izin finance, isolasi `business_id`/RLS, revisi, duplikasi permintaan, nilai nominal dan hubungan payer/pesanan; cakupan transaksi atomik harus diuji di server.

Rute UI `/usaha/keuangan` yang menggabungkan daftar tagihan, kas dan riwayat perlu dibandingkan dengan final v2.2 sebelum memecahnya menjadi sub-layar. Jangan mengubah alur menjadi route baru hanya untuk menyamakan jumlah frame.

## Validasi dan langkah berikutnya

- Pemeriksaan lokal pada audit ini memastikan hanya node Figma Page 2 yang dibaca. Sebelas frame kini memiliki status; 665 node lain masih belum diperiksa. Uji ulang visual untuk semua viewport belum dilakukan.
- Frontend tests lulus 45/45, lint lulus, dan build produksi berhasil. E2E terarah M37/M41 dan revisi draf lulus 2/2. Build tetap mengeluarkan peringatan anotasi dependency dan ukuran chunk.
- E2E `production.spec.js` lulus untuk alur kirim, pilih masalah, selesaikan tindak lanjut, lalu catat penerima.
- E2E kalender memverifikasi hanya tugas dari reservasi berjam yang muncul sebagai acara bulanan.
- Unit `financialSummary.test.js` menguji estimasi laba, margin, dan biaya yang belum lengkap; seluruh 45 tes frontend lulus. Angka aktual dan ketepatan waktu belum diklaim.
- Lanjutkan dengan fixture yang menyamakan jumlah pesanan, penerima, peran, waktu dan keadaan data. Ulangi M75–76, 112, 118–119 dan 173 dengan fixture cocok; perbaiki kondisi capture M38–40; selesaikan dependensi backend DP melalui perubahan terpisah yang berizin. Tinjau visual M30 dan M37/M41/M74 setelah perubahan, lanjutkan M42, lalu sisa node dan 36 set komponen.
- Jangan menandai kesamaan visual atau kesiapan frontend selesai sampai setiap node relevan memiliki status dan bukti manual yang sah. Belum ada deploy.
