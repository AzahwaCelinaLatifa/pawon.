# Kontrak REST API PAWON

Semua jalur berawalan /api. Kecuali health, permintaan memerlukan header Authorization berisi Bearer dan access token pengguna Supabase terverifikasi. Body menggunakan application/json kecuali unggahan media yang mengirim byte JPEG, PNG atau WebP langsung. Lihat [kontrol per rute](SECURITY.md).

| Metode | Jalur | Isi dan hasil |
| --- | --- | --- |
| GET | /health | Memeriksa akses CustomerOrder dan mengembalikan status, versi skema operasional dan penyedia database. Selama persiapan database, respons 503 |
| GET | /businesses | Daftar ruang dengan anggota aktif, nama dan peran |
| POST | /businesses | name menghasilkan usaha kosong dengan pembuat sebagai pemilik |
| GET | /businesses/:id | id, revision, profile dan data yang disaring menurut peran |
| POST | /businesses/:id/commands | operation, payload, revision dan requestId berupa UUID. Mengembalikan data terbaru |
| POST | /businesses/:id/simulate | Izin finance. Kirim id pesanan, plan dan maksimal delapan scenarios opsional berisi label dan changes. Hasil mencakup runId, revision dan alternatives. Simulasi tersimpan tanpa mengubah pesanan, reservasi atau revisi |
| GET | /businesses/:id/orders/:orderId/history | Izin orders. Menghasilkan events berurutan menurut revisi. Dengan izin finance juga memuat decisions dan 20 runs terbaru berikut skenarionya |
| GET | /businesses/:id/reports?from=YYYY-MM-DD&to=YYYY-MM-DD | Ringkasan keuangan untuk peran berizin |
| POST | /businesses/:id/invites | email dan role admin atau worker. Menghasilkan token satu kali selama 24 jam |
| GET | /businesses/:id/invites | Undangan aktif tanpa token |
| POST | /businesses/:id/invites/revoke | email penerima untuk membatalkan undangan |
| POST | /invites/accept | token untuk email yang sedang masuk. Menghasilkan akses usaha |
| GET, POST | /businesses/:id/media/menu/:ref | GET memerlukan kitchen dan POST juga memerlukan menu. ref adalah UUID menu. POST sebelum menu disimpan menghasilkan path terikat usaha, pengunggah dan menu. GET setelah penyimpanan menghasilkan URL 300 detik |
| GET, POST, PUT, DELETE | /businesses/:id/media/proof/:ref | ref adalah id pembayaran. GET menghasilkan URL 60 detik. POST untuk bukti baru, PUT mengganti dan DELETE menghapus. Hanya pemilik dapat mengganti dan menghapus |

## DP sebelum konfirmasi

Pada `POST /api/businesses/:id/commands`, operasi `pay` tetap memerlukan izin `finance`, `requestId` dan `revision`. Isi `payload.id` dengan ID pesanan dalam usaha dan `payload.payment` dengan id transaksi, kind DP, amount rupiah positif, due tanggal diterima di WIB dan method Tunai, Transfer atau QRIS. Pada Draf dan Ditawarkan, penanggung berasal dari payerId pesanan atau customerId. DP tanpa pesanan tidak didukung. Nilai bersih tidak boleh melampaui estimasi harga atau penawaran.

Pembayaran mencatat kas sekali. Referensi pesanan pada Payment belum membentuk Invoice. Konfirmasi membuat Invoice penuh, lalu saldo dihitung dari total dikurangi pembayaran bersih. Refund dengan alasan dapat mengurangi DP sebelum konfirmasi. Selesaikan refund sebelum membatalkan draf atau mengalihkan pembayar. Pelunasan harus sama dengan seluruh sisa tagihan. Perubahan revisi memberi 409 dan pelanggaran nominal memberi 422.

## Operasi perubahan

| Area | operation |
| --- | --- |
| Pengaturan dan akses | setup, profile, mode, permissions, memberRole, deactivate, textSize, read |
| Data baru | create dengan table dan row untuk customers, orders, ingredients, tasks, issues, payments, purchases atau menus |
| Resep, persediaan, pembelian | recipe, completeMenu, routine, price, stock, receive, settle, daily |
| Pesanan dan pekerjaan | revise, orderStatus, offer, confirm, cancel, reopen, task, production, fulfillment |
| Tagihan dan biaya akhir | pay, refund, allocate, actual |

## Pemeriksaan dan transaksi harian

| Perintah | Aturan tambahan |
| --- | --- |
| setup | Untuk produk pertama, starter memuat id UUID, price dan cost. Biaya awal hanya menghasilkan estimasi. Nama usaha, satuan, jenis usaha, pilihan katalog dan penyerahan mengikuti skema setup. |
| completeMenu | row merujuk ke ID menu estimasi dan bahan yang tersedia dalam usaha. Memerlukan kitchen, menu dan finance. |
| permissions | Khusus Pemilik. Daftar lengkap izin tambahan Admin per usaha memuat hingga empat opsi unik, yaitu menu, finance, tools dan confirm. Izin yang tidak ada di daftar tidak aktif. |
| menu | Admin boleh membaca katalog untuk pesanan. Izin menu diperlukan untuk membuat menu, mengganti resep dan mengatur menu harian. Harga di atas nol, price, routine dan completeMenu juga memerlukan finance. |
| routine | id produk dan routine berisi quantity, equipment, assignee, extra, schedule, start, end dan deadline. Simpan jam lokal dalam WIB. Rincian costs opsional. Memerlukan finance. |
| simulate dan offer | Simulasi memakai endpoint tersendiri. Penawaran memakai commands. Kirim id pesanan dan plan. Jadwal memerlukan units, portionsPerBatch, minutesPerBatch, packing, transit dan buffer. Waktu mulai, akhir dan tenggat mengikuti tanggal dan jam WIB dengan ketelitian menit. |
| confirm | Kirim ids dan approved bernilai true hanya sesudah persetujuan. Backend menguji ulang penawaran, resep, biaya, bahan, pelaksana dan kapasitas. |
| create untuk purchases | receiveNow bernilai true hanya untuk penerimaan langsung. Pembelian yang belum datang menggunakan receive terpisah saat barang tiba. |
| actual | id pesanan yang telah diserahkan dan costs berisi packaging, labor, overhead, equipmentCost serta delivery. Isi total aktual tiap kategori, termasuk yang sudah dibayar. Perintah ini tidak mencatat ulang kas keluar. Memerlukan finance. |

Rujukan perhitungan tersedia di [aturan keputusan](decision-engine.md). Lihat [perubahan skema](database.md) sebelum memakai API dengan database lama.

Definisi payload ada di [operations.js](../backend/src/operations.js) dan [app.js](../backend/src/app.js). Contoh transaksi terintegrasi ada di [api.test.js](../backend/test/api.test.js). Ulangi permintaan yang sama dengan requestId semula bila respons terputus. Bila revisi sudah berubah, periksa ulang data sebelum mengirim keputusan baru.

Kesalahan dikembalikan sebagai message. Status 400 berarti format tidak valid, 401 sesi perlu diperbarui, 403 tidak berizin, 404 data tidak tersedia, 409 konflik, 413 ukuran berlebih, 422 aturan bisnis belum terpenuhi, 429 terlalu banyak permintaan, dan 503 layanan pendukung tidak tersedia.
