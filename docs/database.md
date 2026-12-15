# Database PAWON

15 Desember 2026 · [Kontrak API](API_CONTRACT.md) · [Aturan bisnis](business-logic.md) · [Prosedur rilis](RELEASE.md)

## Migrasi ketujuh

[202612150001_product_setup](../backend/prisma/migrations/202612150001_product_setup/migration.sql) mengubah dua batasan dalam satu transaksi.

| Tabel | Syarat yang diperiksa |
| --- | --- |
| Menu | `menu_recipe_or_estimate` mengharuskan ingredients berbentuk array. Array kosong hanya boleh untuk produk dengan estimated bernilai true dan estimatedCost berupa angka tidak negatif di extra. |
| Delivery | `delivery_handover` menerima Antar, Ambil sendiri atau Sajikan. Teks antarmuka untuk Sajikan menjelaskan pelayanan di tempat. |

Tidak ada pembuatan akun, penyalinan usaha contoh, penghapusan transaksi, perubahan bucket atau perluasan hak database dalam migrasi ini. Aplikasi hanya membuat produk estimasi untuk draf. [Validasi server](../backend/src/operations.js) memeriksa akses dan bahan sebelum melengkapi menu. [Pemeriksaan pesanan](../frontend/src/features/workspace/decision.js) tetap memerlukan resep dan biaya. Versi [pemeriksa skema](../backend/src/database.js) mengikuti migrasi ketujuh.

## Riwayat pelaksanaan

- PostgreSQL lokal bersih menjalankan tujuh migrasi, pemeriksaan ruang kosong dan persaingan dua koneksi. Lihat [hasil uji](testing.md).
- Di Supabase staging PAWON, identitas proyek dan checksum enam migrasi lama diperiksa sebelum penerapan. Hanya migrasi ketujuh yang tertunda. Salinan dua definisi batasan lama disimpan di folder cadangan lokal backend yang diabaikan Git. Salinan ini hanya mencakup struktur yang diubah. Cadangan data dan berkas usaha secara penuh memerlukan prosedur terpisah.
- Sesudah penerapan, pemeriksaan skema menemukan tujuh migrasi, 34 tabel dengan RLS aktif, dua bucket privat dan publikasi WorkspaceSignal. Pemeriksaan metadata ini tidak membuktikan transaksi dari browser di staging. Produksi tidak diubah.

## Penyimpanan dan pemulihan

[API](../backend/src/app.js) membaca keanggotaan, memeriksa izin dan revisi usaha, lalu menerapkan perintah dalam transaksi. Gunakan requestId yang sama saat mengulang permintaan yang terputus. Simulasi server menyimpan hasil pemeriksaan. Pratinjau di browser menghitung tanpa reservasi. Profil produk, patokan, rincian biaya, harga pemakaian per batch dan biaya akhir ikut disimpan dalam data usaha. Pengguna tanpa izin finance menerima data yang disaring.

Sebelum kembali ke versi lama, hentikan penulisan dan periksa produk tanpa resep serta penyerahan Sajikan. Dua bentuk data tersebut tidak memenuhi batasan lama. Uji pemulihan di salinan terpisah, cocokkan database dengan objek privat dan gunakan migrasi tindak lanjut yang sudah ditinjau. Jangan memulihkan aturan lama dengan membuang catatan pengguna. Lihat [langkah pemulihan](RELEASE.md).
