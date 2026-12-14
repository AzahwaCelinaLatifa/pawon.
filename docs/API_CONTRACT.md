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
| GET, POST | /businesses/:id/media/menu/:ref | ref adalah UUID menu. POST sebelum menu disimpan menghasilkan path terikat usaha, pengunggah dan menu. GET setelah penyimpanan menghasilkan URL 300 detik |
| GET, POST, PUT, DELETE | /businesses/:id/media/proof/:ref | ref adalah id pembayaran. GET menghasilkan URL 60 detik. POST untuk bukti baru, PUT mengganti dan DELETE menghapus. Hanya pemilik dapat mengganti dan menghapus |

## Operasi perubahan

| Area | operation |
| --- | --- |
| Pengaturan dan akses | setup, profile, mode, permissions, memberRole, deactivate, textSize, read |
| Data baru | create dengan table dan row untuk customers, orders, ingredients, tasks, issues, payments, purchases atau menus |
| Resep, persediaan, pembelian | recipe, price, stock, receive, settle, daily |
| Pesanan dan pekerjaan | revise, orderStatus, offer, confirm, cancel, reopen, task, production, fulfillment |
| Tagihan | pay, refund, allocate |

Definisi payload ada di [operations.js](../backend/src/operations.js) dan [app.js](../backend/src/app.js). Contoh transaksi terintegrasi ada di [api.test.js](../backend/test/api.test.js). Ulangi permintaan yang sama dengan requestId semula bila respons terputus. Bila revisi sudah berubah, periksa ulang data sebelum mengirim keputusan baru.

Kesalahan dikembalikan sebagai message. Status 400 berarti format tidak valid, 401 sesi perlu diperbarui, 403 tidak berizin, 404 data tidak tersedia, 409 konflik, 413 ukuran berlebih, 422 aturan bisnis belum terpenuhi, 429 terlalu banyak permintaan, dan 503 layanan pendukung tidak tersedia.
