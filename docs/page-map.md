# Peta halaman PAWON

## Hosting Vercel · 16 Desember 2026

- [Verifikasi akun](../frontend/src/features/auth/Challenge.jsx) menampilkan bantuan dan tombol ulang saat Turnstile tidak termuat pada halaman masuk, daftar, dan pemulihan kata sandi.

- [Bukti pembayaran](../frontend/src/features/workspace/PaymentProof.jsx) memakai [penyiapan berkas](../frontend/src/features/workspace/prepareProof.js) untuk mengecilkan gambar di atas 4 MB sebelum dikirim ke [API media](../backend/src/media.js). Kontrol dan tampilan tetap sama.
- [Rute hosting](../vercel.json) meneruskan `/api/*` ke [fungsi Node](../api/index.js). Alamat halaman dan [rute React](../frontend/src/app/main.jsx) tetap sama.

## Perubahan hasil QA · 15 Desember 2026

- [Hak akses](../frontend/src/features/workspace/AccessSettings.jsx) dan [sesi demo](../frontend/src/stores/session.js) memakai pilihan Kelola menu dan resep. [Rute](../frontend/src/app/main.jsx) memeriksa izin menu untuk editor. [Kebijakan API](../backend/src/policy.js) dan [unggahan](../backend/src/media.js) mengecek hak terkini setiap permintaan. Izin tambahan berlaku bagi semua Admin dalam usaha yang sama.
- [Katalog](../frontend/src/features/workspace/MenuBank.jsx), [versi resep](../frontend/src/features/workspace/RecipeVersions.jsx) dan [menu harian](../frontend/src/features/workspace/Daily.jsx) tetap dapat dibaca Admin. Aksi edit memerlukan menu. [Editor](../frontend/src/features/workspace/MenuEditor.jsx) dapat mengulang penyimpanan setelah respons hilang. Di [pesanan](../frontend/src/features/workspace/Records.jsx) dan [cek kemampuan](../frontend/src/features/workspace/CheckPanel.jsx), tombol membuat produk mengikuti izin yang sama. Simpan harga di [Saran Harga Jual](../frontend/src/features/workspace/Pricing.jsx) dan simpan patokan butuh finance dan menu.
- Dapur dan Lainnya memakai selector `.quick-link` dan `.quick-extra summary` dengan latar putih `--paper` pada [shortcuts.css](../frontend/src/features/workspace/shortcuts.css). Urutan tautan diatur di [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx). Token palet dan lebar dasar ada di [global.css](../frontend/src/styles/global.css). [workspace.css](../frontend/src/styles/workspace.css) menangani header, navigasi, pesanan dan pengaturan saat lebar efektif di bawah 320 px. Perubahan di situ berdampak pada seluruh ruang usaha.

Buka folder **PAWON** di VS Code. Tekan **Ctrl+P**, ketik `docs/page-map.md`, lalu **Ctrl+Shift+V** untuk pratinjau atau **Ctrl+K V** untuk panel di samping. Klik nama berkas di tabel. Di editor, gunakan **Ctrl+F** untuk mencari nama fungsi, selector atau teks yang disebutkan. Di VS Code, **Ctrl+klik** pada tautan Markdown juga membuka berkas.

**Mulai dari perubahan yang ingin dibuat.** Untuk mengubah kartu pesanan, cari `OrdersPage` lalu `.order-line`. Untuk mengubah input pesanan baru, cari `descriptions.orders` dan `RecordForm`. Mengubah `.workspace-card` tanpa pembatas dapat ikut mengubah stok, tagihan, tugas dan halaman lain.

## Daftar isi

| Modul | Modul |
|---|---|
| [1. Autentikasi dan onboarding](#autentikasi-dan-onboarding) | [9. Stok dan belanja](#stok-dan-belanja) |
| [2. Beranda Pemilik](#beranda-pemilik) | [10. Produksi dan jadwal](#produksi-dan-jadwal) |
| [3. Beranda Admin](#beranda-admin) | [11. Pengelolaan tim](#pengelolaan-tim) |
| [4. Beranda Pekerja](#beranda-pekerja) | [12. Pengemasan dan pengiriman](#pengemasan-dan-pengiriman) |
| [5. Pesanan dan pelanggan](#pesanan-dan-pelanggan) | [13. Keuangan](#keuangan) |
| [6. Menu, resep, dan bahan](#menu-resep-dan-bahan) | [14. Analisis usaha](#analisis-usaha) |
| [7. Saran Harga Jual](#saran-harga-jual) | [15. Notifikasi](#notifikasi) |
| [8. Cek Kemampuan Dapur dan simulasi](#cek-kemampuan-dapur-dan-simulasi) | [16. Pengaturan](#pengaturan) |

[Indeks URL](#indeks-url) · [Komponen bersama](#komponen-bersama) · [Gaya global](#gaya-global) · [Sumber data](#sumber-data) · [Batas implementasi](#batas-implementasi) · [Aset](#aset) · [Indeks Figma](#indeks-figma)

[Audit Page 2](frontend-audit.md) · [Pembersihan aset](cleanup-report.md)

## Revisi untuk kegiatan harian

[Peta fitur](feature-map.md) · [Ringkasan perubahan](product-refinement.md) · [Aturan keputusan](decision-engine.md) · [Bukti pengujian](testing.md)

Per 15 Desember 2026, bagian **Berkas revisi** di tiap halaman menunjukkan perubahan alur. [assistant.css](../frontend/src/features/workspace/assistant.css) mengatur kartu kapasitas, hasil pemeriksaan, kolom harga, pilihan simulasi dan beranda. Perubahan pada `.check-layout`, `.check-fields` dan `.check-note` juga terlihat di pemakai yang lain. Gunakan pembatas komponen saat mengubah satu tampilan. Tautan Figma merujuk ke rancangan asal. Hierarki yang direvisi mengikuti kebutuhan operasional.

## Cara membaca peta

- [main.jsx](../frontend/src/app/main.jsx) mendaftarkan **44 pola URL** termasuk dua alamat untuk pemilih ruang, ditambah penanganan `*` untuk alamat salah. Tujuh rute berasal dari array `records`, lima dari `tools`. Langkah, panel, aktor dan parameter dibahas di bawah rute induk atau pada entri rincian tersendiri.
- **Ada** berarti cabang render ditemukan dalam kode. **Sebagian** menjelaskan batas yang terlihat dari kode. **Demo** memakai data latihan per tab. Audit ini tidak menguji layanan aktif atau menyatakan kesamaan visual dengan Figma.
- Label tautan menampilkan nama berkas. Tujuan tautan adalah path relatif lengkap dari dokumen ini. Berkas aplikasi ada di [frontend/src](../frontend/src/), terutama [auth](../frontend/src/features/auth/), [welcome](../frontend/src/features/welcome/) dan [workspace](../frontend/src/features/workspace/). Tidak ditemukan CSS Modules. Semua stylesheet biasa dapat memengaruhi halaman lain.
- **Lokal** berarti ubah cabang atau elemen yang disebut. **Bersama** berarti aturan itu dipakai ulang. Gunakan pembatas yang sudah ada. Jika beberapa halaman menghasilkan markup dan kelas identik, tidak ada selector khusus yang aman untuk satu halaman saja. Cari cabang JSX terlebih dahulu.
- Untuk mencoba tampilan, mulai dari [halaman awal lokal](http://127.0.0.1:5173/) saat Vite aktif. Splash membuka panduan tiga langkah, lalu pendaftaran; untuk latihan pilih **Jelajahi mode demo** untuk tiga peran. Akun nyata mengambil data menurut keanggotaan aktif. Ganti parameter `:id` dan `:menuId` dengan ID yang ada. Tautan verifikasi membutuhkan alur Auth yang sah.
- Pada tabel halaman, **M** membuka desain mobile dan **D** membuka desktop di Page 2. [Indeks Figma](#indeks-figma) memuat frame utama dan variasi Admin. Nomor baris JSX berlaku saat pemetaan. Gunakan nama fungsi jika posisi kode bergeser.
- Satu frame tidak selalu memiliki rute sendiri. Gunakan nama JSX dan URL di peta ini untuk membuka implementasi. Rute usulan dalam [inventaris sebelumnya](FIGMA_FRAMES.csv) dapat berbeda dari router.

## Indeks URL

| Route dari router | Panduan edit |
| --- | --- |
| `/` | [Halaman awal](#halaman-awal) |
| `/panduan/:step` | [Panduan tiga langkah](#panduan-tiga-langkah) |
| `/masuk` | [Masuk](#masuk) |
| `/daftar` | [Daftar usaha dan anggota](#daftar-usaha-dan-anggota) |
| `/lupa-kata-sandi` | [Pemulihan dan email terkirim](#pemulihan-dan-email-terkirim) |
| `/undangan` | [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) |
| `/akun` | [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim) |
| `/akun/sandi` | [Buat atau ubah kata sandi](#buat-atau-ubah-kata-sandi) |
| `/akun/verifikasi` | [Verifikasi akun](#verifikasi-akun) |
| `/demo` | [Jelajahi mode demo](#jelajahi-mode-demo) |
| `/usaha/onboarding` | [Onboarding empat langkah](#onboarding-empat-langkah) |
| `/ruang-usaha` | [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim) |
| `/keluar` | [Konfirmasi keluar](#konfirmasi-keluar) |
| `/usaha` | [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap) · [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri) · [Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan) · [Tugas hari ini untuk pekerja](#tugas-hari-ini-untuk-pekerja) · [Panel notifikasi dan profil](#panel-notifikasi-dan-profil) |
| `/usaha/profil` | [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) · [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) |
| `/usaha/dapur` | [Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) |
| `/usaha/lainnya` | [Menu usaha dan pintasan](#menu-usaha-dan-pintasan) |
| `/usaha/mandiri` | [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan) |
| `/usaha/tim` | [Aktifkan Mode Tim](#aktifkan-mode-tim) |
| `/usaha/pengaturan` | [Pengaturan utama dan akses akun](#pengaturan-utama-dan-akses-akun) |
| `/usaha/bantuan` | [Panduan PAWON dan tanya jawab](#panduan-pawon-dan-tanya-jawab) |
| `/usaha/aksesibilitas` | [Tampilan dan ukuran tulisan](#tampilan-dan-ukuran-tulisan) |
| `/usaha/menu` | [Daftar menu](#daftar-menu) |
| `/usaha/menu/baru` | [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) |
| `/usaha/menu/resep/:menuId?/:stage?` | [Kumpulan resep](#kumpulan-resep) · [Detail resep dan takaran](#detail-resep-dan-takaran) · [Riwayat versi resep](#riwayat-versi-resep) · [Susun versi resep](#susun-versi-resep) |
| `/usaha/jadwal` | [Jadwal produksi dan jadwal pribadi](#jadwal-produksi-dan-jadwal-pribadi) |
| `/usaha/pengiriman` | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) · [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| `/usaha/menu-harian` | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| `/usaha/belanja` | [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) · [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| `/usaha/pesan-whatsapp` | [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) |
| `/usaha/notifikasi` | [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) |
| `/usaha/analisis` | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| `*` | [Halaman tidak ditemukan](#halaman-tidak-ditemukan) |
| `/usaha/pesanan` | [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) · [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) · [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) · [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) · [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| `/usaha/pelanggan` | [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) |
| `/usaha/stok` | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) · [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) |
| `/usaha/tugas` | [Tugas dan penugasan](#tugas-dan-penugasan) · [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| `/usaha/kendala` | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| `/usaha/keuangan` | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) · [Tagihan dan pembayaran](#tagihan-dan-pembayaran) · [Tagihan kolektif dan alokasi](#tagihan-kolektif-dan-alokasi) · [Bukti pembayaran privat](#bukti-pembayaran-privat) |
| `/usaha/anggota` | [Anggota dan hak akses](#anggota-dan-hak-akses) · [Buat dan cabut undangan](#buat-dan-cabut-undangan) |
| `/usaha/kalkulator` | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| `/usaha/kapasitas` | [Cek kapasitas dapur](#cek-kapasitas-dapur) |
| `/usaha/kelayakan` | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| `/usaha/harga` | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| `/usaha/simulasi` | [Simulasi alternatif](#simulasi-alternatif) |

## Komponen bersama

21 komponen JSX bersama dihitung satu kali per fungsi dalam tabel ini. Termasuk kerangka yang membungkus beberapa halaman serta komponen lokal yang dipakai ulang lintas tampilan. Hook, kelas CSS, ikon pustaka dan komponen satu halaman tidak masuk hitungan.

| Komponen | Berkas | Fungsi dan dampak |
| --- | --- | --- |
| `BrandLink` | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) | Logo bertaut ke awal secara default dan menerima tujuan atau artwork khusus. Favicon memakai logo simbol Page 2 di [frontend/public/favicon.svg](../frontend/public/favicon.svg). |
| `ActionLink` | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) | Tautan bergaya tombol dengan variant. Dipakai landing, panduan, akses akun dan halaman gagal. |
| `ChoiceField` | [ChoiceField.jsx](../frontend/src/components/ui/ChoiceField.jsx) | Pilihan radio responsif untuk opsi tetap yang singkat pada form onboarding, demo, transaksi, pengiriman, dan RecordForm. Pilihan data dinamis tetap menggunakan select. |
| `Heritage` | [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx) | Menata potongan ornamen dari props parts untuk autentikasi, AccountFrame dan anyaman navbar. Fungsi bernama sama di Welcome bersifat lokal. |
| `AccountFrame` | [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx) | Bingkai foto, gelombang, watermark dan tombol kembali untuk undangan, pemulihan, sandi dan konfirmasi akun. |
| `Picker` | [Picker.jsx](../frontend/src/features/auth/Picker.jsx) | Pembungkus ruang usaha dan demo. Properti demo mengganti ilustrasi dan judul. Tombol kembali memakai ikon vector tanpa teks visual. |
| `BusinessRow` | [Picker.jsx](../frontend/src/features/auth/Picker.jsx) | Avatar huruf, nama, peran dan deskripsi di BusinessPicker dan DemoPicker. |
| `Challenge` | [Challenge.jsx](../frontend/src/features/auth/Challenge.jsx) | Widget lewat useChallenge untuk login, pendaftaran dan pemulihan. Hanya tampil bila site key tersedia. |
| `Field` | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) | Label, input dan kesalahan pada login serta pendaftaran. |
| `ResumeBusiness` | [ResumeBusiness.jsx](../frontend/src/features/auth/ResumeBusiness.jsx) | Memulihkan akses dan menampilkan status sebelum rute usaha atau keluar. |
| `WorkspaceLayout` | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Kerangka seluruh anak /usaha, termasuk header, Outlet dan dua panel. Onboarding memakai route tersendiri. |
| `AppNav` | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Navbar mobile. menus, sectionByRoute dan mobileGlyphs menentukan tombol, kelompok aktif dan ikon. |
| `DesktopNav` | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Sidebar desktop. desktopLinks dan cabang peran menentukan urutan, ikon dan label. |
| `Permission` | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Memeriksa izin halaman yang dibungkus dan mengarahkan ke /usaha jika ditolak. Settings dan Setup memeriksa sendiri. |
| `RecordForm` | [Records.jsx](../frontend/src/features/workspace/Records.jsx) | Form berbasis descriptions untuk pelanggan, persediaan, pesanan, tugas, kendala, transaksi dan anggota demo. |
| `OrderReview` | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) | Tinjau biaya, penawaran dan persetujuan di daftar pesanan serta cek kelayakan. |
| `MenuPhoto` | [MenuPhoto.jsx](../frontend/src/features/workspace/MenuPhoto.jsx) | Gambar produk di menu dan pesanan. Gambar asli dimuat dengan akses sementara, data WebP lokal hanya untuk demo. |
| `Row` | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) | Baris pintasan SimpleHome dan TeamHome, termasuk label, ikon dan keterangan. |
| `ToolForm` | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) | Form dan hasil lima alat. Perubahan tanpa syarat type menyentuh kelima route. |
| `FeaturePhoto` | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx) | Memilih foto sesuai lebar 1024 px untuk pesanan, menu, bantuan, beranda tim, dan foto editorial operasional melalui `FeatureStory`. |
| `FeatureStory` | [FeatureStory.jsx](../frontend/src/features/workspace/FeatureStory.jsx) | Foto editorial untuk persediaan, tugas, jadwal standar, pengemasan, keuangan dan analisis. Tugas pribadi pekerja dan jadwal ringkas tidak menampilkan foto tim. |

### Navigasi per aktor

| Kondisi | Mobile | Desktop |
| --- | --- | --- |
| Pekerja | Beranda, tugas, jadwal, profil | Beranda, tugas, jadwal, profil, laporkan kendala |
| Pemilik Mandiri atau Tim | Beranda, Pesanan, Dapur, Keuangan, Lainnya | Lima kelompok yang sama. Sidebar dapat diringkas. |
| Admin | Beranda, Pesanan, Dapur, Keuangan bila diberi izin, Lainnya | DesktopNav menyaring kelompok dengan izin yang sama. |

Ubah header di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) pada `workspace-top`, `menuTitle`, `homeTitle` dan `workspace-top-actions`. Tombol kembali mempertimbangkan riwayat. Bagian `sectionByRoute` memetakan subhalaman ke tab induk. Buka [tabel panel](#panel-notifikasi-dan-profil) untuk overlay. [Kembali ke daftar isi](#daftar-isi).

## Gaya global

| Elemen | Sumber | Bagian dan jangkauan |
| --- | --- | --- |
| Logo | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx), [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx), [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · [global.css](../frontend/src/styles/global.css) | `.brand`, `.brand-mark`, `.brand-wordmark`. Gambar bawaan [imgSimbolP.svg](../frontend/src/assets/imgSimbolP.svg), [imgTulisanPawon.svg](../frontend/src/assets/imgTulisanPawon.svg). Header memakai [nav-mark.svg](../frontend/src/assets/nav-mark.svg), [nav-word.svg](../frontend/src/assets/nav-word.svg). Sidebar memakai [sidebar-Mark.svg](../frontend/src/assets/sidebar-Mark.svg), [sidebar-Brand.svg](../frontend/src/assets/sidebar-Brand.svg). |
| Layout dan header | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx), [workspace.css](../frontend/src/styles/workspace.css) | `.workspace-shell`, `.workspace-main`, `.workspace-top`, `.workspace-back`, `.workspace-skip`. Lihat juga `:has()` di CSS per fitur. |
| Navbar dan sidebar | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx), [workspace.css](../frontend/src/styles/workspace.css) | `.workspace-sidebar nav[aria-label="Navigasi usaha"]`, `.workspace-nav-icon`, `.desktop-workspace-nav`, `.workspace-shell--collapsed`, `.sidebar-toggle`, `.sidebar-exit`. Hover nonaktif sementara setelah navigasi agar tidak tertinggal. |
| Button | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx), [global.css](../frontend/src/styles/global.css), [workspace.css](../frontend/src/styles/workspace.css) | `.action`, `.action--primary`, `.action--outline` lintas halaman. Tombol form sering berupa button langsung. `.bank-primary` di [menuBank.css](../frontend/src/features/workspace/menuBank.css), `.manage-button` di [business.css](../frontend/src/features/workspace/business.css). |
| Input dan pilihan radio | [Records.jsx](../frontend/src/features/workspace/Records.jsx), [ChoiceField.jsx](../frontend/src/components/ui/ChoiceField.jsx), [global.css](../frontend/src/styles/global.css) | Field teks tetap `.form-field`; opsi tetap memakai `.choice-field` dan `.choice-option`. Pilihan dinamis tetap menggunakan select. |
| Select dan panel dropdown | [dropdown-chevron.svg](../frontend/src/assets/dropdown-chevron.svg), [global.css](../frontend/src/styles/global.css), [operations.css](../frontend/src/features/workspace/operations.css), [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Select memakai panah vector bersama. Dropdown header berupa details dan summary; keduanya tidak diubah oleh `ChoiceField`. |
| Modal dan bottom sheet | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx), [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx), [Records.jsx](../frontend/src/features/workspace/Records.jsx), [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx), [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) | `.header-panel` dan `.alert-panel` adalah panel lokal. Konfirmasi native `window.confirm` mengikuti browser. Tidak ditemukan komponen modal atau bottom sheet global. |
| Card | [workspace.css](../frontend/src/styles/workspace.css) · [menuBank.css](../frontend/src/features/workspace/menuBank.css), [roleHome.css](../frontend/src/features/workspace/roleHome.css), [settings.css](../frontend/src/features/workspace/settings.css) | `.workspace-card` memiliki padding 16 px dan radius 18 px. `.bank-card`, `.role-box` dan `.settings-card` memiliki gaya tersendiri. |
| Badge dan status | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx), [Records.jsx](../frontend/src/features/workspace/Records.jsx), [Overview.jsx](../frontend/src/features/workspace/Overview.jsx), [workspace.css](../frontend/src/styles/workspace.css) | Status dicetak sebagai teks, span, strong atau label aksi pada cabang masing-masing. Tidak ditemukan komponen Badge bersama. Cari `row.status`, `order.status`, `role="status"` dan `role="alert"`. |
| Tipografi | [main.jsx](../frontend/src/app/main.jsx), [Layout.jsx](../frontend/src/features/workspace/Layout.jsx), [global.css](../frontend/src/styles/global.css), [workspace.css](../frontend/src/styles/workspace.css) | Nunito 400/700, Lora 600 untuk h1 dasar dan heading tertentu, Inter latin di Layout. Pilihan aksesibilitas mendukung kecil, normal dan besar melalui `data-text-size`. |
| Palet dan token | [global.css](../frontend/src/styles/global.css) | `:root` memuat `--ink` #203b30, `--green` #3b5c3d, `--cream` #fffdf8, `--line` #ddd7c5 dan `--rust` #854322. Beberapa warna literal, radius, bayangan dan durasi ditulis langsung di CSS fitur. |
| Ornamen dan pattern | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx), [AccessArt.js](../frontend/src/features/auth/AccessArt.js), [AccountArt.js](../frontend/src/features/auth/AccountArt.js), [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) | Welcome memiliki Heritage lokal. AccessArt menyiapkan logo dan watermark login/daftar. AccountArt memilih waves, mark, word, tiles, watermark dan image. Header memakai nav-weave. |
| Breakpoint | [global.css](../frontend/src/styles/global.css) · [workspace.css](../frontend/src/styles/workspace.css) · [picker.css](../frontend/src/features/auth/picker.css), [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx), [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [home.css](../frontend/src/features/workspace/home.css) | Lebar minimum body 320 px. Form masuk disesuaikan lagi di 768–1023 px. Picker dan AccountFrame memakai 960 px. Navigasi usaha berubah pada 1024 px; layout laptop 1024–1359 px lebih ringkas. Ada pengecualian 355, 360 dan 550 px. |
| Animasi | [workspace.css](../frontend/src/styles/workspace.css) · [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [picker.css](../frontend/src/features/auth/picker.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) | `pawon-dissolve` untuk konten 200 ms dan panel 150 ms, `pawon-nav-active` untuk ikon. `account-dissolve` juga menargetkan .auth dan .welcome. `picker-in` untuk pemilih. Periksa prefers-reduced-motion dan urutan CSS. |
| Kelas utilitas dan ikon | [package.json](../frontend/package.json), [vite.config.js](../frontend/vite.config.js), [global.css](../frontend/src/styles/global.css), [LogoutMobileArt.jsx](../frontend/src/features/workspace/LogoutMobileArt.jsx), [LogoutDesktopArt.jsx](../frontend/src/features/workspace/LogoutDesktopArt.jsx) | Tailwind diimpor dari global.css. Beberapa posisi dekorasi ditulis di className JSX. Ikon Lucide berasal dari paket, tanpa file SVG lokal terpisah untuk tiap ikon. |

### Gaya per fitur

- [welcome.css](../frontend/src/features/welcome/welcome.css) mengatur foto, teks dan panel panduan. Di bawah 960 px komposisi satu kolom.
- [operations.css](../frontend/src/features/workspace/operations.css) mengatur tampilan operasional, termasuk latar menurut `data-page` di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx). Lebar 1024 px memicu layout desktop. Aturan kartu juga memengaruhi form dan kalender.
- [records.css](../frontend/src/features/workspace/records.css) mengatur daftar, pencarian, indikator stok dan tab tugas. Dua kolom aktif dari 960 px. Ubah `RecordList` atau `StockRow` di [Records.jsx](../frontend/src/features/workspace/Records.jsx) untuk struktur isinya.
- [splash.css](../frontend/src/features/auth/splash.css) mengatur splash saat halaman publik dibuka dan saat pemulihan sesi.

## Sumber data

| Alur | File yang perlu dibaca | Yang dikendalikan |
| --- | --- | --- |
| Masuk dan sesi | [auth.js](../frontend/src/services/auth.js), [schemas.js](../frontend/src/features/auth/schemas.js), [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx), [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx), [Challenge.jsx](../frontend/src/features/auth/Challenge.jsx) | Klien Supabase, callback PKCE, validasi, konfirmasi email, CAPTCHA dan pemulihan. |
| Akses | [main.jsx](../frontend/src/app/main.jsx), [session.js](../frontend/src/stores/session.js), [Layout.jsx](../frontend/src/features/workspace/Layout.jsx), [app.js](../backend/src/app.js), [policy.js](../backend/src/policy.js) | Pemilik memiliki seluruh izin. Admin memiliki orders dan kitchen dengan opsi tools, finance serta confirm. Pekerja dibatasi tugas sendiri. Guard UI terpisah dari pemeriksaan API. |
| Usaha aktif | [ResumeBusiness.jsx](../frontend/src/features/auth/ResumeBusiness.jsx), [BusinessPicker.jsx](../frontend/src/features/auth/BusinessPicker.jsx), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [operations.js](../backend/src/operations.js) | BusinessPicker memilih usaha. useWorkspace membaca melalui React Query. useWorkspaceUpdate mengirim command dengan revisi. Jangan mengubah validasi transaksi saat mengedit tampilan. |
| Demo | [session.js](../frontend/src/stores/session.js), [workspace.js](../frontend/src/services/workspace.js), [demoBackup.js](../frontend/src/services/demoBackup.js), [demoInvites.js](../frontend/src/services/demoInvites.js) | Data awal di initial, profil di profiles. sessionStorage per tab. Pemulihan JSON, undangan dan transaksi latihan berbeda dari akun asli. |
| Gambar dan sinkronisasi | [cloud.js](../frontend/src/services/cloud.js), [MenuPhoto.jsx](../frontend/src/features/workspace/MenuPhoto.jsx), [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx), [media.js](../backend/src/media.js) | Foto menu dan bukti bersifat dinamis. watchBusiness mengamati WorkspaceSignal, cache juga dimuat ulang berkala. |
| Perhitungan | [calculations.js](../frontend/src/features/workspace/calculations.js), [orderRecipe.js](../frontend/src/features/workspace/orderRecipe.js), [orderReview.js](../frontend/src/features/workspace/orderReview.js), [productionWindow.js](../frontend/src/features/workspace/productionWindow.js), [financialSummary.js](../frontend/src/features/workspace/financialSummary.js) | Kebutuhan bahan, harga, jadwal dan angka analisis. Untuk mengganti format saja cari pemanggil JSX sebelum menyentuh rumus. |

Rujukan lain tersedia pada [API_CONTRACT.md](../docs/API_CONTRACT.md), [SECURITY.md](../docs/SECURITY.md), [TEST_REPORT.md](../docs/TEST_REPORT.md). [Kembali ke daftar isi](#daftar-isi).

## Batas implementasi

Peta memuat **64 entri edit**. Tabel berikut mencatat 21 entri dengan batas khusus, termasuk alur gabungan, kondisi yang berbeda dari referensi, dan fitur terbatas. Angka tersebut tidak menyatakan semuanya rusak.

| Entri | Batas pada implementasi saat ini |
| --- | --- |
| [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) | Pratinjau personal hanya tersedia pada demo. Undangan asli memakai kode. |
| [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) | Kalender yang ditautkan berisi tugas. Tidak ada kalender pesanan tersendiri. |
| [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) | Dialog jenis pesanan tersedia. Keduanya masih berbagi form dan field yang sama. |
| [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) | Detail menyatu dengan daftar. Riwayat keputusan dari API belum memiliki layar khusus. |
| [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) | Belum ada layar penawaran kedaluwarsa atau override batas laba. |
| [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) | Layar perbandingan A/B/C terpisah belum dibuat. |
| [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) | Belum ada layar detail, edit atau riwayat pelanggan. |
| [Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) | Frame Bank data hanya acuan terdekat. Dapur berupa kumpulan pintasan. |
| [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) | Tambah komponen menyatu dalam form, tanpa lembar bawah. |
| [Menu harian dan bagikan](#menu-harian-dan-bagikan) | Belum ada pengiriman langsung atau layar berbagi mandiri. |
| [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) | Rincian biaya selain bahan tersedia. Perubahan harga tidak mengubah tagihan lama. |
| [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) | Hasil cepat berupa indikasi. Keputusan resmi melalui penawaran dan konfirmasi. |
| [Simulasi alternatif](#simulasi-alternatif) | Perbandingan alternatif tidak diarsipkan setelah panel ditutup. |
| [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) | Bank bahan menyatu dengan persediaan. |
| [Batch dan hasil memasak](#batch-dan-hasil-memasak) | Tautan Periksa pengemasan dapat muncul untuk Pekerja setelah selesai, meskipun tujuan memerlukan kitchen. |
| [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) | Belum ada rincian tindak lanjut kendala dapur. Masalah pengiriman punya alur sendiri. |
| [Anggota dan hak akses](#anggota-dan-hak-akses) | Izin tambahan berlaku bagi kelompok Admin dalam usaha. Belum ada izin per individu seperti contoh Dewi. |
| [Buat dan cabut undangan](#buat-dan-cabut-undangan) | Kode asli dibagikan manual. Tautan contoh hanya untuk demo. |
| [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) | Saldo kas tercatat, proyeksi sisa tagihan dan riwayat transaksi. Pengeluaran memakai kategori yang dicatat pada nama transaksi sesuai kontrak backend. |
| [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) | Biaya aktual memerlukan harga saat produksi dan biaya pesanan lengkap. Ketepatan waktu belum tersedia. |
| [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) | Admin tidak mendapat tautan profil di panel. Jika membuka URL langsung, judul mengikuti peran. |

### Desain tanpa halaman tersendiri

| Referensi | Padanan yang ditemukan |
| --- | --- |
| [Splash](#f48) | Saat memulihkan ruang, [ResumeBusiness.jsx](../frontend/src/features/auth/ResumeBusiness.jsx) menampilkan logo dan status. Saat aplikasi dibuka, [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) menampilkan splash, lalu panduan dan pendaftaran. |
| [Kondisi sistem](#f47), [kosong](#f80), [loading](#f81), [error](#f82), [berhasil](#f83) | Pesan lokal di [ResumeBusiness.jsx](../frontend/src/features/auth/ResumeBusiness.jsx), [Records.jsx](../frontend/src/features/workspace/Records.jsx), [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx), [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx). Belum ada kumpulan halaman status global. |
| [Penawaran kedaluwarsa](#f101) | Tidak ada layar khusus di [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx), [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx). |
| Pilih tipe, pesan lagi, kalender pesanan | Dialog di [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) lalu select di form. Salin dari detail pesanan untuk membuka draf baru. Kalender membuka agenda dan tugas di [ProductionCalendar.jsx](../frontend/src/features/workspace/ProductionCalendar.jsx). |
| Izin dan keputusan berisiko | Belum ada antarmuka override pemilik dengan alasan. Tombol konfirmasi rutin mengikuti izin confirm. Akses Tim dan pengaturan tetap untuk Pemilik walaupun desain Admin lengkap memuat variasi lain. |

[Rancangan final v2.2](https://docs.google.com/document/d/1lcH7vN4Z-Xc-PuTsmTcEl7D2Y4rJvLEkNxy4zvaDX7w/edit) menggunakan versi v2.2 pada isi dokumen, sementara judul Drive masih menyebut v2.1. [Kembali ke daftar isi](#daftar-isi).

## Autentikasi dan onboarding

[Halaman awal](#halaman-awal) · [Panduan tiga langkah](#panduan-tiga-langkah) · [Masuk](#masuk) · [Daftar usaha dan anggota](#daftar-usaha-dan-anggota) · [Pemulihan dan email terkirim](#pemulihan-dan-email-terkirim) · [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) · [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim) · [Buat atau ubah kata sandi](#buat-atau-ubah-kata-sandi) · [Verifikasi akun](#verifikasi-akun) · [Jelajahi mode demo](#jelajahi-mode-demo) · [Onboarding empat langkah](#onboarding-empat-langkah) · [Konfirmasi keluar](#konfirmasi-keluar) · [Halaman tidak ditemukan](#halaman-tidak-ditemukan)

### Halaman awal

**Ada** · `/` · Publik, sebelum memilih usaha

Tampilkan logo simbol dan wordmark PAWON berdampingan selama 1,2 detik, lalu lanjutkan ke langkah pertama panduan. Panduan terakhir dan tautan lewati membuka pendaftaran.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) → `Welcome` (baris 46) |
| Perubahan Page 2 | Splash memakai latar Page 2 dan logo simbol node 297:18630 dengan wordmark berdampingan. |
| Berkas terkait | [splash.css](../frontend/src/features/auth/splash.css), [favicon.svg](../frontend/public/favicon.svg) |
| Cakupan file | Periksa juga [Panduan tiga langkah](#panduan-tiga-langkah) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | Konten statis atau navigasi React Router |
| Desain Figma | [48 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30650) [48 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57717) · [Logo P](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18630) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) → `Welcome` · `.splash` |
| Warna dan latar | [splash.css](../frontend/src/features/auth/splash.css) · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [splash.css](../frontend/src/features/auth/splash.css) |
| Ukuran dan jarak | [splash.css](../frontend/src/features/auth/splash.css) · ukuran logo dan loader |
| Kartu atau blok konten | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · logo Figma sebagai ikon aplikasi |
| Tombol atau tautan | Splash berpindah otomatis ke panduan; langkah akhir menuju `/daftar`. |
| Foto dan ilustrasi | Logo [favicon.svg](../frontend/public/favicon.svg) diekspor dari Page 2. |
| Desktop | [splash.css](../frontend/src/features/auth/splash.css) · ukuran logo dan dekorasi desktop |
| Mobile | [splash.css](../frontend/src/features/auth/splash.css) · logo menyesuaikan viewport |
| Animasi dan interaksi | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · [splash.css](../frontend/src/features/auth/splash.css) · mengikuti `prefers-reduced-motion` |
| Modal dan dropdown | Tidak ada. Splash dilanjutkan otomatis setelah 1,2 detik. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Panduan tiga langkah

**Ada** · `/panduan/:step` · Publik, sebelum memilih usaha

Ubah array guide secara berurutan. Langkah 1 pesanan, 2 kapasitas, 3 alur. Parameter tidak valid kembali ke 1; lewati atau daftar dari langkah terakhir menuju `/daftar`.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) → `Guide` (baris 68) |
| Perubahan Page 2 | Tiga foto panduan per perangkat. Layout desktop dua kolom dengan daftar manfaat dan ikon Figma. Langkah terakhir membuka pendaftaran. |
| Berkas terkait | [welcome.css](../frontend/src/features/welcome/welcome.css) |
| Cakupan file | Periksa juga [Halaman awal](#halaman-awal) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | Konten statis atau navigasi React Router |
| Desain Figma | [49 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30797) [49 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57864) · [50 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31000) [50 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58084) · [51 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31203) [51 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58304) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) → `Guide` · `.welcome--guide` |
| Warna dan latar | [welcome.css](../frontend/src/features/welcome/welcome.css) · `.welcome--guide` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [welcome.css](../frontend/src/features/welcome/welcome.css) → `.welcome--guide h1` · teks di [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · aturan dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [welcome.css](../frontend/src/features/welcome/welcome.css) · `.welcome--guide` dan `.guide-progress` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · `.guide-progress` di [welcome.css](../frontend/src/features/welcome/welcome.css). |
| Tombol atau tautan | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · `.guide-navigation` di [welcome.css](../frontend/src/features/welcome/welcome.css) |
| Foto dan ilustrasi | [panduan-pesanan-desktop.webp](../frontend/src/assets/page2/panduan-pesanan-desktop.webp) · [panduan-pesanan-mobile.webp](../frontend/src/assets/page2/panduan-pesanan-mobile.webp) · [panduan-kapasitas-desktop.webp](../frontend/src/assets/page2/panduan-kapasitas-desktop.webp) · [panduan-kapasitas-mobile.webp](../frontend/src/assets/page2/panduan-kapasitas-mobile.webp) · [panduan-alur-desktop.webp](../frontend/src/assets/page2/panduan-alur-desktop.webp) · [panduan-alur-mobile.webp](../frontend/src/assets/page2/panduan-alur-mobile.webp) · [aset global.css](#aset-globalcss) · [aset Welcome](#aset-welcome) · [aset PublicControls](#aset-publiccontrols) · [aset welcome.css](#aset-welcomecss) |
| Desktop | [welcome.css](../frontend/src/features/welcome/welcome.css) · Posisi .welcome-image |
| Mobile | [welcome.css](../frontend/src/features/welcome/welcome.css) · Latar .guide-2 dan .guide-3 |
| Animasi dan interaksi | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) → `Guide` · [workspace.css](../frontend/src/styles/workspace.css) + [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx) · Titik langkah, lewati, kembali, lanjut dan mulai berupa Link. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Masuk

**Ada** · `/masuk` · Publik, sebelum memilih usaha

Pilih forms.login. Field dibagi dengan daftar. Foto Page 2 berganti otomatis tiap 4,5 detik; label dekoratif dihilangkan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` (baris 45) |
| Perubahan Page 2 | Banner responsif berisi tiga foto yang berganti otomatis. Tombol demo tetap tersedia untuk akses tanpa akun. |
| Cakupan file | Periksa juga [Daftar usaha dan anggota](#daftar-usaha-dan-anggota) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx), [Challenge.jsx](../frontend/src/features/auth/Challenge.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js), [schemas.js](../frontend/src/features/auth/schemas.js), [AccessArt.js](../frontend/src/features/auth/AccessArt.js) |
| Desain Figma | [2 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18874) [2 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58743) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` · `.auth--login` |
| Warna dan latar | [global.css](../frontend/src/styles/global.css) · `.auth--login` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [global.css](../frontend/src/styles/global.css) → `.auth .auth-panel h1` · teks di [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · aturan bersama |
| Ukuran dan jarak | [global.css](../frontend/src/styles/global.css) · `.auth--login` dan `.auth-panel` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · `.auth-panel` di [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · `.auth-links` di [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [masuk-desktop.webp](../frontend/src/assets/page2/masuk-desktop.webp), [landing-desktop.webp](../frontend/src/assets/page2/landing-desktop.webp) dan padanan mobile · [aset AuthPage](#aset-authpage) |
| Desktop | [global.css](../frontend/src/styles/global.css) · .auth-desktop-brand dan .access-backdrop |
| Mobile | [global.css](../frontend/src/styles/global.css) · .auth-banner dan .demo-entry |
| Animasi dan interaksi | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` · [workspace.css](../frontend/src/styles/workspace.css) + [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · CAPTCHA bersyarat. ?undangan=1 mempertahankan tujuan tim. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Daftar usaha dan anggota

**Ada** · `/daftar` · Publik, sebelum memilih usaha

Ubah forms.register atau cabang joining ketika ?undangan=1. Foto Page 2 berganti otomatis tiap 4,5 detik; notice mengganti form dengan AccountFrame sent setelah pendaftaran.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` (baris 45) |
| Perubahan Page 2 | Banner responsif berisi tiga foto yang berganti otomatis. Field dan pesan validasi tetap aktif. |
| Cakupan file | Periksa juga [Masuk](#masuk) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx), [Challenge.jsx](../frontend/src/features/auth/Challenge.jsx), [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js), [schemas.js](../frontend/src/features/auth/schemas.js), [AccessArt.js](../frontend/src/features/auth/AccessArt.js), [AccountArt.js](../frontend/src/features/auth/AccountArt.js) |
| Desain Figma | [3 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19165) [3 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59041) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` · `.auth--register` |
| Warna dan latar | [global.css](../frontend/src/styles/global.css) · `.auth--register` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [global.css](../frontend/src/styles/global.css) → `.auth .auth-panel h1` · teks di [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · aturan bersama |
| Ukuran dan jarak | [global.css](../frontend/src/styles/global.css) · `.auth--register` dan `.auth-panel` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · `.auth-panel` di [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · `.action--primary` di [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [daftar-desktop.webp](../frontend/src/assets/page2/daftar-desktop.webp), [pemilik-desktop.webp](../frontend/src/assets/page2/pemilik-desktop.webp) dan padanan mobile · [aset AuthPage](#aset-authpage) |
| Desktop | [global.css](../frontend/src/styles/global.css) · Kolom .auth--register dan registerWide |
| Mobile | [global.css](../frontend/src/styles/global.css) · Foto dan watermark mobile |
| Animasi dan interaksi | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) → `AuthPage` · [workspace.css](../frontend/src/styles/workspace.css) + [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx) · Nama, email, sandi dan CAPTCHA. Validasi ada pada Field. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Pemulihan dan email terkirim

**Ada** · `/lupa-kata-sandi` · Publik, sebelum memilih usaha

Ubah form email atau cabang sent. Bingkai menggunakan kunci recover lalu sent di accountArt.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `RecoveryPage` (baris 15) |
| Perubahan Page 2 | Foto baru 350 × 182 atau 560 × 378. Panel email terkirim tanpa foto. |
| Cakupan file | Periksa juga [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx), [Challenge.jsx](../frontend/src/features/auth/Challenge.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [schemas.js](../frontend/src/features/auth/schemas.js), [AccountArt.js](../frontend/src/features/auth/AccountArt.js) |
| Desain Figma | [52 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31426) [52 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59308) · [53 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31673) [53 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59555) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `RecoveryPage` · `.account-frame--recover` |
| Warna dan latar | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · `.account-frame--recover` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) → `.account-sheet h1` · teks di [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) · `.account-frame--recover` dan `.account-sheet` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · `.account-sheet` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · `.action--rust` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [pulihkan-desktop.webp](../frontend/src/assets/page2/pulihkan-desktop.webp) · [pulihkan-mobile.webp](../frontend/src/assets/page2/pulihkan-mobile.webp) · [aset global.css](#aset-globalcss) · [aset AccountHelp](#aset-accounthelp) · [aset AccountArt.js](#aset-accountartjs) |
| Desktop | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · Lebar .account-sheet mulai 960 px |
| Mobile | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · .account-return dan input |
| Animasi dan interaksi | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `RecoveryPage` · [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · Tombol Buka tautan pemulihan membentangkan petunjuk lewat instructions. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Undangan tim dan undangan tidak berlaku

**Sebagian** · `/undangan` · Publik, sebelum memilih usaha

Undangan asli menuju /akun?undangan=1 atau /daftar?undangan=1. InvalidInvite untuk ?status=tidak-berlaku. DemoInvite untuk parameter demo pada sesi latihan. **Batas** — Pratinjau personal hanya tersedia pada demo. Undangan asli memakai kode.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `InvitePage` (baris 72) |
| Perubahan Page 2 | Foto undangan sesuai peran. Panel kode asli dan pratinjau demo tetap memiliki alur terpisah. |
| Cakupan file | Periksa juga [Pemulihan dan email terkirim](#pemulihan-dan-email-terkirim) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx), [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [demoInvites.js](../frontend/src/services/demoInvites.js), [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [AccountArt.js](../frontend/src/features/auth/AccountArt.js) |
| Desain Figma | [4 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19425) [4 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60215) · [175 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107880) [175 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108862) · [139 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50757) [139 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60413) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `InvitePage` · `.account-frame--invite` |
| Warna dan latar | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · `.account-frame--invite` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) → `.account-sheet h1` · teks di [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) · `.account-frame--invite` dan `.account-sheet` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · `.account-sheet` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · `.action--outline` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [undangan-desktop.webp](../frontend/src/assets/page2/undangan-desktop.webp) · [undangan-mobile.webp](../frontend/src/assets/page2/undangan-mobile.webp) · [undangan-admin-desktop.webp](../frontend/src/assets/page2/undangan-admin-desktop.webp) · [undangan-admin-mobile.webp](../frontend/src/assets/page2/undangan-admin-mobile.webp) · [aset global.css](#aset-globalcss) · [aset AccountHelp](#aset-accounthelp) · [aset AccountArt.js](#aset-accountartjs) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · Pilih lapisan desktop pada accountArt |
| Mobile | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · .account-frame--admin dan .account-frame--invite |
| Animasi dan interaksi | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) → `InvitePage` · [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx) · ?contoh=1 dan ?peran=admin hanya pratinjau demo. Form kode ada di BusinessPicker. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Pilih ruang dan gabung tim

**Ada** · `/akun` atau `/ruang-usaha` · Pengguna Supabase yang masuk, sebelum atau sesudah memilih usaha

Kedua URL memakai komponen sama. BusinessPicker menampilkan keanggotaan aktif, keadaan kosong, nama usaha dan kode. Daftar memakai BusinessRow.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` (baris 42) |
| Perubahan Page 2 | Foto pemilih ruang sesuai desktop, tanpa pemotongan berbasis persentase lama. |
| Cakupan file | Periksa juga [Buat atau ubah kata sandi](#buat-atau-ubah-kata-sandi), [Verifikasi akun](#verifikasi-akun) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Picker.jsx](../frontend/src/features/auth/Picker.jsx), [BusinessPicker.jsx](../frontend/src/features/auth/BusinessPicker.jsx), [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js), [businessApi.js](../frontend/src/services/businessApi.js) |
| Desain Figma | [86 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39745) [86 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59967) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` · `.picker-body` |
| Warna dan latar | [picker.css](../frontend/src/features/auth/picker.css), [global.css](../frontend/src/styles/global.css) · `.picker-body` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [picker.css](../frontend/src/features/auth/picker.css) → `.picker-row strong` · teks di [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [picker.css](../frontend/src/features/auth/picker.css) + [global.css](../frontend/src/styles/global.css) · `.picker-body` dan `.picker-row` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `.picker-row` di [picker.css](../frontend/src/features/auth/picker.css) + [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `.picker-link` di [picker.css](../frontend/src/features/auth/picker.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [pilih-ruang.webp](../frontend/src/assets/page2/pilih-ruang.webp) · [aset picker.css](#aset-pickercss) · [aset global.css](#aset-globalcss) · [aset Picker](#aset-picker) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [picker.css](../frontend/src/features/auth/picker.css), [global.css](../frontend/src/styles/global.css) · .picker-art mulai 960 px |
| Mobile | [picker.css](../frontend/src/features/auth/picker.css), [global.css](../frontend/src/styles/global.css) · Satu kolom .picker-body |
| Animasi dan interaksi | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` · [picker.css](../frontend/src/features/auth/picker.css) untuk transisi bersama |
| Modal dan dropdown | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · details Terima undangan tim terbuka saat ?undangan=1. Form membuat usaha disembunyikan pada alur itu. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Buat atau ubah kata sandi

**Ada** · `/akun/sandi` · Pengguna Supabase yang masuk, sebelum atau sesudah memilih usaha

Cabang reset memuat dua bidang. changePassword memeriksa kecocokan. updated menampilkan opsi keluar setelah simpan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` (baris 42) |
| Perubahan Page 2 | Foto dan bingkai baru pada AccountFrame. Penggantian kata sandi tetap melalui Auth. |
| Cakupan file | Periksa juga [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim), [Verifikasi akun](#verifikasi-akun) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [AccountFrame.jsx](../frontend/src/features/auth/AccountFrame.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js), [AccountArt.js](../frontend/src/features/auth/AccountArt.js) |
| Desain Figma | [138 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50558) [138 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59768) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` · `.account-sheet` |
| Warna dan latar | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · `.account-sheet` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) → `.account-sheet h1` · teks di [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) · `.account-sheet` dan `.form-field` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `.form-field` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `.action--primary` di [accountFrame.css](../frontend/src/features/auth/accountFrame.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [sandi-desktop.webp](../frontend/src/assets/page2/sandi-desktop.webp) · [sandi-mobile.webp](../frontend/src/assets/page2/sandi-mobile.webp) · [aset global.css](#aset-globalcss) · [aset AccountArt.js](#aset-accountartjs) |
| Desktop | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · Kolom gambar .account-scene |
| Mobile | [accountFrame.css](../frontend/src/features/auth/accountFrame.css), [global.css](../frontend/src/styles/global.css) · Label dan input .form-field |
| Animasi dan interaksi | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `AccountSession` · [accountFrame.css](../frontend/src/features/auth/accountFrame.css) untuk transisi bersama |
| Modal dan dropdown | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · Kesalahan perbandingan dan pesan simpan muncul di panel. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Verifikasi akun

**Ada** · `/akun/verifikasi` · Penerima tautan verifikasi atau pemulihan

verify menukar kode PKCE dan memilih /akun, /akun?undangan=1 atau /akun/sandi. Ubah pesan status dan kegagalan di VerifyAccount.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `VerifyAccount` (baris 11) |
| Cakupan file | Periksa juga [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim), [Buat atau ubah kata sandi](#buat-atau-ubah-kata-sandi) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js) |
| Desain Figma | Tidak ditemukan frame khusus yang dapat dipastikan |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `VerifyAccount` · `.auth-panel` |
| Warna dan latar | [global.css](../frontend/src/styles/global.css) · `.auth-panel` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [global.css](../frontend/src/styles/global.css) → `.auth-panel h1` · teks di [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · aturan bersama |
| Ukuran dan jarak | [global.css](../frontend/src/styles/global.css) · `.auth-panel` dan `h1` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `h1` di [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · `.action` di [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [aset global.css](#aset-globalcss) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [global.css](../frontend/src/styles/global.css) · Lebar maksimum panel tanpa .auth |
| Mobile | [global.css](../frontend/src/styles/global.css) · Padding .auth-panel |
| Animasi dan interaksi | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) → `VerifyAccount` · tanpa animasi khusus |
| Modal dan dropdown | [AccountSession.jsx](../frontend/src/features/auth/AccountSession.jsx) · Tautan salah menampilkan aksi kembali ke masuk. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Jelajahi mode demo

**Demo** · `/demo` · Pengunjung yang memilih demo, Pemilik, Admin atau Pekerja contoh

Ubah descriptions di DemoPicker, daftar nama dan peran di demoProfiles. choose membuka /usaha. Data hanya berlaku di tab latihan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `DemoPicker` (baris 31) |
| Perubahan Page 2 | Foto dapur Page 2 pada panel desktop. Pemilih tiga aktor tetap lokal. |
| Cakupan file | Periksa juga [Onboarding empat langkah](#onboarding-empat-langkah) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Picker.jsx](../frontend/src/features/auth/Picker.jsx), [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [workspace.js](../frontend/src/services/workspace.js) |
| Desain Figma | [126 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48483) [126 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60098) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `DemoPicker` · `.picker-demo` |
| Warna dan latar | [picker.css](../frontend/src/features/auth/picker.css) · `.picker-demo` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [picker.css](../frontend/src/features/auth/picker.css) → `.picker h1` · teks di [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [picker.css](../frontend/src/features/auth/picker.css) · `.picker-demo` dan `.picker-row` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · `.picker-row` di [picker.css](../frontend/src/features/auth/picker.css). |
| Tombol atau tautan | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · `.picker-back` di [picker.css](../frontend/src/features/auth/picker.css) |
| Foto dan ilustrasi | [demo-ruang.webp](../frontend/src/assets/page2/demo-ruang.webp) · [aset picker.css](#aset-pickercss) · [aset Setup](#aset-setup) · [aset Picker](#aset-picker) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [picker.css](../frontend/src/features/auth/picker.css) · Ilustrasi demo-d dan teks penutup |
| Mobile | [picker.css](../frontend/src/features/auth/picker.css) · Latar demo-m dan tinggi baris |
| Animasi dan interaksi | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `DemoPicker` · [picker.css](../frontend/src/features/auth/picker.css) untuk transisi bersama |
| Modal dan dropdown | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · Tiga tombol BusinessRow, tanpa dropdown. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Onboarding empat langkah

**Ada** · `/usaha/onboarding` · Pemilik, Mandiri atau Tim

Usaha pertama dapat memakai Mulai cepat. Harga dan biaya membuat satu produk estimasi. Atur lengkap membuka empat langkah persiapan.

**Berkas revisi** · [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · [product.js](../frontend/src/features/workspace/product.js) · [wizard.css](../frontend/src/features/workspace/wizard.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `SetupForm` |
| Perubahan Page 2 | Header mobile berlogo di tengah dengan tombol kembali ikon-only 44 px dan label aksesibel. Opsi tetap memakai radio. |
| Cakupan file | Periksa juga [Jelajahi mode demo](#jelajahi-mode-demo) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) |
| Desain Figma | [5 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19623) [5 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60606) · [6 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19785) [6 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60844) · [7 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19928) [7 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61060) · [127 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48599) [127 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62766) · [128 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48711) [128 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61293) · [129 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48826) [129 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63037) · [130 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48926) [130 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63286) · [67 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35006) [67 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89910) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `SetupForm` · `.wizard` |
| Warna dan latar | [wizard.css](../frontend/src/features/workspace/wizard.css) · `.wizard` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [wizard.css](../frontend/src/features/workspace/wizard.css) → `.wizard h1` · teks di [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [wizard.css](../frontend/src/features/workspace/wizard.css) · `.wizard` dan `.wizard-summary` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · `.wizard-summary` di [wizard.css](../frontend/src/features/workspace/wizard.css). |
| Tombol atau tautan | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · `.secondary` di [wizard.css](../frontend/src/features/workspace/wizard.css) |
| Foto dan ilustrasi | [arrow-back.svg](../frontend/src/assets/arrow-back.svg) · [aset wizard.css](#aset-wizardcss) · [aset Setup](#aset-setup) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [wizard.css](../frontend/src/features/workspace/wizard.css) · aside dan form dalam .wizard |
| Mobile | [wizard.css](../frontend/src/features/workspace/wizard.css) · .wizard-time dan header kembali |
| Animasi dan interaksi | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) → `SetupForm` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Setup.jsx](../frontend/src/features/workspace/Setup.jsx) · Select jenis pesanan dan dashboardMode untuk Tim. details berisi kapasitas. ?mode=solo atau team untuk usaha yang sudah punya kapasitas. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Konfirmasi keluar

**Ada** · `/keluar` · Profil aktif, semua peran serta mode

Pisahkan pesan demo dan akun. Tombol keluar membersihkan cache, batal mengikuti riwayat.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `ConfirmLogout` (baris 224) |
| Perubahan Page 2 | Kartu konfirmasi di tengah tanpa ilustrasi lama. Pesan demo tetap berbeda dari akun asli. |
| Cakupan file | Periksa juga [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap), [Panel notifikasi dan profil](#panel-notifikasi-dan-profil), [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [LogoutMobileArt.jsx](../frontend/src/features/workspace/LogoutMobileArt.jsx), [LogoutDesktopArt.jsx](../frontend/src/features/workspace/LogoutDesktopArt.jsx), [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | [auth.js](../frontend/src/services/auth.js), [session.js](../frontend/src/stores/session.js) |
| Desain Figma | [176 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108167) [176 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108380) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `ConfirmLogout` · `.logout-screen` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.logout-screen` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.logout-card h1` · teks di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.logout-screen` dan `.logout-card` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.logout-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.action--rust` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | Kartu tanpa foto · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset Layout](#aset-layout) · [aset LogoutMobileArt](#aset-logoutmobileart) · [aset LogoutDesktopArt](#aset-logoutdesktopart) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · .logout-decoration--desktop dan .logout-card |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · .logout-decoration--mobile |
| Animasi dan interaksi | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `ConfirmLogout` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · Halaman penuh dengan dua tombol. Periksa pesan gagal signOut. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

### Halaman tidak ditemukan

**Ada** · `*` · Publik, sebelum memilih usaha

Ubah judul dan tautan beranda di MissingPage. Uji alamat yang tidak cocok dengan rute mana pun.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [main.jsx](../frontend/src/app/main.jsx) → `MissingPage` (baris 29) |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx) · [Gaya dasar](#gaya-global) [global.css](../frontend/src/styles/global.css) |
| Logika dan data | Konten statis atau navigasi React Router |
| Desain Figma | Tidak ditemukan frame khusus yang dapat dipastikan |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [main.jsx](../frontend/src/app/main.jsx) → `MissingPage` · `.auth-panel` |
| Warna dan latar | [global.css](../frontend/src/styles/global.css) · `.auth-panel` · token bersama di [global.css](../frontend/src/styles/global.css) |
| Tipografi | [global.css](../frontend/src/styles/global.css) → `.auth-panel h1` · teks di [main.jsx](../frontend/src/app/main.jsx) · aturan bersama |
| Ukuran dan jarak | [global.css](../frontend/src/styles/global.css) · `.auth-panel` dan `h1` untuk padding, gap atau ukuran |
| Kartu atau blok konten | [main.jsx](../frontend/src/app/main.jsx) · `h1` di [global.css](../frontend/src/styles/global.css). |
| Tombol atau tautan | [main.jsx](../frontend/src/app/main.jsx) · `.action` di [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [aset global.css](#aset-globalcss) · [aset PublicControls](#aset-publiccontrols) |
| Desktop | [global.css](../frontend/src/styles/global.css) · Lebar panel tanpa .auth |
| Mobile | [global.css](../frontend/src/styles/global.css) · Padding .auth-panel |
| Animasi dan interaksi | [main.jsx](../frontend/src/app/main.jsx) → `MissingPage` · tanpa animasi khusus |
| Modal dan dropdown | [main.jsx](../frontend/src/app/main.jsx) · Tanpa modal. |

[Kembali ke Autentikasi dan onboarding](#autentikasi-dan-onboarding) · [Kembali ke daftar isi](#daftar-isi)

## Beranda Pemilik

[Pemilik tampilan lengkap](#pemilik-tampilan-lengkap) · [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri)

### Pemilik tampilan lengkap

**Ada** · `/usaha` · Pemilik, tampilan Lengkap, Mandiri atau Tim

Dashboard mengatur konteks peran. HomeSummary menampilkan sisa kapasitas, pemeriksaan pesanan, empat pintasan, perhatian dan ringkasan harian. Pada katalog dengan satuan atau kapasitas berbeda, DailyCapacity menampilkan pilihan produk di `.daily-hero select`. Produk terpilih diteruskan ke pemeriksaan lewat `?menu=…`. Tampilan Sederhana memakai komponen yang sama.

**Berkas revisi** · [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · [dailyActions.js](../frontend/src/features/workspace/dailyActions.js) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `Dashboard` |
| Perubahan Page 2 | Foto asli dan token warna dipertahankan. Susunan baru mengutamakan keputusan dan satuan usaha. |
| Berkas terkait | [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Cakupan file | Periksa juga [Konfirmasi keluar](#konfirmasi-keluar), [Panel notifikasi dan profil](#panel-notifikasi-dan-profil), [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [8 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20078) [8 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61772) · [89 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40359) [89 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62190) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · .owner-daily dan .daily-hero di [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Warna dan latar | [home.css](../frontend/src/features/workspace/home.css), [workspace.css](../frontend/src/styles/workspace.css) · `.owner-daily` · token bersama di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tipografi | [home.css](../frontend/src/features/workspace/home.css) → `.workspace-main .home-heading h1` · teks di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Ukuran dan jarak | [home.css](../frontend/src/features/workspace/home.css) + [workspace.css](../frontend/src/styles/workspace.css) · `.owner-daily` dan `.daily-hero` untuk padding, gap atau ukuran · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Kartu atau blok konten | [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · .owner-daily dan .daily-hero di [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tombol atau tautan | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.home-heading` di [home.css](../frontend/src/features/workspace/home.css) + [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [pemilik-desktop.webp](../frontend/src/assets/page2/pemilik-desktop.webp) · [pemilik-mobile.webp](../frontend/src/assets/page2/pemilik-mobile.webp) · [aset home.css](#aset-homecss) · [aset workspace.css](#aset-workspacecss) · [aset Layout](#aset-layout) · [aset HomeSummary](#aset-homesummary) · [aset operations.css](#aset-operationscss) |
| Desktop | [home.css](../frontend/src/features/workspace/home.css), [workspace.css](../frontend/src/styles/workspace.css) · Grid .owner-daily dan gambar desktop · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Mobile | [home.css](../frontend/src/features/workspace/home.css), [workspace.css](../frontend/src/styles/workspace.css) · .daily-hero dan .daily-main · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Animasi dan interaksi | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `Dashboard` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · Panel profil dan notifikasi ada di header bersama. |

[Kembali ke Beranda Pemilik](#beranda-pemilik) · [Kembali ke daftar isi](#daftar-isi)

### Pemilik sederhana Tim dan Mandiri

**Ada** · `/usaha` · Pemilik, tampilan Sederhana, Mandiri atau Tim

HomeSummary juga dipakai di sini. SimpleHome menambahkan kegiatan dan pintasan operasional. Judul beranda tidak disertai label peran atau jam usaha. Identitas tetap tersedia di panel profil.

**Berkas revisi** · [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `SimpleHome` · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan), [Tugas hari ini untuk pekerja](#tugas-hari-ini-untuk-pekerja) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [54 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31886) [54 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63557) · [88 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40075) [88 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64072) · [172 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105998) [172 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106292) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `SimpleHome` · `.simple-home` |
| Warna dan latar | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · `.simple-home` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [roleHome.css](../frontend/src/features/workspace/roleHome.css) → `.role-row small` · teks di [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · `.simple-home` dan `.role-box` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-box` di [roleHome.css](../frontend/src/features/workspace/roleHome.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-row` di [roleHome.css](../frontend/src/features/workspace/roleHome.css) |
| Foto dan ilustrasi | [solo-IconWallet.svg](../frontend/src/assets/solo-IconWallet.svg), [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) · [aset roleHome.css](#aset-rolehomecss) · [aset RoleHome](#aset-rolehome) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · Kolom .simple-home · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · Urutan Row pada .role-box · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `SimpleHome` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · Pilihan cara kerja memakai tombol dan Link. |

[Kembali ke Beranda Pemilik](#beranda-pemilik) · [Kembali ke daftar isi](#daftar-isi)

## Beranda Admin

[Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan)

### Admin standar dan izin tambahan

**Ada** · `/usaha` · Admin, Mode Tim, standar atau izin tambahan

Attention menampilkan tindakan sesuai izin di atas TeamHome untuk Admin. Periksa kedua tingkat akses keuangan.

**Berkas revisi** · [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · [dailyActions.js](../frontend/src/features/workspace/dailyActions.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Foto administrasi per perangkat dan ukuran panel petunjuk. Alat ekstra tetap mengikuti izin. |
| Berkas terkait | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx), [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri), [Tugas hari ini untuk pekerja](#tugas-hari-ini-untuk-pekerja) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [9 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20456) [9 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65978) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · `.admin-home` |
| Warna dan latar | [roleHome.css](../frontend/src/features/workspace/roleHome.css), [workspace.css](../frontend/src/styles/workspace.css) · `.admin-home` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [roleHome.css](../frontend/src/features/workspace/roleHome.css) → `.workspace-main .role-title h1` · teks di [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [roleHome.css](../frontend/src/features/workspace/roleHome.css) + [workspace.css](../frontend/src/styles/workspace.css) · `.admin-home` dan `.role-hero` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-hero` di [roleHome.css](../frontend/src/features/workspace/roleHome.css) + [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-action` di [roleHome.css](../frontend/src/features/workspace/roleHome.css) + [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [admin-desktop.webp](../frontend/src/assets/page2/admin-desktop.webp) · [admin-mobile.webp](../frontend/src/assets/page2/admin-mobile.webp) · [aset roleHome.css](#aset-rolehomecss) · [aset workspace.css](#aset-workspacecss) · [aset RoleHome](#aset-rolehome) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [roleHome.css](../frontend/src/features/workspace/roleHome.css), [workspace.css](../frontend/src/styles/workspace.css) · Grid .admin-home dan .role-bar · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [roleHome.css](../frontend/src/features/workspace/roleHome.css), [workspace.css](../frontend/src/styles/workspace.css) · .role-queue dan .role-guidance · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · Panel header mengikuti izin. Row menuju pesanan, tugas dan kendala. |

[Kembali ke Beranda Admin](#beranda-admin) · [Kembali ke daftar isi](#daftar-isi)

## Beranda Pekerja

[Tugas hari ini untuk pekerja](#tugas-hari-ini-untuk-pekerja)

### Tugas hari ini untuk pekerja

**Ada** · `/usaha` · Pekerja, Mode Tim

TeamHome mengutamakan tugas dan kendala. Aktivitas mengikuti penugasan tanpa rincian keuangan.

**Berkas revisi** · [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Foto pekerjaan dapur pada panel petunjuk. Isi tugas mengikuti penugasan. |
| Berkas terkait | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx), [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri), [Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [10 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20729) [10 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68357) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · `.worker-home` |
| Warna dan latar | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · `.worker-home` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [roleHome.css](../frontend/src/features/workspace/roleHome.css) → `.workspace-main .role-hero h2` · teks di [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · `.worker-home` dan `.role-progress` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-progress` di [roleHome.css](../frontend/src/features/workspace/roleHome.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · `.role-action` di [roleHome.css](../frontend/src/features/workspace/roleHome.css) |
| Foto dan ilustrasi | [pekerja-desktop.webp](../frontend/src/assets/page2/pekerja-desktop.webp) · [pekerja-mobile.webp](../frontend/src/assets/page2/pekerja-mobile.webp) · [aset roleHome.css](#aset-rolehomecss) · [aset RoleHome](#aset-rolehome) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · Kolom .worker-home serta progres · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [roleHome.css](../frontend/src/features/workspace/roleHome.css) · .role-hero dan .role-queue · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) → `TeamHome` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx) · Tombol menuju daftar tugas dan lapor kendala. |

[Kembali ke Beranda Pekerja](#beranda-pekerja) · [Kembali ke daftar isi](#daftar-isi)

## Pesanan dan pelanggan

[Daftar dan filter pesanan](#daftar-dan-filter-pesanan) · [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) · [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) · [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) · [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) · [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) · [Pelanggan dan tambah data](#pelanggan-dan-tambah-data)

### Daftar dan filter pesanan

**Sebagian** · `/usaha/pesanan` · Pemilik dan Admin dengan orders · Mandiri untuk Pemilik, Tim sesuai peran

Records meneruskan props. Ubah pencarian pelanggan, filter Semua/Harian/Khusus dan baris order. Foto menu memiliki cadangan sesuai jenis. **Batas** — Kalender yang ditautkan berisi tugas. Tidak ada kalender pesanan tersendiri.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` (baris 16) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Foto harian, khusus, dan panel penjelas per perangkat. Unggahan pengguna tetap didahulukan. |
| Pilih tipe | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) membuka dialog dari Pesanan baru. [workspace.css](../frontend/src/styles/workspace.css) mengatur .order-kind-sheet. [Records.jsx](../frontend/src/features/workspace/Records.jsx) mengisi jenis pilihan. Tautan langsung `?baru=1` tetap menuju form. [Mobile](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41318) · [Desktop](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70939) |
| Berkas terkait | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx), [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx), [MenuPhoto.jsx](../frontend/src/features/workspace/MenuPhoto.jsx), [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [11 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21031) [11 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70286) · [117 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46513) [117 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66268) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` · `.orders-columns` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.orders-columns` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.orders-page h1` · teks di [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.orders-columns` dan `.order-line` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · `.order-line` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · `.order-filters` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [pesanan-harian-desktop.webp](../frontend/src/assets/page2/pesanan-harian-desktop.webp) · [pesanan-harian-mobile.webp](../frontend/src/assets/page2/pesanan-harian-mobile.webp) · [pesanan-khusus-desktop.webp](../frontend/src/assets/page2/pesanan-khusus-desktop.webp) · [pesanan-khusus-mobile.webp](../frontend/src/assets/page2/pesanan-khusus-mobile.webp) · [pesanan-desktop.webp](../frontend/src/assets/page2/pesanan-desktop.webp) · [pesanan-mobile.webp](../frontend/src/assets/page2/pesanan-mobile.webp) · [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset OrdersPage](#aset-orderspage) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · .orders-columns membagi daftar dan aside · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · .orders-index di atas .orders-entry · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · selected membuka satu baris. Kalender pesanan menuju jadwal produksi. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Form pesanan harian dan khusus

**Sebagian** · `/usaha/pesanan?baru=1` · Pemilik dan Admin dengan orders · Mandiri untuk Pemilik, Tim sesuai peran

RecordForm menampilkan QuickCheck saat jumlah, produk dan tanggal tersedia. Dari simulasi gunakan `?baru=1&menu=…&jumlah=…&tanggal=…`. Untuk pesanan ulang gunakan `?baru=1&salin=…`. Form harian dan khusus berbagi isian.

**Berkas revisi** · [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · [decision.js](../frontend/src/features/workspace/decision.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `RecordForm` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Dialog Pilih jenis pesanan mengikuti frame 93. Tombol harian atau khusus mengisi Tipe pesanan. Form yang sudah terbuka tetap dapat disunting tanpa mengulang pemilihan. |
| Latar dialog | [Mobile](../frontend/src/assets/page2/pilih-tipe-mobile.svg) · [desktop](../frontend/src/assets/page2/pilih-tipe-desktop.svg). Atur lewat `.order-kind-sheet::backdrop` di [workspace.css](../frontend/src/styles/workspace.css). |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.orders`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [13 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21573) [13 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71166) · [14 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21832) [14 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78086) · [122 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47623) [122 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66524) · [93 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41318) [93 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70939) · [132 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49268) [132 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64656) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `RecordForm` · `.orders-entry` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.orders-entry` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.orders-page .orders-entry h2` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.orders-entry` dan `.workspace-form` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-form` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset OrdersPage](#aset-orderspage) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Posisi aside .orders-entry · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Urutan form di bawah daftar · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `RecordForm` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · details terbuka saat ada parameter baru. Pelanggan, menu dan tipe memakai select. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Detail pesanan dan revisi draf

**Sebagian** · `/usaha/pesanan?pilih=:id` · Pemilik dan Admin dengan orders · Mandiri untuk Pemilik, Tim sesuai peran

Cari selected === order.id. OrderRevision mengatur porsi, tanggal, pembayar, catatan dan variasi. Buka dari baris atau parameter pilih. **Batas** — Detail menyatu dengan daftar. Riwayat keputusan dari API belum memiliki layar khusus.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` (baris 16) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx), [OrderRevision.jsx](../frontend/src/features/workspace/OrderRevision.jsx), [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx), [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [orderRecipe.js](../frontend/src/features/workspace/orderRecipe.js), [orderReview.js](../frontend/src/features/workspace/orderReview.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [19 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23095) [19 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72353) · [56 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32354) [56 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71466) · [57 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32603) [57 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72640) · [94 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41398) [94 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78369) · [169 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57277) [169 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72918) · [170 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57496) [170 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73205) · [171 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105509) [171 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105718) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` · `.orders-index` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.orders-index` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-main h2` · teks di [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.orders-index` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset OrdersPage](#aset-orderspage) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar .orders-index · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Kartu di bawah baris · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) → `OrdersPage` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · details revisi memuat select bahan. Pembatalan draf melalui window.confirm di Records. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Penawaran dan pembatalan reservasi

**Sebagian** · `/usaha/pesanan` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

OrderReview membuka Planner. Periksa rencana, catat penawaran, lalu konfirmasi sesudah persetujuan. Pembatalan dan draf revisi dilakukan sebelum produksi. Tidak ada opsi mengabaikan batas laba.

**Berkas revisi** · [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · [orderReview.js](../frontend/src/features/workspace/orderReview.js) · [decision.js](../frontend/src/features/workspace/decision.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) → `OrderReview` · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx), [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx), [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [orderReview.js](../frontend/src/features/workspace/orderReview.js), [calculations.js](../frontend/src/features/workspace/calculations.js), [businessApi.js](../frontend/src/services/businessApi.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [18 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22834) [18 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82202) · [58 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32846) [58 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73492) · [92 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41088) [92 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73784) · [99 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42542) [99 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81047) · [100 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42754) [100 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82772) · [102 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43203) [102 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83071) · [104 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43649) [104 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74076) · [105 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43872) [105 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74367) · [107 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44295) [107 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84249) · [108 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44526) [108 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84551) · [109 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44733) [109 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84826) · [111 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45175) [111 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81920) · [101 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42982) [101 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82483) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) → `OrderReview` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset OrdersPage](#aset-orderspage) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar panel di daftar atau ToolForm · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Label input waktu · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) → `OrderReview` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · details durasi batch dan pembatalan, select pelaksana. Batal atau buka ulang memakai window.confirm. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Konfirmasi tunggal dan massal

**Sebagian** · `/usaha/pesanan` · Pemilik dan Admin dengan confirm · Mandiri untuk Pemilik, Tim sesuai peran

Pilih minimal dua penawaran. single untuk satu penawaran bila pengguna punya confirm tanpa finance. **Batas** — Layar perbandingan A/B/C terpisah belum dibuat.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) → `BulkOffers` (baris 5) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [orderReview.js](../frontend/src/features/workspace/orderReview.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [79 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38016) [79 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76679) · [165 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56441) [165 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76976) · [166 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56640) [166 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77243) · [167 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56859) [167 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77530) · [168 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57078) [168 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77817) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) → `BulkOffers` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset OrdersPage](#aset-orderspage) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Posisi di aside atau detail · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Label checkbox di fieldset · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) → `BulkOffers` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [BulkOffers.jsx](../frontend/src/features/workspace/BulkOffers.jsx) · details dan checkbox persetujuan. Jumlah minimum ditentukan minimum. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Tempel WhatsApp dan tinjau isian

**Ada** · `/usaha/pesan-whatsapp` · Pemilik dan Admin dengan orders · Mandiri untuk Pemilik, Tim sesuai peran

Ubah textarea dan preview. Form kedua mengoreksi hasil sebelum save membuat draf. Pesan ditempel manual.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) → `OrderMessage` (baris 15) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Bidang pesan lebih pendek, petunjuk dan judul pratinjau terpisah. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [orderMessage.js](../frontend/src/features/workspace/orderMessage.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [46 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30151) [46 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76085) · [158 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54907) [158 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76378) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) → `OrderMessage` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) · `.action--primary` di [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar kartu tinjauan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Tinggi .message-input · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) → `OrderMessage` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [OrderMessage.jsx](../frontend/src/features/workspace/OrderMessage.jsx) · Select pelanggan dan menu pada tinjauan. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

### Pelanggan dan tambah data

**Sebagian** · `/usaha/pelanggan` · Pemilik dan Admin dengan orders · Mandiri untuk Pemilik, Tim sesuai peran

Cari descriptions.customers untuk nama dan langganan. RecordForm membuat input. Daftar di rows.map. **Batas** — Belum ada layar detail, edit atau riwayat pelanggan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` (baris 119) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Pencarian nama, daftar dan form tambah pada dua kolom desktop. Tidak ada lokasi pelanggan di model saat ini. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.customers`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [12 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21363) [12 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74636) · [55 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32124) [55 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74901) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar .workspace-list · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak baris dan bidang · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Tambah data membuka details dan select langganan. |

[Kembali ke Pesanan dan pelanggan](#pesanan-dan-pelanggan) · [Kembali ke daftar isi](#daftar-isi)

## Menu, resep, dan bahan

[Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) · [Daftar menu](#daftar-menu) · [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) · [Kumpulan resep](#kumpulan-resep) · [Detail resep dan takaran](#detail-resep-dan-takaran) · [Riwayat versi resep](#riwayat-versi-resep) · [Susun versi resep](#susun-versi-resep) · [Menu harian dan bagikan](#menu-harian-dan-bagikan) · [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi)

### Dapur dan pintasan operasional

**Sebagian** · `/usaha/dapur` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Atur urutan di Hub. Menu harian mengikuti jenis katalog. Cek kapasitas dan Hitung bahan memerlukan izin tools. Cek pesanan dan simulasi tetap tersedia di Persiapan. Tim dan akses mengikuti izin team dan mode usaha. Acuan Figma untuk bank data hanya referensi.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) → `Hub` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Tiga pintasan utama dan kelompok Persiapan serta Produksi dan tim. |
| Berkas terkait | [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) dan [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) dipakai Dapur dan Menu usaha. |
| Cakupan file | Periksa juga [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js) |
| Desain Figma | [90 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40627) [90 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85704) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · .quick-primary dan .quick-columns |
| Warna dan latar | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · data-tone dan [token global](../frontend/src/styles/global.css) |
| Tipografi | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · .quick-link serta label di [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) |
| Ukuran dan jarak | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · padding dan gap di .quick-links |
| Kartu atau blok konten | [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) · QuickLink dan ShortcutGroup |
| Tombol atau tautan | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · pilihan paths |
| Foto dan ilustrasi | Ikon Lucide di [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) dan [Overview.jsx](../frontend/src/features/workspace/Overview.jsx). Latar di [operations.css](../frontend/src/features/workspace/operations.css). |
| Desktop | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · .quick-columns memakai dua kolom mulai 768 px. |
| Mobile | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · Satu kolom. Label bisa membungkus. |
| Animasi dan interaksi | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · focus-visible, active dan prefers-reduced-motion |
| Modal dan dropdown | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · Kartu berupa Link. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Daftar menu

**Ada** · `/usaha/menu` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

?cari=… menyaring nama, variasi dan komponen. Ubah banner, hasil, .bank-actions serta .bank-story. Foto contoh hanya untuk ayam demo.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) → `MenuBank` (baris 17) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Foto pengelola, produk demo dan resep diganti. Foto pengguna tetap dari MenuPhoto. |
| Berkas terkait | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx), [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [MenuPhoto.jsx](../frontend/src/features/workspace/MenuPhoto.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [cloud.js](../frontend/src/services/cloud.js), [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [23 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24067) [23 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87968) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) → `MenuBank` · `.bank-columns` |
| Warna dan latar | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.bank-columns` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [menuBank.css](../frontend/src/features/workspace/menuBank.css) → `.workspace-main .menu-bank h1` · teks di [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.bank-columns` dan `.bank-product` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · `.bank-product` di [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · `.bank-primary` di [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [menu-dapur-desktop.webp](../frontend/src/assets/page2/menu-dapur-desktop.webp) · [menu-dapur-mobile.webp](../frontend/src/assets/page2/menu-dapur-mobile.webp) · [menu-ayam-desktop.webp](../frontend/src/assets/page2/menu-ayam-desktop.webp) · [menu-ayam-mobile.webp](../frontend/src/assets/page2/menu-ayam-mobile.webp) · [menu-resep-desktop.webp](../frontend/src/assets/page2/menu-resep-desktop.webp) · [menu-resep-mobile.webp](../frontend/src/assets/page2/menu-resep-mobile.webp) · [ikon navigasi](#aset-layout) · [aset menuBank.css](#aset-menubankcss) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · .bank-columns serta aside · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · .bank-banner dan .bank-product · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) → `MenuBank` · [workspace.css](../frontend/src/styles/workspace.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) untuk transisi bersama |
| Modal dan dropdown | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · Input .bank-search mengganti parameter. Produk menuju menu harian. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Susun menu dan tambah komponen

**Sebagian** · `/usaha/menu/baru` · Pemilik dan Admin dengan izin menu · Mandiri untuk Pemilik, Tim sesuai peran

Buka `?salin=…` untuk menyalin komposisi atau `?lengkapi=…` untuk melengkapi produk estimasi. Pilih satuan dan kapasitas harian produk untuk satuan campuran.

**Berkas revisi** · [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) · [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [product.js](../frontend/src/features/workspace/product.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) → `MenuEditor` · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [menuPhoto.js](../frontend/src/features/workspace/menuPhoto.js), [cloud.js](../frontend/src/services/cloud.js), [calculations.js](../frontend/src/features/workspace/calculations.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [64 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34302) [64 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88296) · [181 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109775) [181 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110034) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) → `MenuEditor` · `.menu-editor` |
| Warna dan latar | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.menu-editor` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [menuBank.css](../frontend/src/features/workspace/menuBank.css) → `.menu-editor` · teks di [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.menu-editor` dan `.menu-part` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) · `.menu-part` di [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) · `.bank-primary` di [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) → `.menu-upload` · foto pilihan pengguna di [menuPhoto.js](../frontend/src/features/workspace/menuPhoto.js) · [ikon navigasi](#aset-layout) · [aset menuBank.css](#aset-menubankcss) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Grid .menu-editor dan .menu-guide · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Urutan .menu-entry dan .menu-upload · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) → `MenuEditor` · [workspace.css](../frontend/src/styles/workspace.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) untuk transisi bersama |
| Modal dan dropdown | [MenuEditor.jsx](../frontend/src/features/workspace/MenuEditor.jsx) · Pemilih file dan select kategori, bahan serta satuan. editPart mengatur komponen. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Kumpulan resep

**Ada** · `/usaha/menu/resep` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Tanpa menuId, RecipeList memfilter nama dari ?cari=… dan menampilkan tautan detail serta versi. Pilihan ikon berdasarkan index.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `RecipeList` (baris 18) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Detail resep dan takaran](#detail-resep-dan-takaran), [Riwayat versi resep](#riwayat-versi-resep), [Susun versi resep](#susun-versi-resep) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [21 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23557) [21 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86517) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `RecipeList` · `.recipe-bank` |
| Warna dan latar | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.recipe-bank` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [recipes.css](../frontend/src/features/workspace/recipes.css) → `.recipe-row span span` · teks di [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.recipe-bank` dan `.recipe-row` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.recipe-row` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.bank-primary` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg), [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) · [ikon navigasi](#aset-layout) · [aset recipes.css](#aset-recipescss) · [aset menuBank.css](#aset-menubankcss) · [aset RecipeVersions](#aset-recipeversions) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · .bank-columns dengan .bank-actions · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · .bank-search dan .recipe-row · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `RecipeList` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · Pencarian langsung. Saat kosong, tombol membuka tambah menu. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Detail resep dan takaran

**Ada** · `/usaha/menu/resep/:menuId` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Pilih satu menu. Detail membagi takaran dan langkah. Tautan harga mengikuti finance.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `Detail` (baris 58) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Kumpulan resep](#kumpulan-resep), [Riwayat versi resep](#riwayat-versi-resep), [Susun versi resep](#susun-versi-resep) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [22 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23811) [22 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86812) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `Detail` · `.recipe-detail` |
| Warna dan latar | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.recipe-detail` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [recipes.css](../frontend/src/features/workspace/recipes.css) → `.recipe-detail li` · teks di [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.recipe-detail` dan `.bank-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.bank-card` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.bank-primary` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset recipes.css](#aset-recipescss) · [aset menuBank.css](#aset-menubankcss) · [aset RecipeVersions](#aset-recipeversions) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Atur .recipe-detail dan .bank-columns · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Kartu bahan lalu langkah · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `Detail` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · Link menuju versi. ID salah menampilkan pesan di RecipeList. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Riwayat versi resep

**Ada** · `/usaha/menu/resep/:menuId/versi` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

stage versi memanggil History. Ubah urutan versi aktif, versi sebelumnya dan waktu WIB.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `History` (baris 85) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Kumpulan resep](#kumpulan-resep), [Detail resep dan takaran](#detail-resep-dan-takaran), [Susun versi resep](#susun-versi-resep) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [recipeVersions.js](../frontend/src/features/workspace/recipeVersions.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [160 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55341) [160 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87109) · [162 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55794) [162 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87701) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `History` · `.version-page` |
| Warna dan latar | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.version-page` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [recipes.css](../frontend/src/features/workspace/recipes.css) → `.workspace-main .version-page h1` · teks di [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.version-page` dan `section` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `section` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.bank-primary` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset recipes.css](#aset-recipescss) · [aset menuBank.css](#aset-menubankcss) · [aset RecipeVersions](#aset-recipeversions) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Lebar .version-page · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Jarak section dan judul · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `History` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · Susun versi baru mengganti URL. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Susun versi resep

**Ada** · `/usaha/menu/resep/:menuId/baru` · Pemilik dan Admin dengan izin menu · Mandiri untuk Pemilik, Tim sesuai peran

stage baru membuka VersionForm. Ubah takaran bahan, petunjuk dan alat. save menuju riwayat setelah sukses.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `VersionForm` (baris 106) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Kumpulan resep](#kumpulan-resep), [Detail resep dan takaran](#detail-resep-dan-takaran), [Riwayat versi resep](#riwayat-versi-resep) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [recipeVersions.js](../frontend/src/features/workspace/recipeVersions.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [161 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55563) [161 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87399) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `VersionForm` · `.version-edit` |
| Warna dan latar | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.version-edit` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [recipes.css](../frontend/src/features/workspace/recipes.css) → `.version-field` · teks di [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) · `.version-edit` dan `.version-field` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.version-field` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · `.bank-primary` di [recipes.css](../frontend/src/features/workspace/recipes.css) + [menuBank.css](../frontend/src/features/workspace/menuBank.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset recipes.css](#aset-recipescss) · [aset menuBank.css](#aset-menubankcss) · [aset RecipeVersions](#aset-recipeversions) · [aset MenuBank](#aset-menubank) · [aset operations.css](#aset-operationscss) |
| Desktop | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Posisi aside di .version-edit · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [recipes.css](../frontend/src/features/workspace/recipes.css), [menuBank.css](../frontend/src/features/workspace/menuBank.css) · Textarea dan .version-field · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) → `VersionForm` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx) · details Pengaturan produksi memuat opsi batch dan buffer. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Menu harian dan bagikan

**Sebagian** · `/usaha/menu-harian` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Ubah tanggal, penambahan komponen dan penyalinan. ?menu=… memilih produk awal dari bank. **Batas** — Belum ada pengiriman langsung atau layar berbagi mandiri.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `DailyMenu` (baris 14) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Daftar dan foto menu di kiri, batas pesanan, cadangan dan salin WhatsApp di kanan. Di mobile keduanya bertumpuk. Buka Atur menu untuk memilih tanggal dan menyunting isi. Tautan dari bank menu langsung membuka editor. |
| Foto ayam | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx) memakai [gambar mobile](../frontend/src/assets/page2/harian-ayam-mobile.webp) dan [gambar desktop](../frontend/src/assets/page2/harian-ayam-desktop.webp) untuk item ayam demo tanpa foto. Foto unggahan selalu melalui [MenuPhoto.jsx](../frontend/src/features/workspace/MenuPhoto.jsx). |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [24 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24354) [24 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75205) · [65 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34553) [65 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75488) · [159 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55137) [159 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75813) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `DailyMenu` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-list` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · `.workspace-list` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak antarform · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Tanggal dan daftar komponen · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `DailyMenu` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · Select menu dan tanggal sumber. Berbagi menyalin teks ke clipboard. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

### Hitung kebutuhan bahan dan biaya per porsi

**Ada** · `/usaha/kalkulator` · Pemilik dan Admin dengan tools · Mandiri untuk Pemilik, Tim sesuai peran

Cabang calculator memanggil calculateIngredients. Tautan harga meneruskan menu dan cost.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` (baris 53) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Setelah dihitung, ringkasan porsi dan bahan menggantikan form. Panel tindakan memuat harga dan belanja sesuai izin. Ubah menu dan jumlah membuka kembali nilai yang sama. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Batasi ke `type` bernilai `calculator`. ToolForm dipakai untuk kebutuhan bahan dan kapasitas. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [25 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24595) [25 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88620) · [145 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52038) [145 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88939) · [191 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167474) [191 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169268) · [194 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-173281) [194 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-174399) · [195 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-173578) [195 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-174718) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` · `.tool-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.tool-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.tool-heading` · teks di [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.tool-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Periksa juga aturan bersama untuk kartu. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [calculator-latar.svg](../frontend/src/assets/calculator-latar.svg), [kalkulator-bingkai-desktop.svg](../frontend/src/assets/page2/kalkulator-bingkai-desktop.svg) · [aset operations.css](#aset-operationscss) · [ikon navigasi](#aset-layout) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar maksimum .tool-form dan daftar hasil · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Tinggi .tool-form .form-field · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · Pilih menu dan porsi. Biaya bisa kosong bila harga bahan tidak tersedia. |

[Kembali ke Menu, resep, dan bahan](#menu-resep-dan-bahan) · [Kembali ke daftar isi](#daftar-isi)

## Saran Harga Jual

[Target margin dan harga pilihan](#target-margin-dan-harga-pilihan)

### Target margin dan harga pilihan

**Sebagian** · `/usaha/harga` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

Pricing memilih produk atau hitungan tanpa menu. `?menu=…&cost=…&jumlah=…` meneruskan hasil kalkulator. Calculator menampilkan impas, pembulatan, margin, markup, laba dan harga pilihan.

**Berkas revisi** · [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) · [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · [economics.js](../frontend/src/features/workspace/economics.js) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) → `Calculator` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Kartu harga, biaya dan perbandingan harga pilihan. Satu kolom di ponsel dan dua kolom saat tersedia ruang. |
| Berkas terkait | [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Cakupan file | Calculator hanya dipakai di Harga Jual. CostInputs juga dipakai saat penawaran. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [73 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36299) [73 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89273) · [185 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160941) [185 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-163851) · [186 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161246) [186 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164189) · [187 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161551) [187 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164527) · [188 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161856) [188 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164865) · [189 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-162118) [189 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-165199) · [193 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-170897) [193 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-171159) · [196 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-175705) [196 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176010) · [197 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176315) [197 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-178125) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) → `Calculator` · `.price-hero` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.price-hero` · token bersama di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.tool-heading` · teks di [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.price-hero` dan `.price-hero` untuk padding, gap atau ukuran · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Kartu atau blok konten | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) · `.price-hero` di [workspace.css](../frontend/src/styles/workspace.css). Periksa juga aturan bersama untuk kartu. · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tombol atau tautan | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) · `.action--primary` di [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [harga-bingkai-mobile.svg](../frontend/src/assets/page2/harga-bingkai-mobile.svg), [harga-bingkai-desktop.svg](../frontend/src/assets/page2/harga-bingkai-desktop.svg) · [aset operations.css](#aset-operationscss) · [ikon navigasi](#aset-layout) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar .price-hero serta .workspace-actions · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · .price-hero .form-field dan tombol hasil · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Animasi dan interaksi | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) → `Calculator` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Pricing.jsx](../frontend/src/features/workspace/Pricing.jsx) · Pilih produk dan pembulatan. |

[Kembali ke Saran Harga Jual](#saran-harga-jual) · [Kembali ke daftar isi](#daftar-isi)

## Cek Kemampuan Dapur dan simulasi

[Cek kapasitas dapur](#cek-kapasitas-dapur) · [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) · [Simulasi alternatif](#simulasi-alternatif)

### Cek kapasitas dapur

**Ada** · `/usaha/kapasitas` · Pemilik dan Admin dengan tools · Mandiri untuk Pemilik, Tim sesuai peran

ToolForm menampilkan sisa menurut tanggal dan produk. Teruskan pilihan ke simulasi untuk memeriksa alat, tenaga, waktu, stok dan biaya.

**Berkas revisi** · [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · [calculations.js](../frontend/src/features/workspace/calculations.js) · [product.js](../frontend/src/features/workspace/product.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Persentase dan sisa porsi mengikuti tanggal. Data alat dan tenaga diambil dari pengaturan usaha. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Batasi ke `type` bernilai `capacity`. ToolForm dipakai untuk kebutuhan bahan dan kapasitas. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [26 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24892) [26 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89613) · [192 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167784) [192 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169605) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` · `.tool-capacity` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.tool-capacity` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.tool-heading` · teks di [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.tool-capacity` dan `.tool-form` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · `.tool-form` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Periksa juga aturan bersama untuk kartu. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [kapasitas-bingkai-mobile.svg](../frontend/src/assets/page2/kapasitas-bingkai-mobile.svg), [kapasitas-bingkai-desktop.svg](../frontend/src/assets/page2/kapasitas-bingkai-desktop.svg) · [aset operations.css](#aset-operationscss) · [ikon navigasi](#aset-layout) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar form dan ringkasan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak tanggal dan porsi · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) → `ToolForm` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [KitchenTool.jsx](../frontend/src/features/workspace/KitchenTool.jsx) · Input date dan number, menu disembunyikan. |

[Kembali ke Cek Kemampuan Dapur dan simulasi](#cek-kemampuan-dapur-dan-simulasi) · [Kembali ke daftar isi](#daftar-isi)

### Cek kelayakan dan pilih pesanan

**Sebagian** · `/usaha/kelayakan` · Pemilik dan Admin dengan tools · Mandiri untuk Pemilik, Tim sesuai peran

DecisionTool memilih draf atau penawaran melalui `?pesanan=…`. Planner, Result dan Compare menghitung jadwal dan pilihan. Izin tools membuka halaman. Akses finance diperlukan untuk biaya dan penawaran, confirm untuk reservasi.

**Berkas revisi** · [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · [decision.js](../frontend/src/features/workspace/decision.js) · [planning.js](../frontend/src/features/workspace/planning.js) · [orderReview.js](../frontend/src/features/workspace/orderReview.js) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Selector ringkas di atas planner; grid halaman desktop satu kolom agar form dan hasil memakai lebar konten. Grid internal form dan hasil tetap dua kolom. Satu kolom di ponsel. |
| Berkas terkait | [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Cakupan file | Planner juga dipakai saat meninjau pesanan dan simulasi. Periksa kedua jalur. |
| Komponen dan cakupan | [OrderReview.jsx](../frontend/src/features/workspace/OrderReview.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [orderReview.js](../frontend/src/features/workspace/orderReview.js), [businessApi.js](../frontend/src/services/businessApi.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [15 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22074) [15 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71789) · [16 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22296) [16 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78941) · [60 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33327) [60 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79277) · [61 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33596) [61 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81330) · [62 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33860) [62 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81622) · [85 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39480) [85 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70659) · [91 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40841) [91 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104350) · [190 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167167) [190 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-168915) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · `.check-layout` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.check-layout` · token bersama di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.tool-heading` · teks di [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.check-layout` dan `.workspace-card` untuk padding, gap atau ukuran · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Kartu atau blok konten | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). Periksa juga aturan bersama untuk kartu. · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tombol atau tautan | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · `.action--primary` di [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [kelayakan-bingkai-mobile.svg](../frontend/src/assets/page2/kelayakan-bingkai-mobile.svg), [kelayakan-bingkai-desktop.svg](../frontend/src/assets/page2/kelayakan-bingkai-desktop.svg) · [aset operations.css](#aset-operationscss) · [ikon navigasi](#aset-layout) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar form serta pemeriksaan · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Jarak pilihan dan .tool-heading · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Animasi dan interaksi | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · Pilih produk, pesanan atau pelaksana. Rincian memakai details dan summary. |

[Kembali ke Cek Kemampuan Dapur dan simulasi](#cek-kemampuan-dapur-dan-simulasi) · [Kembali ke daftar isi](#daftar-isi)

### Simulasi alternatif

**Sebagian** · `/usaha/simulasi` · Pemilik dan Admin dengan tools · Mandiri untuk Pemilik, Tim sesuai peran

Gunakan `?menu=…&jumlah=…&tanggal=…` untuk memulai. Pilih alternatif dan periksa kembali. Perbandingan bertahan selama panel terbuka. Simulasi tidak mengubah stok atau kas.

**Berkas revisi** · [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · [decision.js](../frontend/src/features/workspace/decision.js) · [planning.js](../frontend/src/features/workspace/planning.js) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Panel kondisi, pemakaian kapasitas, rincian dan perbandingan alternatif. Satu kolom di ponsel dan dua kolom saat tersedia ruang. |
| Berkas terkait | [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Cakupan file | Planner juga dipakai saat meninjau pesanan dan simulasi. Periksa kedua jalur. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [17 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22591) [17 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79571) · [95 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41629) [95 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79853) · [96 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41871) [96 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80166) · [97 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42090) [97 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80456) · [98 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42317) [98 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80754) · [192 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167784) [192 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169605) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · `.check-layout` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.check-layout` · token bersama di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.tool-heading` · teks di [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.check-layout` dan `.workspace-card` untuk padding, gap atau ukuran · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Kartu atau blok konten | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Periksa juga aturan bersama untuk kartu. · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Tombol atau tautan | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [capacity-latar.svg](../frontend/src/assets/capacity-latar.svg), [simulasi-bingkai-desktop.svg](../frontend/src/assets/page2/simulasi-bingkai-desktop.svg) · [aset operations.css](#aset-operationscss) · [ikon navigasi](#aset-layout) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar daftar skenario · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak kartu perbandingan · [assistant.css](../frontend/src/features/workspace/assistant.css) |
| Animasi dan interaksi | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) → `Planner` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [CheckPanel.jsx](../frontend/src/features/workspace/CheckPanel.jsx) · Pilih produk, pesanan atau pelaksana. Rincian memakai details dan summary. |

[Kembali ke Cek Kemampuan Dapur dan simulasi](#cek-kemampuan-dapur-dan-simulasi) · [Kembali ke daftar isi](#daftar-isi)

## Stok dan belanja

[Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) · [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) · [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) · [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan)

### Persediaan dan tambah bahan

**Sebagian** · `/usaha/stok` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Ubah descriptions.ingredients untuk nama, satuan, stok dan biaya. RecordForm dipakai juga oleh koleksi lain. **Batas** — Bank bahan menyatu dengan persediaan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` (baris 119) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Pencarian, empat kolom jumlah, batang sisa stok, akses riwayat tiap bahan, dan foto editorial `ingredients`. Menggunakan reservedStock. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.ingredients`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [purchases.js](../frontend/src/features/workspace/purchases.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [20 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23327) [20 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85940) · [27 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25148) [27 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90203) · [63 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34084) [63 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86225) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar daftar dan form · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak nama dan jumlah · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Tambah data memakai details dan select g, ml atau buah. |

[Kembali ke Stok dan belanja](#stok-dan-belanja) · [Kembali ke daftar isi](#daftar-isi)

### Riwayat dan koreksi stok

**Ada** · `/usaha/stok` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

reservedStock memisahkan alokasi dan stok bebas. Ubah history.map serta bidang actual dan reason.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) → `StockHistory` (baris 5) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [purchases.js](../frontend/src/features/workspace/purchases.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [66 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34805) [66 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90813) · [141 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51178) [141 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90526) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) → `StockHistory` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Form dalam kartu bahan · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Input jumlah dan alasan · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) → `StockHistory` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [StockHistory.jsx](../frontend/src/features/workspace/StockHistory.jsx) · Dua details bersarang. Tautan penerimaan menuju belanja. |

[Kembali ke Stok dan belanja](#stok-dan-belanja) · [Kembali ke daftar isi](#daftar-isi)

### Daftar belanja dan kekurangan bahan

**Ada** · `/usaha/belanja` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Filter tanggal mengambil draf dan penawaran. calculateIngredients menyusun kebutuhan. Ubah daftar missing dan tautan stok.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `ShoppingList` (baris 103) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Checklist kebutuhan dan estimasi harga dari kekurangan bahan. Centang hanya penanda lokal sampai tanggal berubah atau halaman ditutup. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Menu harian dan bagikan](#menu-harian-dan-bagikan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [orderRecipe.js](../frontend/src/features/workspace/orderRecipe.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [28 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25430) [28 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91088) · [134 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49701) [134 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65191) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `ShoppingList` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · `a` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Sela sebelum Purchases · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Daftar dan tanggal · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) → `ShoppingList` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · Input date serta panel pembelian di bawah. |

[Kembali ke Stok dan belanja](#stok-dan-belanja) · [Kembali ke daftar isi](#daftar-isi)

### Pembelian dan penerimaan bahan

**Ada** · `/usaha/belanja` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Pilih penerimaan langsung bila barang sudah tiba. Pembelian dan penerimaan dicatat dalam satu operasi. Untuk pengiriman tertunda, terima dari daftar pembelian.

**Berkas revisi** · [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · [production.js](../frontend/src/features/workspace/production.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) → `Purchases` · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [Daily.jsx](../frontend/src/features/workspace/Daily.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [purchases.js](../frontend/src/features/workspace/purchases.js), [calculations.js](../frontend/src/features/workspace/calculations.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [29 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25685) [29 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91384) · [143 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51617) [143 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91688) · [144 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51839) [144 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91978) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) → `Purchases` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Susunan tombol per pembelian · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Label jumlah dan satuan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) → `Purchases` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Purchases.jsx](../frontend/src/features/workspace/Purchases.jsx) · details Catat pembelian, select bahan dan pembayaran. |

[Kembali ke Stok dan belanja](#stok-dan-belanja) · [Kembali ke daftar isi](#daftar-isi)

## Produksi dan jadwal

[Tugas dan penugasan](#tugas-dan-penugasan) · [Batch dan hasil memasak](#batch-dan-hasil-memasak) · [Jadwal produksi dan jadwal pribadi](#jadwal-produksi-dan-jadwal-pribadi) · [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja)

### Tugas dan penugasan

**Ada** · `/usaha/tugas` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Ubah descriptions.tasks, rows dan changeStatus. Pemilik dan Admin menambah tugas. Pekerja melihat tugas sendiri. Aksi tergantung status dan orderId.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` (baris 119) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Tab status, kartu per tugas, pintasan jadwal serta kendala, dan foto editorial `tasks`; pemeriksaan akses dan progres produksi tetap pada fungsi asal. |
| Pekerja | Cabang `personalTasks` menggunakan judul Tugas saya, nama dan tanggal setempat di Jakarta tanpa panel foto tim. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.tasks`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [production.js](../frontend/src/features/workspace/production.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [30 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25977) [30 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92247) · [33 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26840) [33 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93477) · [70 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35653) [70 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98208) · [103 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43415) [103 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83354) · [112 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45384) [112 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68680) · [114 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45844) [114 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68950) · [116 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46285) [116 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69213) · [121 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47401) [121 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69482) · [123 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47847) [123 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67569) · [133 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49475) [133 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64914) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar daftar dan tautan jadwal · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak nama dan aksi · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Tambah data membuka RecordForm. Penanggung jawab dari team. |

[Kembali ke Produksi dan jadwal](#produksi-dan-jadwal) · [Kembali ke daftar isi](#daftar-isi)

### Batch dan hasil memasak

**Sebagian** · `/usaha/tugas` · Pemilik, Admin dan Pekerja sesuai penugasan

Tugas terkait pesanan harus berjalan atau selesai dan memiliki material reservasi. Ubah entries.map, hasil dan alasan selisih. **Batas** — Tautan Periksa pengemasan dapat muncul untuk Pekerja setelah selesai, meskipun tujuan memerlukan kitchen.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) → `ProductionResult` (baris 5) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [production.js](../frontend/src/features/workspace/production.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [31 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26281) [31 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92592) · [146 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52300) [146 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92893) · [147 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52533) [147 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93197) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) → `ProductionResult` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.form-field` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) · `.form-field` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Form dalam kartu tugas · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Input tiap bahan · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) → `ProductionResult` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [ProductionResult.jsx](../frontend/src/features/workspace/ProductionResult.jsx) · details bahan dan hasil juga menangani produksi tambahan. |

[Kembali ke Produksi dan jadwal](#produksi-dan-jadwal) · [Kembali ke daftar isi](#daftar-isi)

### Jadwal produksi dan jadwal pribadi

**Ada** · `/usaha/jadwal` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Schedule menyaring tugas menurut peran, hari dan status. Ubah pemilihan minggu di Records, lalu FullCalendar dan interaksi acara di ProductionCalendar. Pekerja hanya melihat tugasnya.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Schedule` (baris 188) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Lajur tujuh hari, filter status dan kartu di `.schedule-day`. Pekerja dan Admin standar memakai daftar ringkas `.schedule-compact` dan panel Pilih hari dan status tanpa foto tim. Pemilik/Admin dengan jadwal standar melihat foto editorial `tasks`. Kalender bulanan hanya menampilkan tugas pesanan dengan reservasi berjam; tugas lain tetap muncul di agenda. Acara memilih tanggal. |
| Aset agenda | [Ikon waktu](../frontend/src/assets/home-d-IconClock.svg) di [operations.css](../frontend/src/features/workspace/operations.css). |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Ubah fungsi Schedule untuk jadwal. Form data lain berada di berkas yang sama. |
| Komponen dan cakupan | [ProductionCalendar.jsx](../frontend/src/features/workspace/ProductionCalendar.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [118 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46729) [118 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67057) · [173 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106878) [173 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107368) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Schedule` · `.production-calendar` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.production-calendar` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.production-calendar` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.fc-toolbar` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Tinggi auto dan toolbar FullCalendar · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · .fc-toolbar-title dan .fc-daygrid-event · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Schedule` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · eventClick memilih tugas dan menampilkan teks status. Tanpa dialog. |

[Kembali ke Produksi dan jadwal](#produksi-dan-jadwal) · [Kembali ke daftar isi](#daftar-isi)

### Kendala dan laporan pekerja

**Sebagian** · `/usaha/kendala` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Cari descriptions.issues. save menambah laporan. rows menyaring penulis bagi Pekerja. **Batas** — Belum ada rincian tindak lanjut kendala dapur. Masalah pengiriman punya alur sendiri.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` (baris 119) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Petunjuk pelaporan, daftar dan form terpisah pada desktop. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.issues`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [71 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35872) [71 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98501) · [113 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45613) [113 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69745) · [115 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46063) [115 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70021) · [120 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47197) [120 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67328) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar daftar · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jarak pesan dan tombol · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Tambah data berisi satu input kendala. |

[Kembali ke Produksi dan jadwal](#produksi-dan-jadwal) · [Kembali ke daftar isi](#daftar-isi)

## Pengelolaan tim

[Anggota dan hak akses](#anggota-dan-hak-akses) · [Buat dan cabut undangan](#buat-dan-cabut-undangan) · [Aktifkan Mode Tim](#aktifkan-mode-tim) · [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan)

### Anggota dan hak akses

**Sebagian** · `/usaha/anggota` · Pemilik, Mandiri atau Tim

Cabang team memuat AccessSettings. optionalPermissions memberi label menu, tools, finance dan confirm. MemberInvites mengatur peran. Form tambah langsung hanya di demo. **Batas** — Izin tambahan berlaku bagi kelompok Admin dalam usaha. Belum ada izin per individu seperti contoh Dewi.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` (baris 119) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Inisial anggota, label peran dan pemisahan panel pengaturan hak akses. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | Untuk isi form ini, cari `descriptions.team`. Perubahan pada `RecordForm` juga berlaku pada form koleksi lain. |
| Komponen dan cakupan | [AccessSettings.jsx](../frontend/src/features/workspace/AccessSettings.jsx), [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx), [DemoInvitations.jsx](../frontend/src/features/workspace/DemoInvitations.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [businessApi.js](../frontend/src/services/businessApi.js), [demoInvites.js](../frontend/src/services/demoInvites.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [32 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26566) [32 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96328) · [77 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37409) [77 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97800) · [163 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55993) [163 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96643) · [164 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56220) [164 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96941) · [182 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110366) [182 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-111018) · [183 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110740) [183 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-111426) · [184 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124681) [184 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124959) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar kartu peran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Urutan fieldset dan baris · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Checkbox izin, select peran dan window.confirm untuk perubahan peran atau nonaktif. |

[Kembali ke Pengelolaan tim](#pengelolaan-tim) · [Kembali ke daftar isi](#daftar-isi)

### Buat dan cabut undangan

**Sebagian** · `/usaha/anggota` · Pemilik, Mandiri atau Tim

Cari invite, pending dan revoke. Akun asli memakai email dan kode. DemoInvitations membuat tautan tab latihan. **Batas** — Kode asli dibagikan manual. Tautan contoh hanya untuk demo.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) → `MemberInvites` (baris 5) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx), [DemoInvitations.jsx](../frontend/src/features/workspace/DemoInvitations.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [businessApi.js](../frontend/src/services/businessApi.js), [demoInvites.js](../frontend/src/services/demoInvites.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [68 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35225) [68 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97230) · [69 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35452) [69 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97531) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) → `MemberInvites` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar form serta tombol cabut · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Input email dan kode · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) → `MemberInvites` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [MemberInvites.jsx](../frontend/src/features/workspace/MemberInvites.jsx) · Select Admin atau Pekerja. Kode dan daftar aktif di satu bagian. |

[Kembali ke Pengelolaan tim](#pengelolaan-tim) · [Kembali ke daftar isi](#daftar-isi)

### Aktifkan Mode Tim

**Ada** · `/usaha/tim` · Pemilik, Mandiri atau Tim

Cabang tanpa solo berisi dua pintasan ke anggota dan tombol apply untuk mode team.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` (baris 77) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan), [Menu usaha dan pintasan](#menu-usaha-dan-pintasan), [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [87 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39875) [87 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61531) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` · `.mode-page` |
| Warna dan latar | [business.css](../frontend/src/features/workspace/business.css) · `.mode-page` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [business.css](../frontend/src/features/workspace/business.css) → `.mode-page h2` · teks di [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [business.css](../frontend/src/features/workspace/business.css) · `.mode-page` dan `.mode-link` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `.mode-link` di [business.css](../frontend/src/features/workspace/business.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `.manage-button` di [business.css](../frontend/src/features/workspace/business.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset business.css](#aset-businesscss) · [aset operations.css](#aset-operationscss) |
| Desktop | [business.css](../frontend/src/features/workspace/business.css) · Lebar .manage · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [business.css](../frontend/src/features/workspace/business.css) · Jarak dua tautan · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · Status simpan dan galat di bawah tombol. |

[Kembali ke Pengelolaan tim](#pengelolaan-tim) · [Kembali ke daftar isi](#daftar-isi)

### Mode Mandiri dan pengambilalihan

**Ada** · `/usaha/mandiri` · Pemilik, Mandiri atau Tim

Cabang solo memeriksa active dan team. review menambahkan peringatan pemindahan pekerjaan, akses dan undangan.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` (baris 77) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Aktifkan Mode Tim](#aktifkan-mode-tim), [Menu usaha dan pintasan](#menu-usaha-dan-pintasan), [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [137 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50339) [137 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63805) · [54 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31886) [54 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63557) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` · `.mode-page` |
| Warna dan latar | [business.css](../frontend/src/features/workspace/business.css) · `.mode-page` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [business.css](../frontend/src/features/workspace/business.css) → `.mode-page h2` · teks di [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [business.css](../frontend/src/features/workspace/business.css) · `.mode-page` dan `section` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `section` di [business.css](../frontend/src/features/workspace/business.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `.manage-button` di [business.css](../frontend/src/features/workspace/business.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset business.css](#aset-businesscss) · [aset operations.css](#aset-operationscss) |
| Desktop | [business.css](../frontend/src/features/workspace/business.css) · Lebar .mode-page · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [business.css](../frontend/src/features/workspace/business.css) · Urutan peringatan dan aksi · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `Mode` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · Konfirmasi dua tahap dalam halaman. Opsi tetap di tim kembali ke pengaturan. |

[Kembali ke Pengelolaan tim](#pengelolaan-tim) · [Kembali ke daftar isi](#daftar-isi)

## Pengemasan dan pengiriman

[Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) · [Pengiriman dan serah terima](#pengiriman-dan-serah-terima)

### Pengemasan dan checklist penerima

**Ada** · `/usaha/pengiriman` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Fulfillment memilih pesanan terkonfirmasi. Shipment memuat lokasi dan jumlah. rows mengatur baris penerima.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Shipment` (baris 7) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Ringkasan pesanan terkonfirmasi, panel responsif, lingkaran progres per pesanan, dan foto editorial `packing`. Admin pada tahap persiapan melihat batang progres `.team-packing` seperti frame 119. Sebelum konfirmasi, `.packing-progress` mengikuti jumlah kemasan yang diketik. Setelahnya angka berasal dari data tersimpan. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [fulfillment.js](../frontend/src/features/workspace/fulfillment.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [34 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27053) [34 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93745) · [119 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46960) [119 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67819) · [124 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48050) [124 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68096) · [148 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52742) [148 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94054) · [149 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52963) [149 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94343) · [150 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53182) [150 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94630) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Shipment` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar form per pesanan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Jumlah dan lokasi · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Shipment` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · Select Antar atau Ambil sendiri. details checklist memuat tambah dan hapus penerima. |

[Kembali ke Pengemasan dan pengiriman](#pengemasan-dan-pengiriman) · [Kembali ke daftar isi](#daftar-isi)

### Pengiriman dan serah terima

**Ada** · `/usaha/pengiriman` · Pemilik dan Admin dengan kitchen · Mandiri untuk Pemilik, Tim sesuai peran

Pilih proses sesuai cara penyerahan. Alamat dibutuhkan untuk Antar. Ambil sendiri dan Sajikan di tempat melewati pengantaran.

**Berkas revisi** · [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · [fulfillment.js](../frontend/src/features/workspace/fulfillment.js) · [product.js](../frontend/src/features/workspace/product.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Fulfillment` · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [fulfillment.js](../frontend/src/features/workspace/fulfillment.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [35 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27321) [35 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94897) · [36 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27585) [36 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95202) · [72 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36101) [72 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96054) · [125 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48265) [125 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66795) · [151 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53381) [151 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95474) · [152 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53600) [152 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95761) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Fulfillment` · `.workspace-card` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-card` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-card` dan `.workspace-form` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · `.workspace-form` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Kelompok tujuan dan riwayat · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Input tindak lanjut · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) → `Shipment` · pilih kondisi penerimaan untuk membuka form serah terima atau laporan masalah · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Fulfillment.jsx](../frontend/src/features/workspace/Fulfillment.jsx) · details tindak lanjut saat ada masalah terbuka. Serah terima menunggu masalah selesai. |

[Kembali ke Pengemasan dan pengiriman](#pengemasan-dan-pengiriman) · [Kembali ke daftar isi](#daftar-isi)

## Keuangan

[Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) · [Tagihan dan pembayaran](#tagihan-dan-pembayaran) · [Tagihan kolektif dan alokasi](#tagihan-kolektif-dan-alokasi) · [Bukti pembayaran privat](#bukti-pembayaran-privat)

### Kas masuk dan pengeluaran

**Sebagian** · `/usaha/keuangan` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

CapitalSummary memisahkan kas, alokasi, utang dan dana bebas. Formulir pengeluaran mengaitkan biaya selain bahan ke pesanan.

**Berkas revisi** · [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Insights.jsx](../frontend/src/features/workspace/Insights.jsx) · [economics.js](../frontend/src/features/workspace/economics.js)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Saldo kas berjalan, catatan ringkas Piutang/Pengeluaran/Riwayat, pintasan transaksi, proyeksi penerimaan terpisah dari uang yang sudah diterima, tautan analisis bagi pemegang izin keuangan, daftar tagihan, dan foto editorial `payments`. Form M41 mencatat kategori, jumlah dan tanggal dengan petunjuk input. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Cakupan file | `descriptions.payments` mengatur form transaksi umum. `ExpenseForm` di [Records.jsx](../frontend/src/features/workspace/Records.jsx) mengubah kategori menjadi `name` dan memakai tipe `Pengeluaran`; perubahan tidak menambah properti backend. |
| Komponen dan cakupan | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx), [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx), [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [calculations.js](../frontend/src/features/workspace/calculations.js), [cashProjection.js](../frontend/src/features/workspace/cashProjection.js), [invoices.js](../frontend/src/features/workspace/invoices.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [37 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27841) [37 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98806) · [41 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28880) [41 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99702) · [74 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36604) [74 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99121) · [135 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49921) [135 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65459) · [136 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50124) [136 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65713) · [156 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54465) [156 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99420) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · `.workspace-list` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-list` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Records.jsx](../frontend/src/features/workspace/Records.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-list` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar daftar dan tagihan · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Susunan nominal dan tanggal · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Records.jsx](../frontend/src/features/workspace/Records.jsx) → `Records` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · Detail proyeksi kas, form transaksi umum dengan select Pemasukan/Pengeluaran, dan form pengeluaran khusus. Bukti khusus usaha asli. |

[Kembali ke Keuangan](#keuangan) · [Kembali ke daftar isi](#daftar-isi)

### Tagihan dan pembayaran

Pada /usaha/keuangan, pintasan Uang muka di [Records.jsx](../frontend/src/features/workspace/Records.jsx) menuju `#advance-list` di [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx). Draf dan penawaran menerima DP serta refund sebelum ada tagihan. Form yang sama menangani cicilan dan pelunasan setelah konfirmasi. Edit teks lokal di Invoices, gaya bersama di [workspace.css](../frontend/src/styles/workspace.css), dan perhitungan bersama di [invoices.js](../frontend/src/features/workspace/invoices.js). Nominal dan status disimpan melalui [operations.js](../backend/src/operations.js). Uji ulang kas, pesanan dan analisis setelah mengubah hitungan. Tampilan DP belum dibandingkan ulang dengan Figma.

**Ada** · `/usaha/keuangan` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

Pilih tagihan. Ubah summary sisa atau Lunas serta form DP, cicilan, pelunasan dan pengembalian.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) → `Invoices` (baris 6) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [invoices.js](../frontend/src/features/workspace/invoices.js), [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [38 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28115) [38 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99986) · [39 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28342) [39 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100271) · [40 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28603) [40 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83659) · [59 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33064) [59 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85117) · [106 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44071) [106 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83957) · [110 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44956) [110 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85415) · [153 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53825) [153 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100831) · [154 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54027) [154 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101101) · [155 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54246) [155 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101388) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) → `Invoices` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Ringkasan dan form tagihan · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Label nominal dan metode · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) → `Invoices` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Invoices.jsx](../frontend/src/features/workspace/Invoices.jsx) · details per pesanan, select jenis dan metode, window.confirm untuk refund. |

[Kembali ke Keuangan](#keuangan) · [Kembali ke daftar isi](#daftar-isi)

### Tagihan kolektif dan alokasi

**Ada** · `/usaha/keuangan` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

Tampilan per payerId. Ubah lines, saldo, salin rincian, pratinjau pembagian tertua-dahulu dan simpan alokasi.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) → `CollectivePayments` (baris 7) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [invoices.js](../frontend/src/features/workspace/invoices.js) → `previewAllocation` dan `allocatePayment`, [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [75 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36875) [75 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100549) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) → `CollectivePayments` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-form` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) · `.action--outline` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar kelompok dan aksi · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Baris nama dan saldo · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) → `CollectivePayments` · nominal menampilkan pratinjau alokasi sebelum perintah disimpan · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [CollectivePayments.jsx](../frontend/src/features/workspace/CollectivePayments.jsx) · details per pembayar dan select metode. Salin memakai clipboard. |

[Kembali ke Keuangan](#keuangan) · [Kembali ke daftar isi](#daftar-isi)

### Bukti pembayaran privat

**Ada** · `/usaha/keuangan` · Usaha asli, Pemilik dan Admin dengan finance. Ganti dan hapus khusus Pemilik

submit membedakan GET, POST, PUT dan DELETE. Gambar berasal dari URL sementara untuk tiap pembayaran. Demo tidak menampilkan bukti.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) → `PaymentProof` (baris 4) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Komponen dan cakupan | [Records.jsx](../frontend/src/features/workspace/Records.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [businessApi.js](../frontend/src/services/businessApi.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | Tidak ditemukan frame khusus yang dapat dipastikan |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) → `PaymentProof` · `.workspace-form` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-form` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.workspace-form label` · teks di [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-form` dan `details` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Kartu atau blok konten | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) · `details` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Tombol atau tautan | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) · `button` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) → `img` · URL sementara dari [businessApi.js](../frontend/src/services/businessApi.js) · [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset operations.css](#aset-operationscss) · [aset records.css](#aset-recordscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Tombol pemilik · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Lebar gambar dan file · [operations.css](../frontend/src/features/workspace/operations.css), [records.css](../frontend/src/features/workspace/records.css) |
| Animasi dan interaksi | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) → `PaymentProof` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [PaymentProof.jsx](../frontend/src/features/workspace/PaymentProof.jsx) · details mengosongkan url saat ditutup. Input file untuk unggah, window.confirm saat ganti atau hapus. |

[Kembali ke Keuangan](#keuangan) · [Kembali ke daftar isi](#daftar-isi)

## Analisis usaha

[Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal)

### Analisis dan rincian per tanggal

**Sebagian** · `/usaha/analisis` · Pemilik dan Admin dengan finance · Mandiri untuk Pemilik, Tim sesuai peran

Analytics mengatur tanggal dan grafik. Insights memisahkan laba estimasi dan aktual per pesanan. ActualCosts mencatat total biaya selain bahan setelah penyerahan. Ketepatan waktu belum dihitung di sini.

**Berkas revisi** · [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) · [Insights.jsx](../frontend/src/features/workspace/Insights.jsx) · [economics.js](../frontend/src/features/workspace/economics.js) · [assistant.css](../frontend/src/features/workspace/assistant.css)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) → `Analytics` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Diagram batang arus kas horizontal berskala bersama dan pilihan Ringkasan/Per tanggal dengan filter tanggal. Nilai nol menampilkan keadaan kosong, bukan garis tipis. Arus kas dipisahkan dari estimasi laba; laba tidak ditampilkan jika biaya belum lengkap. Foto editorial `analytics` tetap tampil. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [financialSummary.js](../frontend/src/features/workspace/financialSummary.js), [calculations.js](../frontend/src/features/workspace/calculations.js), [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [42 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29106) [42 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101675) · [76 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37123) [76 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101980) · [157 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54676) [157 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102294) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) → `Analytics` · `.workspace-grid` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-grid` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-grid` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) · `summary` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · ResponsiveContainer dan grid indikator · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Tinggi grafik dan lebar YAxis · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) → `Analytics` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Analytics.jsx](../frontend/src/features/workspace/Analytics.jsx) · Tooltip dan details Rincian per tanggal. Tidak ada tombol khusus. |

[Kembali ke Analisis usaha](#analisis-usaha) · [Kembali ke daftar isi](#daftar-isi)

## Notifikasi

[Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) · [Panel notifikasi dan profil](#panel-notifikasi-dan-profil)

### Daftar notifikasi dan status baca

**Ada** · `/usaha/notifikasi` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Lonceng, beranda dan halaman notifikasi memakai dailyActions menurut peran. Menandai pesan dibaca tidak menutup masalah.

**Berkas revisi** · [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · [HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx) · [dailyActions.js](../frontend/src/features/workspace/dailyActions.js) · [Layout.jsx](../frontend/src/features/workspace/Layout.jsx)

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) → `Overview` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Daftar bersekat, pengantar ungu dan tombol tandai dibaca. Aksi baca tetap memakai ID notifikasi. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [43 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29370) [43 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102598) · [142 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51394) [142 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102900) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) → `Overview` · `.workspace-grid` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · `.workspace-grid` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) · `.workspace-grid` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · `.action--primary` di [workspace.css](../frontend/src/styles/workspace.css) + [global.css](../frontend/src/styles/global.css) + [global.css](../frontend/src/styles/global.css) |
| Foto dan ilustrasi | [aset workspace.css](#aset-workspacecss) · [aset global.css](#aset-globalcss) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Lebar .workspace-grid · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css), [global.css](../frontend/src/styles/global.css) · Grid dan label status · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) → `Overview` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Overview.jsx](../frontend/src/features/workspace/Overview.jsx) · Klik item membuka tujuan. Versi ringkas header memiliki logika sendiri. |

[Kembali ke Notifikasi](#notifikasi) · [Kembali ke daftar isi](#daftar-isi)

### Panel notifikasi dan profil

**Ada** · `/usaha` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Tombol Notifikasi dan Buka profil memakai summary dengan area 44 × 44 px. Escape menutup panel dan mengembalikan fokus ke tombolnya. Nama peran muncul di header-identity.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceLayout` (baris 118) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Konfirmasi keluar](#konfirmasi-keluar), [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap), [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx), [Heritage.jsx](../frontend/src/features/auth/Heritage.jsx) · [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [cloud.js](../frontend/src/services/cloud.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [Panel per peran](#panel-figma) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceLayout` · `.header-panel` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.header-panel` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `.alert-panel > b` · teks di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.header-panel` dan `.alert-preview` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.alert-preview` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.panel-logout` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | Bell, Store, ShieldCheck dan ChefHat dari Lucide di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx). Avatar di dalam panel tetap memakai [RoleAvatar.jsx](../frontend/src/components/ui/RoleAvatar.jsx). |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar .alert-panel dan profil · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Letak panel di header · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceLayout` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · Dua details bernama header-panel. Escape, onBlur dan closePanel menutup. Periksa .has-alerts dan kondisi kosong. |

[Kembali ke Notifikasi](#notifikasi) · [Kembali ke daftar isi](#daftar-isi)

## Pengaturan

[Menu usaha dan pintasan](#menu-usaha-dan-pintasan) · [Pengaturan utama dan akses akun](#pengaturan-utama-dan-akses-akun) · [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) · [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) · [Panduan PAWON dan tanya jawab](#panduan-pawon-dan-tanya-jawab) · [Tampilan dan ukuran tulisan](#tampilan-dan-ukuran-tulisan)

### Menu usaha dan pintasan

**Ada** · `/usaha/lainnya` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

BusinessMenu mengatur Operasional, Laporan, Akun dan bantuan. Catat pesanan menuju ?baru=1 bila ada izin orders. Pintasan lain memakai details dengan tanda plus dan minus.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `BusinessMenu` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Warna menurut kelompok tugas. Tautan yang tampil mengikuti profil, mode usaha dan jenis katalog. |
| Berkas terkait | [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) dan [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) dipakai Dapur dan Menu usaha. |
| Cakupan file | Periksa juga [Aktifkan Mode Tim](#aktifkan-mode-tim), [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan), [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [84 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39205) [84 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62478) · [131 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49038) [131 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64374) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · .quick-columns dan .quick-stack |
| Warna dan latar | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · data-tone dan [token global](../frontend/src/styles/global.css) |
| Tipografi | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · .quick-link serta label di [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) |
| Ukuran dan jarak | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · padding dan gap di .quick-links |
| Kartu atau blok konten | [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) · QuickLink dan ShortcutGroup |
| Tombol atau tautan | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · Catat pesanan dan Pintasan lain |
| Foto dan ilustrasi | Ikon Lucide di [Shortcuts.jsx](../frontend/src/features/workspace/Shortcuts.jsx) dan [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx). Latar di [operations.css](../frontend/src/features/workspace/operations.css). |
| Desktop | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · .quick-columns memakai dua kolom mulai 768 px. |
| Mobile | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · Satu kolom. Label bisa membungkus. |
| Animasi dan interaksi | [shortcuts.css](../frontend/src/features/workspace/shortcuts.css) · focus-visible, active dan prefers-reduced-motion |
| Modal dan dropdown | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · details Pintasan lain terbuka awal bagi selain Pemilik. |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

### Pengaturan utama dan akses akun

**Ada** · `/usaha/pengaturan` · Pemilik, Mandiri atau Tim

SettingsGroup menyusun Usaha, Tim dan akses, Preferensi, dan Akun. Setting mengatur setiap tautan. Ganti ruang dan kata sandi hanya tersedia pada akun usaha asli. Keluar tetap menuju konfirmasi.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) → `Settings` · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Bingkai latar mobile dan desktop Page 2. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [workspace.js](../frontend/src/services/workspace.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [44 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29649) [44 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103191) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) → `Settings` · `.settings-columns` |
| Warna dan latar | [settings.css](../frontend/src/features/workspace/settings.css) · `.settings-columns` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [settings.css](../frontend/src/features/workspace/settings.css) → `.settings-page h1` · teks di [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [settings.css](../frontend/src/features/workspace/settings.css) · `.settings-columns` dan `.settings-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) · `.settings-card` di [settings.css](../frontend/src/features/workspace/settings.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) · `.settings-logout` di [settings.css](../frontend/src/features/workspace/settings.css) |
| Foto dan ilustrasi | Ikon Lucide di [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) dan [bingkai latar](#aset-settingscss). |
| Desktop | [settings.css](../frontend/src/features/workspace/settings.css) · .settings-card meletakkan kategori di kiri dan .settings-links di kanan mulai 1024 px. |
| Mobile | [settings.css](../frontend/src/features/workspace/settings.css) · .settings-columns dan .settings-card tersusun vertikal. |
| Animasi dan interaksi | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) → `Settings` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) · Keluar dari akun membuka [konfirmasi](#konfirmasi-keluar). |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

### Profil usaha dan keamanan

**Ada** · `/usaha/profil` · Pemilik, Mandiri atau Tim

WorkspaceProfile memilih OwnerProfile. Ubah nama usaha, pemilik, jam dan save. Akun asli menuju sandi, demo menuju pilih peran.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `OwnerProfile` (baris 45) · [router](../frontend/src/app/main.jsx) |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Aktifkan Mode Tim](#aktifkan-mode-tim), [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan), [Menu usaha dan pintasan](#menu-usaha-dan-pintasan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [140 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50948) [140 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103497) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `OwnerProfile` · `.owner-profile` |
| Warna dan latar | [business.css](../frontend/src/features/workspace/business.css), [wizard.css](../frontend/src/features/workspace/wizard.css) · `.owner-profile` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [business.css](../frontend/src/features/workspace/business.css) → `.manage h1` · teks di [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [business.css](../frontend/src/features/workspace/business.css) + [wizard.css](../frontend/src/features/workspace/wizard.css) · `.owner-profile` dan `.wizard-field` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `.wizard-field` di [business.css](../frontend/src/features/workspace/business.css) + [wizard.css](../frontend/src/features/workspace/wizard.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · `.manage-button` di [business.css](../frontend/src/features/workspace/business.css) + [wizard.css](../frontend/src/features/workspace/wizard.css) |
| Foto dan ilustrasi | [aset business.css](#aset-businesscss) · [aset wizard.css](#aset-wizardcss) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [business.css](../frontend/src/features/workspace/business.css), [wizard.css](../frontend/src/features/workspace/wizard.css) · Form .more-columns · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [business.css](../frontend/src/features/workspace/business.css), [wizard.css](../frontend/src/features/workspace/wizard.css) · .wizard-time · [workspace.css](../frontend/src/styles/workspace.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) → `OwnerProfile` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [BusinessSettings.jsx](../frontend/src/features/workspace/BusinessSettings.jsx) · details Pengaturan lanjutan menuju onboarding. Dua input time. |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

### Profil pekerja dan cabang admin

**Sebagian** · `/usaha/profil` · Pekerja dan Admin melalui URL, Mode Tim

Cabang setelah pengecekan owner berisi nama, label, usaha dan jam kerja. **Batas** — Admin tidak mendapat tautan profil di panel. Jika membuka URL langsung, judul mengikuti peran.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceProfile` (baris 211) |
| Perubahan Page 2 | Judul mengikuti peran. Pintasan tugas dan kendala dari profil. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Konfirmasi keluar](#konfirmasi-keluar), [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap), [Panel notifikasi dan profil](#panel-notifikasi-dan-profil) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [174 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107107) [174 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107638) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceProfile` · `.workspace-main` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-main` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-main` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · pintasan tugas dan kendala, tombol kembali di header. |
| Foto dan ilustrasi | [aset workspace.css](#aset-workspacecss) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar kartu .workspace-main · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Nama dan jam dalam kartu · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) → `WorkspaceProfile` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) · Tidak ada tombol simpan atau dropdown. Panel header terpisah. |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

### Panduan PAWON dan tanya jawab

**Ada** · `/usaha/bantuan` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Ubah array judul dan isi untuk pesanan, pemeriksaan, stok dan data. Kartu pertama membuka panduan publik. 

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Help` (baris 12) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Foto dan tombol di atas pada mobile, di panel kanan desktop. Baris dapat dibuka melalui judul atau petunjuk. Edit .guide-layout, .guide-topics dan .guide-card di operations.css. |
| Ikon topik | [Pesanan](../frontend/src/assets/home-d-IconOrders.svg), [dapur](../frontend/src/assets/home-d-IconKitchen.svg), [stok](../frontend/src/assets/home-d-IconBox.svg), [kendala](../frontend/src/assets/home-d-IconAlert.svg) |
| Berkas terkait | [FeaturePhoto.jsx](../frontend/src/features/workspace/FeaturePhoto.jsx), [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Tampilan dan ukuran tulisan](#tampilan-dan-ukuran-tulisan) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | Konten statis atau navigasi React Router |
| Desain Figma | [45 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29914) [45 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104072) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Help` · `.workspace-main` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-main` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Help.jsx](../frontend/src/features/workspace/Help.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-main` dan `.workspace-card` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · `summary` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [panduan-desktop.webp](../frontend/src/assets/page2/panduan-desktop.webp) · [panduan-mobile.webp](../frontend/src/assets/page2/panduan-mobile.webp) · [ikon navigasi](#aset-layout) · [aset workspace.css](#aset-workspacecss) · [aset Help](#aset-help) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Lebar kartu bacaan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Tinggi baris pertanyaan · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Help` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · Tiap pertanyaan memakai details dan summary. |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

### Tampilan dan ukuran tulisan

**Ada** · `/usaha/aksesibilitas` · Semua peran, Pemilik Mandiri atau Tim, Admin dan Pekerja di Tim

Ubah pilihan dan contoh di Accessibility. WorkspaceLayout memasang `data-text-size`. Untuk teks isi, [workspace.css](../frontend/src/styles/workspace.css) memakai 0,875 rem untuk Kecil dan 1,25 rem untuk Besar. Normal mengikuti ukuran bawaan. Subjudul pengantar dan aksen garis di bawah judul ruang usaha sudah dilepas.

| Bagian | Buka di VS Code |
| --- | --- |
| JSX utama | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Accessibility` (baris 34) · [router](../frontend/src/app/main.jsx) |
| Perubahan Page 2 | Panel contoh dan pilihan ukuran teks dengan target radio diperbesar. |
| Berkas terkait | [operations.css](../frontend/src/features/workspace/operations.css) |
| Cakupan file | Periksa juga [Panduan PAWON dan tanya jawab](#panduan-pawon-dan-tanya-jawab) bila mengubah bagian bersama di berkas ini. |
| Komponen dan cakupan | [Kerangka usaha](#komponen-bersama) [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) + [workspace.css](../frontend/src/styles/workspace.css) |
| Logika dan data | [session.js](../frontend/src/stores/session.js), [useWorkspace.js](../frontend/src/features/workspace/useWorkspace.js), [businessApi.js](../frontend/src/services/businessApi.js), [workspace.js](../frontend/src/services/workspace.js) · [alur usaha dan demo](#sumber-data) |
| Desain Figma | [78 M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37783) [78 D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103798) · [Indeks Page 2](#alur-utama) |

| Yang ingin diubah | File dan bagian yang dicari |
| --- | --- |
| Layout lokal | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Accessibility` · `.workspace-shell` |
| Warna dan latar | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-shell` · token bersama di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tipografi | [workspace.css](../frontend/src/styles/workspace.css) → `h1` · teks di [Help.jsx](../frontend/src/features/workspace/Help.jsx) · font dasar di [global.css](../frontend/src/styles/global.css) · [operations.css](../frontend/src/features/workspace/operations.css) |
| Ukuran dan jarak | [workspace.css](../frontend/src/styles/workspace.css) · `.workspace-shell` dan `fieldset` untuk padding, gap atau ukuran · [operations.css](../frontend/src/features/workspace/operations.css) |
| Kartu atau blok konten | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · `fieldset` di [workspace.css](../frontend/src/styles/workspace.css). Kelas bersama. · [operations.css](../frontend/src/features/workspace/operations.css) |
| Tombol atau tautan | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · `.workspace-card` di [workspace.css](../frontend/src/styles/workspace.css) |
| Foto dan ilustrasi | [aset workspace.css](#aset-workspacecss) · [aset Help](#aset-help) · [aset Layout](#aset-layout) · [aset operations.css](#aset-operationscss) |
| Desktop | [workspace.css](../frontend/src/styles/workspace.css) · Ukuran daftar dan kartu · [operations.css](../frontend/src/features/workspace/operations.css) |
| Mobile | [workspace.css](../frontend/src/styles/workspace.css) · Teks besar pada label dan input · [operations.css](../frontend/src/features/workspace/operations.css) |
| Animasi dan interaksi | [Help.jsx](../frontend/src/features/workspace/Help.jsx) → `Accessibility` · [workspace.css](../frontend/src/styles/workspace.css) untuk transisi bersama |
| Modal dan dropdown | [Help.jsx](../frontend/src/features/workspace/Help.jsx) · Radio mengirim textSize. Tautan pengaturan memerlukan settings. |

[Kembali ke Pengaturan](#pengaturan) · [Kembali ke daftar isi](#daftar-isi)

## Aset

Tiga ornamen di splash berasal dari frame 48. [splash.css](../frontend/src/features/auth/splash.css) menempatkannya di atas latar terpisah. Favicon mengambil logo P dari node 297:18630.

| Lokasi | Mobile | Desktop |
| --- | --- | --- |
| Kiri atas | [Daun](../frontend/src/assets/page2/splash-daun-atas-mobile.svg) | [Daun](../frontend/src/assets/page2/splash-daun-atas-desktop.svg) |
| Tepi kanan | [Motif](../frontend/src/assets/page2/splash-motif-mobile.svg) | [Motif](../frontend/src/assets/page2/splash-motif-desktop.svg) |
| Kanan bawah | [Daun](../frontend/src/assets/page2/splash-daun-bawah-mobile.svg) | [Daun](../frontend/src/assets/page2/splash-daun-bawah-desktop.svg) |

Setiap kelompok menautkan berkas **pemanggil** dan gambar yang benar-benar dirujuk. Untuk mengganti satu gambar, ubah pemilih atau import lokal. Menimpa gambar asli mengubah semua pemakainya. SVG dengan nama hash dipetakan melalui nama variabel atau selector. `import.meta.glob` di Layout memilih berkas navigasi berdasarkan nama. Foto usaha dan bukti pembayaran tidak ada di direktori aset.

### Aset PublicControls

[PublicControls.jsx](../frontend/src/components/ui/PublicControls.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `mark` | [imgSimbolP.svg](../frontend/src/assets/imgSimbolP.svg) |
| `wordmark` | [imgTulisanPawon.svg](../frontend/src/assets/imgTulisanPawon.svg) |

### Aset AccessArt.js

[AccessArt.js](../frontend/src/features/auth/AccessArt.js)

| Variabel atau selector | Berkas |
| --- | --- |
| `layer0` | [34a3328bc4e2f594.svg](../frontend/src/assets/account/34a3328bc4e2f594.svg) |
| `layer1` | [a7913067c4c172c4.svg](../frontend/src/assets/account/a7913067c4c172c4.svg) |
| `layer2` | [9597b3ea0de57606.svg](../frontend/src/assets/account/9597b3ea0de57606.svg) |
| `layer3` | [20f4814a9304ae00.svg](../frontend/src/assets/account/20f4814a9304ae00.svg) |
| `layer4` | [1ca5885116c62544.svg](../frontend/src/assets/account/1ca5885116c62544.svg) |
| `layer5` | [979016fde0c15e9f.svg](../frontend/src/assets/account/979016fde0c15e9f.svg) |
| `layer6` | [e96b6a074fce6caa.svg](../frontend/src/assets/account/e96b6a074fce6caa.svg) |
| `layer7` | [29dfa98cd4ba5d1d.svg](../frontend/src/assets/account/29dfa98cd4ba5d1d.svg) |
| `layer8` | [70feed3fa07bbe12.svg](../frontend/src/assets/account/70feed3fa07bbe12.svg) |
| `layer9` | [9d5c4fe3410ae513.svg](../frontend/src/assets/account/9d5c4fe3410ae513.svg) |
| `layer10` | [95c9e3a40b785cdf.svg](../frontend/src/assets/account/95c9e3a40b785cdf.svg) |
| `layer11` | [fea57b0256ae41ad.svg](../frontend/src/assets/account/fea57b0256ae41ad.svg) |
| `layer12` | [91fa57dc2eacb586.svg](../frontend/src/assets/account/91fa57dc2eacb586.svg) |
| `layer13` | [70b4445e5b468939.svg](../frontend/src/assets/account/70b4445e5b468939.svg) |
| `layer14` | [3419f512e4dba072.svg](../frontend/src/assets/account/3419f512e4dba072.svg) |
| `layer15` | [a3eeedcb7fe21232.svg](../frontend/src/assets/account/a3eeedcb7fe21232.svg) |
| `layer16` | [4ac35c704270a87a.svg](../frontend/src/assets/account/4ac35c704270a87a.svg) |
| `layer17` | [b82e5f84a23cabf3.svg](../frontend/src/assets/account/b82e5f84a23cabf3.svg) |
| `layer18` | [dfd0ade32c892554.svg](../frontend/src/assets/account/dfd0ade32c892554.svg) |
| `layer19` | [32aa4a4fc97ec8ea.svg](../frontend/src/assets/account/32aa4a4fc97ec8ea.svg) |
| `layer20` | [logout-desktop-Group.svg](../frontend/src/assets/logout-desktop-Group.svg) |
| `layer21` | [bfe3ab0df7f5b307.svg](../frontend/src/assets/account/bfe3ab0df7f5b307.svg) |
| `layer22` | [logout-desktop-Group2.svg](../frontend/src/assets/logout-desktop-Group2.svg) |
| `layer23` | [logout-desktop-Group3.svg](../frontend/src/assets/logout-desktop-Group3.svg) |
| `layer24` | [logout-desktop-Group4.svg](../frontend/src/assets/logout-desktop-Group4.svg) |
| `layer25` | [11f7a4f1a76c07ab.svg](../frontend/src/assets/account/11f7a4f1a76c07ab.svg) |
| `layer26` | [3e62a12dc13dc6a0.svg](../frontend/src/assets/account/3e62a12dc13dc6a0.svg) |
| `layer27` | [7f1de43c6cf1c0d1.svg](../frontend/src/assets/account/7f1de43c6cf1c0d1.svg) |
| `layer28` | [cdca7f3e8b99f9e8.svg](../frontend/src/assets/account/cdca7f3e8b99f9e8.svg) |
| `layer29` | [31d5db1d73ac533e.svg](../frontend/src/assets/account/31d5db1d73ac533e.svg) |
| `layer30` | [8569012730af40e4.svg](../frontend/src/assets/account/8569012730af40e4.svg) |
| `layer31` | [076dc69f4a7598d0.svg](../frontend/src/assets/account/076dc69f4a7598d0.svg) |
| `layer32` | [3dbb21dbc3693e80.svg](../frontend/src/assets/account/3dbb21dbc3693e80.svg) |
| `layer33` | [8801afef0da15a05.svg](../frontend/src/assets/account/8801afef0da15a05.svg) |
| `layer34` | [10e98baf6dd212e1.svg](../frontend/src/assets/account/10e98baf6dd212e1.svg) |
| `layer35` | [ea2dbb7d14189bb3.svg](../frontend/src/assets/account/ea2dbb7d14189bb3.svg) |
| `layer36` | [62ab4bde4ac97685.svg](../frontend/src/assets/account/62ab4bde4ac97685.svg) |
| `layer37` | [726f58ef72a3791b.svg](../frontend/src/assets/account/726f58ef72a3791b.svg) |

### Aset AccountArt.js

[AccountArt.js](../frontend/src/features/auth/AccountArt.js)

| Variabel atau selector | Berkas |
| --- | --- |
| `waves` | [awal-gelombang-mobile.svg](../frontend/src/assets/page2/awal-gelombang-mobile.svg) |
| `wideWaves` | [awal-gelombang-desktop.svg](../frontend/src/assets/page2/awal-gelombang-desktop.svg) |
| `invalidLines` | [invalid-bingkai-mobile.svg](../frontend/src/assets/page2/invalid-bingkai-mobile.svg) |
| `invalidWideLines` | [invalid-bingkai-desktop.svg](../frontend/src/assets/page2/invalid-bingkai-desktop.svg) |
| `adminLines` | [admin-bingkai-mobile.svg](../frontend/src/assets/page2/admin-bingkai-mobile.svg) |
| `adminWideLines` | [admin-bingkai-desktop.svg](../frontend/src/assets/page2/admin-bingkai-desktop.svg) |
| `inviteWideLines` | [undangan-bingkai-desktop.svg](../frontend/src/assets/page2/undangan-bingkai-desktop.svg) |
| `resetLines` | [sandi-bingkai-mobile.svg](../frontend/src/assets/page2/sandi-bingkai-mobile.svg) |
| `resetWideLines` | [sandi-bingkai-desktop.svg](../frontend/src/assets/page2/sandi-bingkai-desktop.svg) |
| `sentLines` | [terkirim-bingkai-mobile.svg](../frontend/src/assets/page2/terkirim-bingkai-mobile.svg) |
| `sentWideLines` | [terkirim-bingkai-desktop.svg](../frontend/src/assets/page2/terkirim-bingkai-desktop.svg) |
| `recoverLines` | [pulihkan-bingkai-mobile.svg](../frontend/src/assets/page2/pulihkan-bingkai-mobile.svg) |
| `recoverWideLines` | [pulihkan-bingkai-desktop.svg](../frontend/src/assets/page2/pulihkan-bingkai-desktop.svg) |
| `reset` | [sandi-mobile.webp](../frontend/src/assets/page2/sandi-mobile.webp) |
| `resetWide` | [sandi-desktop.webp](../frontend/src/assets/page2/sandi-desktop.webp) |
| `admin` | [undangan-admin-mobile.webp](../frontend/src/assets/page2/undangan-admin-mobile.webp) |
| `adminWide` | [undangan-admin-desktop.webp](../frontend/src/assets/page2/undangan-admin-desktop.webp) |
| `invite` | [undangan-mobile.webp](../frontend/src/assets/page2/undangan-mobile.webp) |
| `inviteWide` | [undangan-desktop.webp](../frontend/src/assets/page2/undangan-desktop.webp) |
| `recover` | [pulihkan-mobile.webp](../frontend/src/assets/page2/pulihkan-mobile.webp) |
| `recoverWide` | [pulihkan-desktop.webp](../frontend/src/assets/page2/pulihkan-desktop.webp) |
| `art2` | [fc0c8f0e93f13d41.svg](../frontend/src/assets/account/fc0c8f0e93f13d41.svg) |
| `art3` | [603969726506995d.svg](../frontend/src/assets/account/603969726506995d.svg) |
| `art4` | [imgGroup.svg](../frontend/src/assets/imgGroup.svg) |
| `art5` | [imgGroup1.svg](../frontend/src/assets/imgGroup1.svg) |
| `art6` | [imgGroup2.svg](../frontend/src/assets/imgGroup2.svg) |
| `art7` | [6aaa146361ed9b64.svg](../frontend/src/assets/account/6aaa146361ed9b64.svg) |
| `art8` | [cd46c4a994ddcec1.svg](../frontend/src/assets/account/cd46c4a994ddcec1.svg) |
| `art9` | [c7db2cb5f2661ee4.svg](../frontend/src/assets/account/c7db2cb5f2661ee4.svg) |
| `art10` | [a7913067c4c172c4.svg](../frontend/src/assets/account/a7913067c4c172c4.svg) |
| `art11` | [22a26341512a418e.svg](../frontend/src/assets/account/22a26341512a418e.svg) |
| `art12` | [20f4814a9304ae00.svg](../frontend/src/assets/account/20f4814a9304ae00.svg) |
| `art13` | [1ca5885116c62544.svg](../frontend/src/assets/account/1ca5885116c62544.svg) |
| `art16` | [5735be6ea3c6742f.svg](../frontend/src/assets/account/5735be6ea3c6742f.svg) |
| `art17` | [08e64fff2b37367a.svg](../frontend/src/assets/account/08e64fff2b37367a.svg) |
| `art18` | [59a84532ff8c4d9c.svg](../frontend/src/assets/account/59a84532ff8c4d9c.svg) |
| `art19` | [49b7e96ffb853b19.svg](../frontend/src/assets/account/49b7e96ffb853b19.svg) |
| `art20` | [231fa6823a428f56.svg](../frontend/src/assets/account/231fa6823a428f56.svg) |
| `art21` | [3ff40690f54df899.svg](../frontend/src/assets/account/3ff40690f54df899.svg) |
| `art22` | [44765946a0600258.svg](../frontend/src/assets/account/44765946a0600258.svg) |
| `art23` | [85187e7981d1f710.svg](../frontend/src/assets/account/85187e7981d1f710.svg) |
| `art24` | [aa3578491738692a.svg](../frontend/src/assets/account/aa3578491738692a.svg) |
| `art25` | [a48448f9f2b51a76.svg](../frontend/src/assets/account/a48448f9f2b51a76.svg) |
| `art26` | [7d838f9224b4e4bd.svg](../frontend/src/assets/account/7d838f9224b4e4bd.svg) |
| `art27` | [36f410e104fc2f04.svg](../frontend/src/assets/account/36f410e104fc2f04.svg) |
| `art28` | [f9f71321402bb18d.svg](../frontend/src/assets/account/f9f71321402bb18d.svg) |
| `art30` | [fad1fa252b0ab750.svg](../frontend/src/assets/account/fad1fa252b0ab750.svg) |
| `art31` | [6527d5ade5b6f693.svg](../frontend/src/assets/account/6527d5ade5b6f693.svg) |
| `art32` | [logout-mobile-Group.svg](../frontend/src/assets/logout-mobile-Group.svg) |
| `art33` | [logout-mobile-Group1.svg](../frontend/src/assets/logout-mobile-Group1.svg) |
| `art34` | [logout-mobile-Group2.svg](../frontend/src/assets/logout-mobile-Group2.svg) |
| `art35` | [logout-mobile-Group3.svg](../frontend/src/assets/logout-mobile-Group3.svg) |
| `art36` | [logout-mobile-Group4.svg](../frontend/src/assets/logout-mobile-Group4.svg) |
| `art37` | [a4af5f1ec9ba0dee.svg](../frontend/src/assets/account/a4af5f1ec9ba0dee.svg) |
| `art38` | [93459ec0250e1baa.svg](../frontend/src/assets/account/93459ec0250e1baa.svg) |
| `art39` | [logout-desktop-Group.svg](../frontend/src/assets/logout-desktop-Group.svg) |
| `art40` | [7b8d0a6bc0eaf898.svg](../frontend/src/assets/account/7b8d0a6bc0eaf898.svg) |
| `art41` | [logout-desktop-Group2.svg](../frontend/src/assets/logout-desktop-Group2.svg) |
| `art42` | [logout-desktop-Group3.svg](../frontend/src/assets/logout-desktop-Group3.svg) |
| `art43` | [logout-desktop-Group4.svg](../frontend/src/assets/logout-desktop-Group4.svg) |
| `art45` | [7641acf789cbf23d.svg](../frontend/src/assets/account/7641acf789cbf23d.svg) |
| `art46` | [ec0e98f740c542d1.svg](../frontend/src/assets/account/ec0e98f740c542d1.svg) |
| `art47` | [d288cbf5bd6bd4c9.svg](../frontend/src/assets/account/d288cbf5bd6bd4c9.svg) |
| `art48` | [4abebf8d4d9a19bf.svg](../frontend/src/assets/account/4abebf8d4d9a19bf.svg) |
| `art49` | [432580127ec811fd.svg](../frontend/src/assets/account/432580127ec811fd.svg) |
| `art50` | [ff483e4d8cb2c48d.svg](../frontend/src/assets/account/ff483e4d8cb2c48d.svg) |
| `art51` | [3dbb21dbc3693e80.svg](../frontend/src/assets/account/3dbb21dbc3693e80.svg) |
| `art52` | [6b70522424d48490.svg](../frontend/src/assets/account/6b70522424d48490.svg) |
| `art53` | [10e98baf6dd212e1.svg](../frontend/src/assets/account/10e98baf6dd212e1.svg) |
| `art54` | [ea2dbb7d14189bb3.svg](../frontend/src/assets/account/ea2dbb7d14189bb3.svg) |
| `art56` | [ea9ef869c6d93b6d.svg](../frontend/src/assets/account/ea9ef869c6d93b6d.svg) |
| `art57` | [953f65d85bcf8861.svg](../frontend/src/assets/account/953f65d85bcf8861.svg) |
| `art58` | [imgGroup3.svg](../frontend/src/assets/imgGroup3.svg) |
| `art59` | [imgGroup5.svg](../frontend/src/assets/imgGroup5.svg) |
| `art60` | [72600cfd5c33f40d.svg](../frontend/src/assets/account/72600cfd5c33f40d.svg) |
| `art61` | [0a7a981015a42de6.svg](../frontend/src/assets/account/0a7a981015a42de6.svg) |
| `art62` | [6bab094780dc1028.svg](../frontend/src/assets/account/6bab094780dc1028.svg) |
| `art63` | [bd248d4e810db315.svg](../frontend/src/assets/account/bd248d4e810db315.svg) |
| `art64` | [35a40154cacbf2b5.svg](../frontend/src/assets/account/35a40154cacbf2b5.svg) |

### Aset AccountHelp

[AccountHelp.jsx](../frontend/src/features/auth/AccountHelp.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `arrow` | [arrow-light.svg](../frontend/src/assets/arrow-light.svg) |

### Aset AuthPage

[AuthPage.jsx](../frontend/src/features/auth/AuthPage.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `loginArt` | [masuk-mobile.webp](../frontend/src/assets/page2/masuk-mobile.webp) |
| `loginArtWide` | [masuk-desktop.webp](../frontend/src/assets/page2/masuk-desktop.webp) |
| `registerArt` | [daftar-mobile.webp](../frontend/src/assets/page2/daftar-mobile.webp) |
| `registerArtWide` | [daftar-desktop.webp](../frontend/src/assets/page2/daftar-desktop.webp) |
| `arrow` | [arrow-light.svg](../frontend/src/assets/arrow-light.svg) |

### Aset picker.css

[picker.css](../frontend/src/features/auth/picker.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.picker` | [picker-0-HeritageKonturTepi.svg](../frontend/src/assets/picker-0-HeritageKonturTepi.svg), [picker-0-PawonLatarOrganik.svg](../frontend/src/assets/picker-0-PawonLatarOrganik.svg), [picker-1-HeritageKonturTepi.svg](../frontend/src/assets/picker-1-HeritageKonturTepi.svg), [picker-1-PawonLatarOrganik.svg](../frontend/src/assets/picker-1-PawonLatarOrganik.svg) |
| `.picker-demo` | [picker-0-HeritageKonturTepi.svg](../frontend/src/assets/picker-0-HeritageKonturTepi.svg), [demo-m-PawonLatarOrganik.svg](../frontend/src/assets/demo-m-PawonLatarOrganik.svg) |
| `.picker.picker-demo` | [picker-1-HeritageKonturTepi.svg](../frontend/src/assets/picker-1-HeritageKonturTepi.svg), [demo-d-PawonLatarOrganik.svg](../frontend/src/assets/demo-d-PawonLatarOrganik.svg) |

### Aset Picker

[Picker.jsx](../frontend/src/features/auth/Picker.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `demoKitchen` | [demo-ruang.webp](../frontend/src/assets/page2/demo-ruang.webp) |
| `kitchen` | [pilih-ruang.webp](../frontend/src/assets/page2/pilih-ruang.webp) |

### Aset ResumeBusiness

[ResumeBusiness.jsx](../frontend/src/features/auth/ResumeBusiness.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `mark` | [imgSimbolP.svg](../frontend/src/assets/imgSimbolP.svg) |
| `wordmark` | [imgTulisanPawon.svg](../frontend/src/assets/imgTulisanPawon.svg) |

### Aset Welcome

[Welcome.jsx](../frontend/src/features/welcome/Welcome.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `hero` | [landing-mobile.webp](../frontend/src/assets/page2/landing-mobile.webp) |
| `heroWide` | [landing-desktop.webp](../frontend/src/assets/page2/landing-desktop.webp) |
| `orders` | [panduan-pesanan-mobile.webp](../frontend/src/assets/page2/panduan-pesanan-mobile.webp) |
| `ordersWide` | [panduan-pesanan-desktop.webp](../frontend/src/assets/page2/panduan-pesanan-desktop.webp) |
| `capacity` | [panduan-kapasitas-mobile.webp](../frontend/src/assets/page2/panduan-kapasitas-mobile.webp) |
| `capacityWide` | [panduan-kapasitas-desktop.webp](../frontend/src/assets/page2/panduan-kapasitas-desktop.webp) |
| `workflow` | [panduan-alur-mobile.webp](../frontend/src/assets/page2/panduan-alur-mobile.webp) |
| `workflowWide` | [panduan-alur-desktop.webp](../frontend/src/assets/page2/panduan-alur-desktop.webp) |
| `receipt` | [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) |
| `customer` | [header-profile.svg](../frontend/src/assets/header-profile.svg) |
| `stock` | [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |
| `clock` | [home-d-IconClock.svg](../frontend/src/assets/home-d-IconClock.svg) |
| `kitchen` | [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg) |
| `wallet` | [solo-IconWallet.svg](../frontend/src/assets/solo-IconWallet.svg) |
| `backArrow` | [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |
| `nextArrow` | [arrow-light.svg](../frontend/src/assets/arrow-light.svg) |
| `petalA` | [imgGroup.svg](../frontend/src/assets/imgGroup.svg) |
| `petalB` | [imgGroup1.svg](../frontend/src/assets/imgGroup1.svg) |
| `petalC` | [imgGroup2.svg](../frontend/src/assets/imgGroup2.svg) |
| `petalD` | [imgGroup3.svg](../frontend/src/assets/imgGroup3.svg) |
| `petalF` | [imgGroup5.svg](../frontend/src/assets/imgGroup5.svg) |

### Aset business.css

[business.css](../frontend/src/features/workspace/business.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-main:has(.manage)` | [more-m-PawonLatarOrganik.svg](../frontend/src/assets/more-m-PawonLatarOrganik.svg), [lainnya-bingkai-desktop.svg](../frontend/src/assets/page2/lainnya-bingkai-desktop.svg) |
| `.workspace-main:has(.owner-profile)` | [wizard-m-PawonLatarOrganik.svg](../frontend/src/assets/wizard-m-PawonLatarOrganik.svg), [wizard-d-PawonLatarOrganik.svg](../frontend/src/assets/wizard-d-PawonLatarOrganik.svg) |

### Aset Help

[Help.jsx](../frontend/src/features/workspace/Help.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `guidePhoto` | [panduan-mobile.webp](../frontend/src/assets/page2/panduan-mobile.webp) |
| `guidePhotoWide` | [panduan-desktop.webp](../frontend/src/assets/page2/panduan-desktop.webp) |

### Aset home.css

[home.css](../frontend/src/features/workspace/home.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-sidebar:before` | [home-d-Group.svg](../frontend/src/assets/home-d-Group.svg), [home-d-Group1.svg](../frontend/src/assets/home-d-Group1.svg), [home-d-Group2.svg](../frontend/src/assets/home-d-Group2.svg), [home-d-Group4.svg](../frontend/src/assets/home-d-Group4.svg), [home-d-Group5.svg](../frontend/src/assets/home-d-Group5.svg) |
| `.workspace-main:has(.home-columns)` | [pemilik-latar-mobile.svg](../frontend/src/assets/page2/pemilik-latar-mobile.svg), [pemilik-latar-desktop.svg](../frontend/src/assets/page2/pemilik-latar-desktop.svg) |
| `.dashboard-tools > a:after` | [home-m-IconBack.svg](../frontend/src/assets/home-m-IconBack.svg) |
| `.dashboard-tools > a:nth-child(2):after` | [home-m-IconBack1.svg](../frontend/src/assets/home-m-IconBack1.svg) |
| `.dashboard-tools > a:nth-child(3):after` | [home-m-IconBack2.svg](../frontend/src/assets/home-m-IconBack2.svg) |
| `.dashboard-tools > a:nth-child(4):after` | [home-m-IconBack3.svg](../frontend/src/assets/home-m-IconBack3.svg) |
| `.home-columns .dashboard-orders` | [home-d-PesananHariIni.svg](../frontend/src/assets/home-d-PesananHariIni.svg) |

### Aset HomeSummary

[HomeSummary.jsx](../frontend/src/features/workspace/HomeSummary.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `order` | [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) |
| `kitchen` | [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg) |
| `clock` | [home-d-IconClock.svg](../frontend/src/assets/home-d-IconClock.svg) |
| `box` | [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |
| `alert` | [home-d-IconAlert.svg](../frontend/src/assets/home-d-IconAlert.svg) |
| `activity` | [pemilik-mobile.webp](../frontend/src/assets/page2/pemilik-mobile.webp) |
| `desktop` | [pemilik-desktop.webp](../frontend/src/assets/page2/pemilik-desktop.webp) |

### Aset Layout

[Layout.jsx](../frontend/src/features/workspace/Layout.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `profileGlyph` | [header-profile.svg](../frontend/src/assets/header-profile.svg) |
| `exitGlyph` | [panel-Frame.svg](../frontend/src/assets/panel-Frame.svg) |
| `backIcon` | [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |
| roleIcons dan Bell | Ikon Lucide di [Layout.jsx](../frontend/src/features/workspace/Layout.jsx) |
| `navWeave` | [nav-weave.svg](../frontend/src/assets/nav-weave.svg) |
| `navMark` | [nav-mark.svg](../frontend/src/assets/nav-mark.svg) |
| `navWord` | [nav-word.svg](../frontend/src/assets/nav-word.svg) |
| `navOrders` | [nav-orders.svg](../frontend/src/assets/nav-orders.svg) |
| `navMore` | [nav-more.svg](../frontend/src/assets/nav-more.svg) |
| `taskGlyph` | [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) |
| `clockGlyph` | [home-d-IconClock.svg](../frontend/src/assets/home-d-IconClock.svg) |
| `issueGlyph` | [home-d-IconAlert.svg](../frontend/src/assets/home-d-IconAlert.svg) |
| `boxGlyph` | [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |
| `orderIcon` | [dashboard-orders.svg](../frontend/src/assets/dashboard-orders.svg) |
| `boxIcon` | [dashboard-box.svg](../frontend/src/assets/dashboard-box.svg) |
| `clockIcon` | [dashboard-clock.svg](../frontend/src/assets/dashboard-clock.svg) |
| `walletIcon` | [dashboard-wallet.svg](../frontend/src/assets/dashboard-wallet.svg) |
| `import.meta.glob` | [mobile-home.svg](../frontend/src/assets/mobile-home.svg), [mobile-kitchen.svg](../frontend/src/assets/mobile-kitchen.svg), [mobile-more.svg](../frontend/src/assets/mobile-more.svg), [mobile-orders-kontur.svg](../frontend/src/assets/mobile-orders-kontur.svg), [mobile-orders.svg](../frontend/src/assets/mobile-orders.svg), [mobile-wallet.svg](../frontend/src/assets/mobile-wallet.svg), [sidebar-AnalisisUsaha.svg](../frontend/src/assets/sidebar-AnalisisUsaha.svg), [sidebar-Beranda.svg](../frontend/src/assets/sidebar-Beranda.svg), [sidebar-Brand.svg](../frontend/src/assets/sidebar-Brand.svg), [sidebar-KemampuanDapur.svg](../frontend/src/assets/sidebar-KemampuanDapur.svg), [sidebar-Keuangan.svg](../frontend/src/assets/sidebar-Keuangan.svg), [sidebar-Mark.svg](../frontend/src/assets/sidebar-Mark.svg), [sidebar-MenuHarian.svg](../frontend/src/assets/sidebar-MenuHarian.svg), [sidebar-MenuLainnya.svg](../frontend/src/assets/sidebar-MenuLainnya.svg), [sidebar-Pengaturan.svg](../frontend/src/assets/sidebar-Pengaturan.svg), [sidebar-Persediaan.svg](../frontend/src/assets/sidebar-Persediaan.svg), [sidebar-Pesanan.svg](../frontend/src/assets/sidebar-Pesanan.svg), [sidebar-Produksi.svg](../frontend/src/assets/sidebar-Produksi.svg) |

### Aset LogoutDesktopArt

[LogoutDesktopArt.jsx](../frontend/src/features/workspace/LogoutDesktopArt.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `imgDesktop176KonfirmasiKeluar` | [awal-gelombang-desktop.svg](../frontend/src/assets/page2/awal-gelombang-desktop.svg) |
| `imgDesktop176KonfirmasiKeluar1` | [keluar-kontur-desktop.svg](../frontend/src/assets/page2/keluar-kontur-desktop.svg) |
| `imgGroup` | [logout-desktop-Group.svg](../frontend/src/assets/logout-desktop-Group.svg) |
| `imgGroup1` | [logout-desktop-Group1.svg](../frontend/src/assets/logout-desktop-Group1.svg) |
| `imgGroup2` | [logout-desktop-Group2.svg](../frontend/src/assets/logout-desktop-Group2.svg) |
| `imgGroup3` | [logout-desktop-Group3.svg](../frontend/src/assets/logout-desktop-Group3.svg) |
| `imgGroup4` | [logout-desktop-Group4.svg](../frontend/src/assets/logout-desktop-Group4.svg) |

### Aset LogoutMobileArt

[LogoutMobileArt.jsx](../frontend/src/features/workspace/LogoutMobileArt.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `imgMobile176KonfirmasiKeluar` | [awal-gelombang-mobile.svg](../frontend/src/assets/page2/awal-gelombang-mobile.svg) |
| `imgMobile176KonfirmasiKeluar1` | [keluar-kontur-mobile.svg](../frontend/src/assets/page2/keluar-kontur-mobile.svg) |
| `imgGroup` | [logout-mobile-Group.svg](../frontend/src/assets/logout-mobile-Group.svg) |
| `imgGroup1` | [logout-mobile-Group1.svg](../frontend/src/assets/logout-mobile-Group1.svg) |
| `imgGroup2` | [logout-mobile-Group2.svg](../frontend/src/assets/logout-mobile-Group2.svg) |
| `imgGroup3` | [logout-mobile-Group3.svg](../frontend/src/assets/logout-mobile-Group3.svg) |
| `imgGroup4` | [logout-mobile-Group4.svg](../frontend/src/assets/logout-mobile-Group4.svg) |

### Aset menuBank.css

[menuBank.css](../frontend/src/features/workspace/menuBank.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-main:has(.menu-bank,.menu-editor)` | [fbd81c3e1ee05744.svg](../frontend/src/assets/fbd81c3e1ee05744.svg), [menu-bingkai-mobile.svg](../frontend/src/assets/page2/menu-bingkai-mobile.svg), [10152a196318e9b3.svg](../frontend/src/assets/10152a196318e9b3.svg), [menu-bingkai-desktop.svg](../frontend/src/assets/page2/menu-bingkai-desktop.svg) |
| `.workspace-main:has(.menu-editor)` | [e54ddff907cd80fb.svg](../frontend/src/assets/e54ddff907cd80fb.svg), [de0efafa28ada9ce.svg](../frontend/src/assets/de0efafa28ada9ce.svg), [10152a196318e9b3.svg](../frontend/src/assets/10152a196318e9b3.svg), [205ec70a04da89eb.svg](../frontend/src/assets/205ec70a04da89eb.svg) |
| `.bank-search` | [order-search.svg](../frontend/src/assets/order-search.svg) |

### Aset MenuBank

[MenuBank.jsx](../frontend/src/features/workspace/MenuBank.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `cookPhoto` | [menu-resep-mobile.webp](../frontend/src/assets/page2/menu-resep-mobile.webp) |
| `cookPhotoWide` | [menu-resep-desktop.webp](../frontend/src/assets/page2/menu-resep-desktop.webp) |
| `exampleMeal` | [menu-ayam-mobile.webp](../frontend/src/assets/page2/menu-ayam-mobile.webp) |
| `exampleMealWide` | [menu-ayam-desktop.webp](../frontend/src/assets/page2/menu-ayam-desktop.webp) |
| `kitchenPhoto` | [menu-dapur-mobile.webp](../frontend/src/assets/page2/menu-dapur-mobile.webp) |
| `kitchenPhotoWide` | [menu-dapur-desktop.webp](../frontend/src/assets/page2/menu-dapur-desktop.webp) |

### Aset OrdersPage

[OrdersPage.jsx](../frontend/src/features/workspace/OrdersPage.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `editorial` | [pesanan-mobile.webp](../frontend/src/assets/page2/pesanan-mobile.webp) |
| `editorialWide` | [pesanan-desktop.webp](../frontend/src/assets/page2/pesanan-desktop.webp) |
| `eventMeal` | [pesanan-khusus-mobile.webp](../frontend/src/assets/page2/pesanan-khusus-mobile.webp) |
| `eventMealWide` | [pesanan-khusus-desktop.webp](../frontend/src/assets/page2/pesanan-khusus-desktop.webp) |
| `meal` | [pesanan-harian-mobile.webp](../frontend/src/assets/page2/pesanan-harian-mobile.webp) |
| `mealWide` | [pesanan-harian-desktop.webp](../frontend/src/assets/page2/pesanan-harian-desktop.webp) |

### Aset recipes.css

[recipes.css](../frontend/src/features/workspace/recipes.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-main:has(.recipe-bank)` | [fbd81c3e1ee05744.svg](../frontend/src/assets/fbd81c3e1ee05744.svg), [1fb922c13c942488.svg](../frontend/src/assets/1fb922c13c942488.svg), [10152a196318e9b3.svg](../frontend/src/assets/10152a196318e9b3.svg), [84913118370e823c.svg](../frontend/src/assets/84913118370e823c.svg) |
| `.workspace-main:has(.recipe-detail)` | [fbd81c3e1ee05744.svg](../frontend/src/assets/fbd81c3e1ee05744.svg), [6c7ee2578669318a.svg](../frontend/src/assets/6c7ee2578669318a.svg), [10152a196318e9b3.svg](../frontend/src/assets/10152a196318e9b3.svg), [fbccffec012eeb1d.svg](../frontend/src/assets/fbccffec012eeb1d.svg) |
| `.workspace-main:has(.version-page)` | [7b765cea88677794.svg](../frontend/src/assets/7b765cea88677794.svg), [fbccffec012eeb1d.svg](../frontend/src/assets/fbccffec012eeb1d.svg) |
| `.workspace-main:has(.version-edit)` | [2396fedaf6e22751.svg](../frontend/src/assets/2396fedaf6e22751.svg), [805f0864a3480922.svg](../frontend/src/assets/805f0864a3480922.svg) |

### Aset RecipeVersions

[RecipeVersions.jsx](../frontend/src/features/workspace/RecipeVersions.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `kitchen` | [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg) |
| `box` | [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |

### Aset roleHome.css

[roleHome.css](../frontend/src/features/workspace/roleHome.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-main:has(.role-home)` | [worker-PawonLatarOrganik.svg](../frontend/src/assets/worker-PawonLatarOrganik.svg), [worker-d-PawonLatarOrganik.svg](../frontend/src/assets/worker-d-PawonLatarOrganik.svg) |
| `.workspace-main:has(.admin-home)` | [admin-PawonLatarOrganik.svg](../frontend/src/assets/admin-PawonLatarOrganik.svg), [admin-d-PawonLatarOrganik.svg](../frontend/src/assets/admin-d-PawonLatarOrganik.svg) |
| `.role-hero` | [admin-ProduksiHariIni.svg](../frontend/src/assets/admin-ProduksiHariIni.svg) |
| `.worker-home .role-hero` | [worker-TugasBerikutnya.svg](../frontend/src/assets/worker-TugasBerikutnya.svg) |
| `.role-hero:before` | [home-d-Group.svg](../frontend/src/assets/home-d-Group.svg), [home-d-Group1.svg](../frontend/src/assets/home-d-Group1.svg), [home-d-Group2.svg](../frontend/src/assets/home-d-Group2.svg), [home-d-Group4.svg](../frontend/src/assets/home-d-Group4.svg), [home-d-Group5.svg](../frontend/src/assets/home-d-Group5.svg) |

### Aset RoleHome

[RoleHome.jsx](../frontend/src/features/workspace/RoleHome.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `workerArt` | [pekerja-mobile.webp](../frontend/src/assets/page2/pekerja-mobile.webp) |
| `workerArtWide` | [pekerja-desktop.webp](../frontend/src/assets/page2/pekerja-desktop.webp) |
| `adminArt` | [admin-mobile.webp](../frontend/src/assets/page2/admin-mobile.webp) |
| `adminArtWide` | [admin-desktop.webp](../frontend/src/assets/page2/admin-desktop.webp) |
| `orders` | [home-d-IconOrders.svg](../frontend/src/assets/home-d-IconOrders.svg) |
| `clock` | [home-d-IconClock.svg](../frontend/src/assets/home-d-IconClock.svg) |
| `alert` | [home-d-IconAlert.svg](../frontend/src/assets/home-d-IconAlert.svg) |
| `box` | [home-d-IconBox.svg](../frontend/src/assets/home-d-IconBox.svg) |
| `wallet` | [solo-IconWallet.svg](../frontend/src/assets/solo-IconWallet.svg) |
| `kitchen` | [home-d-IconKitchen.svg](../frontend/src/assets/home-d-IconKitchen.svg) |
| `check` | [worker-IconCheck.svg](../frontend/src/assets/worker-IconCheck.svg) |

### Aset settings.css

[settings.css](../frontend/src/features/workspace/settings.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-main:has(.settings-page)` | [pengaturan-bingkai-mobile.svg](../frontend/src/assets/page2/pengaturan-bingkai-mobile.svg), [pengaturan-bingkai-desktop.svg](../frontend/src/assets/page2/pengaturan-bingkai-desktop.svg) |

### Aset Settings

[Settings.jsx](../frontend/src/features/workspace/Settings.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| SettingsGroup dan Setting | Ikon Lucide di [Settings.jsx](../frontend/src/features/workspace/Settings.jsx) |

### Aset Setup

[Setup.jsx](../frontend/src/features/workspace/Setup.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `back` | [arrow-back.svg](../frontend/src/assets/arrow-back.svg) |

### Aset wizard.css

[wizard.css](../frontend/src/features/workspace/wizard.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.wizard` | [wizard-m-PawonLatarOrganik.svg](../frontend/src/assets/wizard-m-PawonLatarOrganik.svg), [wizard-d-PawonLatarOrganik.svg](../frontend/src/assets/wizard-d-PawonLatarOrganik.svg) |
| `.wizard form` | [wizard-m-HeritageKonturTepi.svg](../frontend/src/assets/wizard-m-HeritageKonturTepi.svg), [picker-1-HeritageKonturTepi.svg](../frontend/src/assets/picker-1-HeritageKonturTepi.svg) |

### Aset global.css

[global.css](../frontend/src/styles/global.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.access-backdrop` | [a456160fa91cde5d.svg](../frontend/src/assets/account/a456160fa91cde5d.svg), [awal-gelombang-desktop.svg](../frontend/src/assets/page2/awal-gelombang-desktop.svg), [1477b9df660fbc4a.svg](../frontend/src/assets/account/1477b9df660fbc4a.svg) |
| `.auth .auth-links .action::after` | [auth-arrow.svg](../frontend/src/assets/auth-arrow.svg) |
| `.auth` | [masuk-kontur-desktop.svg](../frontend/src/assets/page2/masuk-kontur-desktop.svg) |
| `.auth--register` | [daftar-kontur-desktop.svg](../frontend/src/assets/page2/daftar-kontur-desktop.svg) |

### Aset workspace.css

[workspace.css](../frontend/src/styles/workspace.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.dashboard-orders` | [dashboard-orders-pattern.svg](../frontend/src/assets/dashboard-orders-pattern.svg) |
| `.workspace-main:has(.dashboard-tools)` | [dashboard-contours.svg](../frontend/src/assets/dashboard-contours.svg), [dashboard-organic.svg](../frontend/src/assets/dashboard-organic.svg) |
| `.workspace-main:has(.orders-page)` | [mobile-orders-kontur.svg](../frontend/src/assets/mobile-orders-kontur.svg), [pesanan-bingkai-mobile.svg](../frontend/src/assets/page2/pesanan-bingkai-mobile.svg), [pesanan-bingkai-desktop.svg](../frontend/src/assets/page2/pesanan-bingkai-desktop.svg) |
| `.orders-index input[type=search]` | [order-search.svg](../frontend/src/assets/order-search.svg) |

### Aset welcome.css

[welcome.css](../frontend/src/features/welcome/welcome.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.welcome` | [awal-kontur-mobile.svg](../frontend/src/assets/page2/awal-kontur-mobile.svg), [awal-gelombang-mobile.svg](../frontend/src/assets/page2/awal-gelombang-mobile.svg), [awal-kontur-desktop.svg](../frontend/src/assets/page2/awal-kontur-desktop.svg), [awal-gelombang-desktop.svg](../frontend/src/assets/page2/awal-gelombang-desktop.svg) |
| `.guide-1` | [pesanan-kontur-mobile.svg](../frontend/src/assets/page2/pesanan-kontur-mobile.svg), [pesanan-kontur-desktop.svg](../frontend/src/assets/page2/pesanan-kontur-desktop.svg) |
| `.guide-2` | [kapasitas-gelombang-mobile.svg](../frontend/src/assets/page2/kapasitas-gelombang-mobile.svg), [kapasitas-kontur-mobile.svg](../frontend/src/assets/page2/kapasitas-kontur-mobile.svg), [kapasitas-gelombang-desktop.svg](../frontend/src/assets/page2/kapasitas-gelombang-desktop.svg), [kapasitas-kontur-desktop.svg](../frontend/src/assets/page2/kapasitas-kontur-desktop.svg) |
| `.guide-3` | [alur-gelombang-mobile.svg](../frontend/src/assets/page2/alur-gelombang-mobile.svg), [alur-kontur-mobile.svg](../frontend/src/assets/page2/alur-kontur-mobile.svg), [alur-gelombang-desktop.svg](../frontend/src/assets/page2/alur-gelombang-desktop.svg), [alur-kontur-desktop.svg](../frontend/src/assets/page2/alur-kontur-desktop.svg) |

### Aset FeatureStory

[FeatureStory.jsx](../frontend/src/features/workspace/FeatureStory.jsx)

| Variabel atau selector | Berkas |
| --- | --- |
| `ingredients` | [stok-mobile.webp](../frontend/src/assets/page2/stok-mobile.webp) |
| `ingredientsWide` | [stok-desktop.webp](../frontend/src/assets/page2/stok-desktop.webp) |
| `tasks` | [produksi-mobile.webp](../frontend/src/assets/page2/produksi-mobile.webp) |
| `tasksWide` | [produksi-desktop.webp](../frontend/src/assets/page2/produksi-desktop.webp) |
| `payments` | [keuangan-mobile.webp](../frontend/src/assets/page2/keuangan-mobile.webp) |
| `paymentsWide` | [keuangan-desktop.webp](../frontend/src/assets/page2/keuangan-desktop.webp) |
| `packing` | [kemas-mobile.webp](../frontend/src/assets/page2/kemas-mobile.webp) |
| `packingWide` | [kemas-desktop.webp](../frontend/src/assets/page2/kemas-desktop.webp) |
| `analytics` | [analisis-mobile.webp](../frontend/src/assets/page2/analisis-mobile.webp) |
| `analyticsWide` | [analisis-desktop.webp](../frontend/src/assets/page2/analisis-desktop.webp) |

### Aset records.css

[records.css](../frontend/src/features/workspace/records.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.record-search` | [order-search.svg](../frontend/src/assets/order-search.svg) |

### Aset operations.css

[operations.css](../frontend/src/features/workspace/operations.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.workspace-shell` | [fitur-kontur-mobile.svg](../frontend/src/assets/page2/fitur-kontur-mobile.svg), [fitur-kontur-desktop.svg](../frontend/src/assets/page2/fitur-kontur-desktop.svg) |
| `.workspace-main[data-page="stok"]` | [stok-latar-mobile.svg](../frontend/src/assets/page2/stok-latar-mobile.svg), [stok-latar-desktop.svg](../frontend/src/assets/page2/stok-latar-desktop.svg) |
| `.workspace-main[data-page="harga"]` | [harga-bingkai-mobile.svg](../frontend/src/assets/page2/harga-bingkai-mobile.svg), [harga-bingkai-desktop.svg](../frontend/src/assets/page2/harga-bingkai-desktop.svg) |
| `.workspace-main[data-page="kapasitas"]` | [kapasitas-bingkai-mobile.svg](../frontend/src/assets/page2/kapasitas-bingkai-mobile.svg), [kapasitas-bingkai-desktop.svg](../frontend/src/assets/page2/kapasitas-bingkai-desktop.svg) |
| `.workspace-main[data-page="kelayakan"]` | [kelayakan-bingkai-mobile.svg](../frontend/src/assets/page2/kelayakan-bingkai-mobile.svg), [kelayakan-bingkai-desktop.svg](../frontend/src/assets/page2/kelayakan-bingkai-desktop.svg) |
| `.workspace-main[data-page="kalkulator"]` | [calculator-latar.svg](../frontend/src/assets/calculator-latar.svg), [kalkulator-bingkai-desktop.svg](../frontend/src/assets/page2/kalkulator-bingkai-desktop.svg) |
| `.workspace-main[data-page="simulasi"]` | [capacity-latar.svg](../frontend/src/assets/capacity-latar.svg), [simulasi-bingkai-desktop.svg](../frontend/src/assets/page2/simulasi-bingkai-desktop.svg) |
| `.workspace-main[data-page="pesan-whatsapp"]` | [pesan-bingkai-mobile.svg](../frontend/src/assets/page2/pesan-bingkai-mobile.svg), [pesan-bingkai-desktop.svg](../frontend/src/assets/page2/pesan-bingkai-desktop.svg) |
| `.workspace-main[data-page="aksesibilitas"]` | [aksesibilitas-bingkai-mobile.svg](../frontend/src/assets/page2/aksesibilitas-bingkai-mobile.svg), [aksesibilitas-bingkai-desktop.svg](../frontend/src/assets/page2/aksesibilitas-bingkai-desktop.svg) |
| `.workspace-main[data-page="profil"]` | [profil-bingkai-mobile.svg](../frontend/src/assets/page2/profil-bingkai-mobile.svg), [profil-bingkai-desktop.svg](../frontend/src/assets/page2/profil-bingkai-desktop.svg) |
| `.workspace-main[data-page="jadwal"]` | [jadwal-bingkai-mobile.svg](../frontend/src/assets/page2/jadwal-bingkai-mobile.svg), [jadwal-bingkai-desktop.svg](../frontend/src/assets/page2/jadwal-bingkai-desktop.svg) |
| `.workspace-main[data-page="dapur"]` | [dapur-bingkai-mobile.svg](../frontend/src/assets/page2/dapur-bingkai-mobile.svg), [dapur-bingkai-desktop.svg](../frontend/src/assets/page2/dapur-bingkai-desktop.svg) |
| `.workspace-main[data-page="kendala"]` | [kendala-bingkai-mobile.svg](../frontend/src/assets/page2/kendala-bingkai-mobile.svg), [kendala-bingkai-desktop.svg](../frontend/src/assets/page2/kendala-bingkai-desktop.svg) |
| `.workspace-main[data-page="pelanggan"]` | [pelanggan-latar-mobile.svg](../frontend/src/assets/page2/pelanggan-latar-mobile.svg), [pelanggan-latar-desktop.svg](../frontend/src/assets/page2/pelanggan-latar-desktop.svg) |
| `.workspace-main[data-page="anggota"]` | [tim-latar-mobile.svg](../frontend/src/assets/page2/tim-latar-mobile.svg), [tim-latar-desktop.svg](../frontend/src/assets/page2/tim-latar-desktop.svg) |
| `.workspace-main[data-page="tugas"]` | [produksi-latar-mobile.svg](../frontend/src/assets/page2/produksi-latar-mobile.svg), [produksi-latar-desktop.svg](../frontend/src/assets/page2/produksi-latar-desktop.svg) |
| `.workspace-main[data-page="pengiriman"]` | [kemas-latar-mobile.svg](../frontend/src/assets/page2/kemas-latar-mobile.svg), [kemas-latar-desktop.svg](../frontend/src/assets/page2/kemas-latar-desktop.svg) |
| `.workspace-main[data-page="analisis"]` | [analisis-latar-mobile.svg](../frontend/src/assets/page2/analisis-latar-mobile.svg), [analisis-latar-desktop.svg](../frontend/src/assets/page2/analisis-latar-desktop.svg) |
| `.workspace-main[data-page="keuangan"]` | [keuangan-latar-mobile.svg](../frontend/src/assets/page2/keuangan-latar-mobile.svg), [keuangan-latar-desktop.svg](../frontend/src/assets/page2/keuangan-latar-desktop.svg) |
| `.workspace-main[data-page="notifikasi"]` | [notifikasi-latar-mobile.svg](../frontend/src/assets/page2/notifikasi-latar-mobile.svg), [notifikasi-latar-desktop.svg](../frontend/src/assets/page2/notifikasi-latar-desktop.svg) |
| `.workspace-main[data-page="bantuan"]` | [bantuan-latar-mobile.svg](../frontend/src/assets/page2/bantuan-latar-mobile.svg), [bantuan-latar-desktop.svg](../frontend/src/assets/page2/bantuan-latar-desktop.svg) |
| `.workspace-main[data-page="belanja"]` | [belanja-latar-mobile.svg](../frontend/src/assets/page2/belanja-latar-mobile.svg), [belanja-latar-desktop.svg](../frontend/src/assets/page2/belanja-latar-desktop.svg) |
| `.workspace-main[data-page="menu-harian"]` | [harian-latar-mobile.svg](../frontend/src/assets/page2/harian-latar-mobile.svg), [harian-latar-desktop.svg](../frontend/src/assets/page2/harian-latar-desktop.svg) |

### Aset splash.css

[splash.css](../frontend/src/features/auth/splash.css)

| Variabel atau selector | Berkas |
| --- | --- |
| `.splash` | [splash-bingkai-mobile.svg](../frontend/src/assets/page2/splash-bingkai-mobile.svg), [splash-bingkai-desktop.svg](../frontend/src/assets/page2/splash-bingkai-desktop.svg) |

### Aset tanpa acuan langsung

[c90f3063d056a610.svg](../frontend/src/assets/account/c90f3063d056a610.svg), [auth-contours.svg](../frontend/src/assets/auth-contours.svg), [home-d-HeritageKonturTepi.svg](../frontend/src/assets/home-d-HeritageKonturTepi.svg), [settings-d-HeritageKonturTepi.svg](../frontend/src/assets/settings-d-HeritageKonturTepi.svg), [settings-m-HeritageKonturTepi.svg](../frontend/src/assets/settings-m-HeritageKonturTepi.svg). Kelima SVG ini dipertahankan karena tujuan awalnya belum pasti. [order-meal.png](../frontend/src/assets/order-meal.png) digunakan untuk pengujian unggah pada [fixture akun](../frontend/e2e/account.fixture.spec.js).

[Kembali ke daftar isi](#daftar-isi).

## Indeks Figma

Acuan visual adalah **[Page 2](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18629)**. M berarti mobile dan D desktop. Nomor desain yang berulang memiliki beberapa contoh di halaman ini. Lihat [audit frontend](frontend-audit.md) untuk membedakan pembacaan metadata dari pemeriksaan visual.

[Panel](#panel-figma) · [Admin lengkap](#variasi-admin-lengkap) · [Komponen dan usulan](#referensi-pendukung) · [Daftar isi](#daftar-isi)

### Panel Figma

| Panel dan profil | Page 2 |
| --- | --- |
| Profil / owner | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109059) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109124) |
| Profil / admin | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109076) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109141) |
| Profil / worker | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109090) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109155) |
| Profil / solo | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109107) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109172) |
| Notifikasi / admin | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109189) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109207) |
| Notifikasi / worker | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109195) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109213) |
| Notifikasi / solo | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109201) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109219) |
| Notifikasi / owner | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160861) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160901) |
| Notifikasi / admin-full | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160874) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160914) |
| Profil / admin-full | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160887) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160927) |

Semua panel ini dirender oleh [WorkspaceLayout](../frontend/src/features/workspace/Layout.jsx). Buka [panduan panel](#panel-notifikasi-dan-profil).

### Alur utama

| Frame | Page 2 | Padanan kode |
| --- | --- | --- |
| <a id="f1"></a>1 Landing | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18678) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58544) | Aset foto kedua untuk [Masuk](#masuk); `/` kini memulai splash. |
| <a id="f2"></a>2 Masuk | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18874) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58743) | [Masuk](#masuk) |
| <a id="f3"></a>3 Daftar usaha | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19165) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59041) | [Daftar usaha dan anggota](#daftar-usaha-dan-anggota) |
| <a id="f4"></a>4 Undangan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19425) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60215) | [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) |
| <a id="f5"></a>5 Onboarding | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19623) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60606) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f6"></a>6 Sumber daya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19785) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60844) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f7"></a>7 Data awal | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-19928) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61060) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f8"></a>8 Beranda pemilik | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20078) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61772) | [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap) |
| <a id="f9"></a>9 Beranda admin | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20456) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65978) | [Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan) |
| <a id="f10"></a>10 Beranda pekerja | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-20729) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68357) | [Tugas hari ini untuk pekerja](#tugas-hari-ini-untuk-pekerja) |
| <a id="f11"></a>11 Pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21031) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70286) | [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) |
| <a id="f12"></a>12 Pelanggan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21363) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74636) | [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) |
| <a id="f13"></a>13 Pesanan harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21573) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71166) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| <a id="f14"></a>14 Pesanan khusus | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-21832) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78086) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| <a id="f15"></a>15 Quick check | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22074) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71789) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f16"></a>16 Decision Engine | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22296) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78941) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f17"></a>17 Simulasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22591) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79571) | [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f18"></a>18 Penawaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-22834) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82202) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f19"></a>19 Detail pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23095) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72353) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f20"></a>20 Bank bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23327) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85940) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| <a id="f21"></a>21 Bank resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23557) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86517) | [Kumpulan resep](#kumpulan-resep) |
| <a id="f22"></a>22 Detail resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-23811) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86812) | [Detail resep dan takaran](#detail-resep-dan-takaran) |
| <a id="f23"></a>23 Bank menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24067) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87968) | [Daftar menu](#daftar-menu) |
| <a id="f24"></a>24 Menu harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24354) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75205) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| <a id="f25"></a>25 Kalkulator | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24595) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88620) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| <a id="f26"></a>26 Kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-24892) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89613) | [Cek kapasitas dapur](#cek-kapasitas-dapur) |
| <a id="f27"></a>27 Stok | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25148) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90203) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| <a id="f28"></a>28 Belanja | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25430) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91088) | [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) |
| <a id="f29"></a>29 Penerimaan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25685) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91384) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| <a id="f30"></a>30 Produksi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-25977) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92247) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f31"></a>31 Batch | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26281) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92592) | [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| <a id="f32"></a>32 Tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26566) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96328) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f33"></a>33 Tugas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-26840) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93477) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f34"></a>34 Pengemasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27053) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93745) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f35"></a>35 Pengiriman | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27321) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94897) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f36"></a>36 Serah terima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27585) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95202) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f37"></a>37 Keuangan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-27841) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98806) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f38"></a>38 Tagihan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28115) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99986) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f39"></a>39 Pembayaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28342) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100271) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f40"></a>40 DP | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28603) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83659) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f41"></a>41 Pengeluaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-28880) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99702) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f42"></a>42 Analisis | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29106) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101675) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| <a id="f43"></a>43 Notifikasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29370) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102598) | [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) |
| <a id="f44"></a>44 Pengaturan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29649) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103191) | [Pengaturan utama dan data demo](#pengaturan-utama-dan-data-demo) |
| <a id="f45"></a>45 Bantuan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-29914) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104072) | [Panduan PAWON dan tanya jawab](#panduan-pawon-dan-tanya-jawab) |
| <a id="f46"></a>46 Tempel WhatsApp | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30151) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76085) | [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) |
| <a id="f47"></a>47 Kondisi sistem | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30424) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104655) | Pesan per komponen |
| <a id="f48"></a>48 Splash | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30650) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57717) | [Halaman awal](#halaman-awal) · saat membuka aplikasi |
| <a id="f49"></a>49 Panduan 1 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-30797) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57864) | [Panduan tiga langkah](#panduan-tiga-langkah) |
| <a id="f50"></a>50 Panduan 2 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31000) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58084) | [Panduan tiga langkah](#panduan-tiga-langkah) |
| <a id="f51"></a>51 Panduan 3 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31203) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-58304) | [Panduan tiga langkah](#panduan-tiga-langkah) |
| <a id="f52"></a>52 Pulihkan akun | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31426) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59308) | [Pemulihan dan email terkirim](#pemulihan-dan-email-terkirim) |
| <a id="f53"></a>53 Email pemulihan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31673) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59555) | [Pemulihan dan email terkirim](#pemulihan-dan-email-terkirim) |
| <a id="f54"></a>54 Mode Mandiri | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-31886) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63557) | [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri), [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan) |
| <a id="f55"></a>55 Tambah pelanggan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32124) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74901) | [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) |
| <a id="f56"></a>56 Variasi pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32354) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-71466) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f57"></a>57 Revisi pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32603) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72640) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f58"></a>58 Pembatalan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-32846) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73492) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f59"></a>59 Refund | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33064) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85117) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f60"></a>60 Kelayakan lengkap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33327) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79277) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f61"></a>61 Kelayakan gagal | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33596) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81330) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f62"></a>62 Data belum lengkap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-33860) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81622) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f63"></a>63 Tambah bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34084) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-86225) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| <a id="f64"></a>64 Tambah menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34302) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88296) | [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) |
| <a id="f65"></a>65 Atur menu harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34553) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75488) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| <a id="f66"></a>66 Koreksi stok | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-34805) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90813) | [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) |
| <a id="f67"></a>67 Atur kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35006) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89910) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f68"></a>68 Undang anggota | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35225) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97230) | [Buat dan cabut undangan](#buat-dan-cabut-undangan) |
| <a id="f69"></a>69 Tautan undangan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35452) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97531) | [Buat dan cabut undangan](#buat-dan-cabut-undangan) |
| <a id="f70"></a>70 Penugasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35653) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98208) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f71"></a>71 Lapor kendala | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-35872) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-98501) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| <a id="f72"></a>72 Pengambilan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36101) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96054) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f73"></a>73 Harga jual | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36299) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-89273) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f74"></a>74 Kas dan proyeksi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36604) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99121) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f75"></a>75 Alokasi pembayaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-36875) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100549) | [Tagihan kolektif dan alokasi](#tagihan-kolektif-dan-alokasi) |
| <a id="f76"></a>76 Analisis rinci | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37123) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101980) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| <a id="f77"></a>77 Izin admin | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37409) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-97800) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f78"></a>78 Aksesibilitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-37783) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103798) | [Tampilan dan ukuran tulisan](#tampilan-dan-ukuran-tulisan) |
| <a id="f79"></a>79 Konfirmasi massal | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38016) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76679) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| <a id="f80"></a>80 Kosong | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38277) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104939) | Kondisi daftar lokal |
| <a id="f81"></a>81 Loading | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38492) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78671) | Status tunggu lokal |
| <a id="f82"></a>82 Error | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38725) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105222) | Pesan galat lokal |
| <a id="f83"></a>83 Berhasil | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-38978) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72052) | Pesan sukses lokal |
| <a id="f84"></a>84 Menu lainnya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39205) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62478) | [Menu usaha dan pintasan](#menu-usaha-dan-pintasan) |
| <a id="f85"></a>85 Pilih pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39480) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70659) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f86"></a>86 Pilih ruang usaha | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39745) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59967) | [Pilih ruang dan gabung tim](#pilih-ruang-dan-gabung-tim) |
| <a id="f87"></a>87 Mode Tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-39875) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61531) | [Aktifkan Mode Tim](#aktifkan-mode-tim) |
| <a id="f88"></a>88 Beranda sederhana | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40075) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64072) | [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri) |
| <a id="f89"></a>89 Beranda lengkap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40359) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62190) | [Pemilik tampilan lengkap](#pemilik-tampilan-lengkap) |
| <a id="f90"></a>90 Bank data | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40627) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85704) | [Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) |
| <a id="f91"></a>91 Status pemeriksaan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-40841) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-104350) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f92"></a>92 Konfirmasi pembatalan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41088) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73784) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f93"></a>93 Pilih tipe pesanan — bottom sheet | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41318) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70939) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| <a id="f94"></a>94 Tinjau pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41398) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-78369) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f95"></a>95 Jika dibuat 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41629) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-79853) | [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f96"></a>96 Jika jadwal digeser | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-41871) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80166) | [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f97"></a>97 Ajukan hari Minggu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42090) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80456) | [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f98"></a>98 Periksa jadwal baru | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42317) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-80754) | [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f99"></a>99 Pesanan acara dikonfirmasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42542) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81047) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f100"></a>100 Siap dikonfirmasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42754) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82772) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f101"></a>101 Penawaran sudah berakhir | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-42982) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-82483) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f102"></a>102 Pesanan dikonfirmasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43203) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83071) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f103"></a>103 Produksi pesanan acara | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43415) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83354) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f104"></a>104 Batalkan tanpa pengembalian uang? | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43649) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74076) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f105"></a>105 Pesanan dibatalkan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-43872) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-74367) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f106"></a>106 Uang muka diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44071) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-83957) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f107"></a>107 Siap · Jadwal masih tersedia | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44295) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84249) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f108"></a>108 Pesanan dikonfirmasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44526) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84551) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f109"></a>109 Tinjau pembatalan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44733) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-84826) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f110"></a>110 Pengembalian tercatat | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-44956) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-85415) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f111"></a>111 Tinjau batas laba | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45175) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-81920) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| <a id="f112"></a>112 Tugas saya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45384) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68680) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f113"></a>113 Laporkan kendala | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45613) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69745) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| <a id="f114"></a>114 Masak ayam kecap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-45844) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68950) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f115"></a>115 Laporan terkirim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46063) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-70021) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| <a id="f116"></a>116 Bantu pengemasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46285) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69213) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f117"></a>117 Pesanan hari ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46513) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66268) | [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) |
| <a id="f118"></a>118 Jadwal tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46729) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67057) | [Jadwal produksi dan jadwal pribadi](#jadwal-produksi-dan-jadwal-pribadi) |
| <a id="f119"></a>119 Pengemasan tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-46960) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67819) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f120"></a>120 Laporan dari Sari | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47197) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67328) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| <a id="f121"></a>121 Tugas diperbarui | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47401) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-69482) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f122"></a>122 Catat pesanan harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47623) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66524) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| <a id="f123"></a>123 Atur tugas memasak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-47847) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-67569) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f124"></a>124 Siap diantar | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48050) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-68096) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f125"></a>125 Siap diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48265) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-66795) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f126"></a>126 Pratinjau peran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48483) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60098) | [Jelajahi mode demo](#jelajahi-mode-demo) |
| <a id="f127"></a>127 Siapkan dapur sendiri | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48599) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-62766) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f128"></a>128 Periksa data usaha | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48711) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-61293) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f129"></a>129 Menu dan modal awal | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48826) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63037) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f130"></a>130 Periksa data usaha | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-48926) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63286) | [Onboarding empat langkah](#onboarding-empat-langkah) |
| <a id="f131"></a>131 Ringkasan usaha | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49038) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64374) | [Menu usaha dan pintasan](#menu-usaha-dan-pintasan) |
| <a id="f132"></a>132 Catat makanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49268) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64656) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| <a id="f133"></a>133 Pekerjaan saya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49475) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-64914) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| <a id="f134"></a>134 Belanja hari ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49701) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65191) | [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) |
| <a id="f135"></a>135 Catat uang masuk | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-49921) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65459) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f136"></a>136 Pembayaran tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50124) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-65713) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f137"></a>137 Ambil alih pekerjaan tim? | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50339) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-63805) | [Mode Mandiri dan pengambilalihan](#mode-mandiri-dan-pengambilalihan) |
| <a id="f138"></a>138 Buat kata sandi baru | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50558) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-59768) | [Buat atau ubah kata sandi](#buat-atau-ubah-kata-sandi) |
| <a id="f139"></a>139 Undangan tidak berlaku | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50757) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-60413) | [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) |
| <a id="f140"></a>140 Profil dan keamanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-50948) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-103497) | [Profil usaha dan keamanan](#profil-usaha-dan-keamanan) |
| <a id="f141"></a>141 Riwayat stok ayam | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51178) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-90526) | [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) |
| <a id="f142"></a>142 Semua sudah dibaca | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51394) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102900) | [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) |
| <a id="f143"></a>143 Pembelian tunai tercatat | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51617) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91688) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| <a id="f144"></a>144 Pembelian belum dibayar | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-51839) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-91978) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| <a id="f145"></a>145 Biaya per kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52038) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-88939) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| <a id="f146"></a>146 Hasil memasak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52300) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-92893) | [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| <a id="f147"></a>147 Selisih hasil masak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52533) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-93197) | [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| <a id="f148"></a>148 Periksa sisa kemasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52742) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94054) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f149"></a>149 Satu kotak lagi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-52963) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94343) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f150"></a>150 Semua kotak siap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53182) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-94630) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| <a id="f151"></a>151 Pesanan sudah diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53381) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95474) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f152"></a>152 Catat masalah pengiriman | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53600) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-95761) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| <a id="f153"></a>153 Pembayaran sebagian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-53825) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-100831) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f154"></a>154 Tagihan lunas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54027) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101101) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f155"></a>155 Pembayaran tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54246) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-101388) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| <a id="f156"></a>156 Riwayat kas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54465) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-99420) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| <a id="f157"></a>157 Hasil bulan ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54676) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-102294) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| <a id="f158"></a>158 Periksa isi pesan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-54907) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76378) | [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) |
| <a id="f159"></a>159 Bagikan menu hari ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55137) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-75813) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| <a id="f160"></a>160 Versi resep ayam kecap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55341) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87109) | [Riwayat versi resep](#riwayat-versi-resep) |
| <a id="f161"></a>161 Susun resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55563) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87399) | [Susun versi resep](#susun-versi-resep) |
| <a id="f162"></a>162 Versi baru tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55794) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-87701) | [Riwayat versi resep](#riwayat-versi-resep) |
| <a id="f163"></a>163 Anggota dan undangan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-55993) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96643) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f164"></a>164 Nonaktifkan akses Sari? | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56220) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-96941) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f165"></a>165 Periksa A dan B | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56441) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-76976) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| <a id="f166"></a>166 Periksa A dan C | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56640) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77243) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| <a id="f167"></a>167 Periksa B dan C | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-56859) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77530) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| <a id="f168"></a>168 Dua pesanan dikonfirmasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57078) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-77817) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| <a id="f169"></a>169 Perubahan bisa diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57277) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-72918) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f170"></a>170 PW-012 diperbarui | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-57496) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-73205) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f171"></a>171 Pesanan Budi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105509) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105718) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| <a id="f172"></a>172 Beranda sederhana • Tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-105998) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106292) | [Pemilik sederhana Tim dan Mandiri](#pemilik-sederhana-tim-dan-mandiri) |
| <a id="f173"></a>173 Jadwal saya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106878) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107368) | [Jadwal produksi dan jadwal pribadi](#jadwal-produksi-dan-jadwal-pribadi) |
| <a id="f174"></a>174 Profil pekerja | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107107) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107638) | [Profil pekerja dan cabang admin](#profil-pekerja-dan-cabang-admin) |
| <a id="f175"></a>175 Undangan admin | [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-107880) [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108862) | [Undangan tim dan undangan tidak berlaku](#undangan-tim-dan-undangan-tidak-berlaku) |
| <a id="f176"></a>176 Konfirmasi keluar | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108167) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108380) | [Konfirmasi keluar](#konfirmasi-keluar) |
| <a id="f181"></a>181 Tambah komponen menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109775) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110034) | [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) |
| <a id="f182"></a>182 Izin Dewi • akses lengkap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110366) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-111018) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f183"></a>183 Izin Dewi tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-110740) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-111426) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f184"></a>184 Izin lengkap tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124681) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124959) | [Anggota dan hak akses](#anggota-dan-hak-akses) |
| <a id="f185"></a>185 Harga jual • target 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160941) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-163851) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f186"></a>186 Harga jual • biaya berubah | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161246) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164189) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f187"></a>187 Harga jual • biaya dan target berubah | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161551) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164527) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f188"></a>188 Ubah biaya • contoh baru | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-161856) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-164865) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f189"></a>189 Harga pilihan siap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-162118) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-165199) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f190"></a>190 Mulai cek pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167167) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-168915) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| <a id="f191"></a>191 Mulai hitung bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167474) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169268) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| <a id="f192"></a>192 Mulai simulasi kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-167784) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169605) | [Cek kapasitas dapur](#cek-kapasitas-dapur), [Simulasi alternatif](#simulasi-alternatif) |
| <a id="f193"></a>193 Atur biaya • target laba 30% • Rp18.500 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-170897) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-171945) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 193 Atur biaya • target laba 30% • Rp20.000 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-171159) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-172279) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f194"></a>194 Hitung kebutuhan 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-173281) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-174399) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| <a id="f195"></a>195 Biaya per kotak • 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-173578) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-174718) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| <a id="f196"></a>196 Harga jual • 60 kotak • 25% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-175705) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-177449) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 196 Harga jual • 60 kotak • 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176010) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-177787) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| <a id="f197"></a>197 Biaya 60 kotak • target 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176315) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-178125) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |

### Variasi Admin lengkap

Label desain tidak memberi hak tambahan. Navigasi dan halaman memakai izin usaha aktif. Dua pasangan Pesan lagi memiliki nama sama sehingga seluruh tautan ditampilkan tanpa menyimpulkan urutan.

| Frame | Page 2 | Rujukan atau batas |
| --- | --- | --- |
| Beranda admin | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-111738) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-117687) | [Admin standar dan izin tambahan](#admin-standar-dan-izin-tambahan) |
| Menu harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-112154) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-118184) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| Tambah menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-112395) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-118467) | [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) |
| Atur menu harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-112646) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-118791) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| Bank menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-112898) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-119116) | [Daftar menu](#daftar-menu) |
| Bagikan menu hari ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-113185) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-119444) | [Menu harian dan bagikan](#menu-harian-dan-bagikan) |
| Kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-113389) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-119716) | [Cek kapasitas dapur](#cek-kapasitas-dapur) |
| Stok | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-113645) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-120013) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| Produksi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-113927) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-120336) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| Keuangan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-114231) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-120681) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| Analisis | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-114505) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-120996) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| Menu lainnya | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-114769) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-121301) | [Menu usaha dan pintasan](#menu-usaha-dan-pintasan) |
| Pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-115044) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-121587) | [Daftar dan filter pesanan](#daftar-dan-filter-pesanan) |
| Kalkulator | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-115376) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-121960) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| Bank bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-115673) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-122279) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| Bank resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-115903) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-122564) | [Kumpulan resep](#kumpulan-resep) |
| Belanja | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-116157) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-122859) | [Daftar belanja dan kekurangan bahan](#daftar-belanja-dan-kekurangan-bahan) |
| Pengemasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-116412) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-123155) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| Pengiriman | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-116680) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-123464) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| Pelanggan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-116944) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-123769) | [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) |
| Tim | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-117154) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124034) | Khusus Pemilik di kode |
| Tambah komponen menu | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-117428) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-124349) | [Susun menu dan tambah komponen](#susun-menu-dan-tambah-komponen) |
| Laporan dari Sari | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-125271) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-134573) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| Notifikasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-125475) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-134814) | [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) |
| Kalender pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-125754) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-135116) | [Jadwal produksi dan jadwal pribadi](#jadwal-produksi-dan-jadwal-pribadi) |
| Detail pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-126000) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-135400) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| Pesanan Budi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-126232) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-135687) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| Decision Engine | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-126441) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-135967) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| Pilih pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-126736) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-136303) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| Tempel WhatsApp | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-126977) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-136583) | [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) |
| Pesanan khusus | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-127250) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-136876) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| Konfirmasi massal | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-127492) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-137159) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| Tambah pelanggan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-127753) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-137456) | [Pelanggan dan tambah data](#pelanggan-dan-tambah-data) |
| Tambah bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-127983) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-137760) | [Persediaan dan tambah bahan](#persediaan-dan-tambah-bahan) |
| Detail resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-128201) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-138052) | [Detail resep dan takaran](#detail-resep-dan-takaran) |
| Susun resep | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-128457) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-138349) | [Susun versi resep](#susun-versi-resep) |
| Versi resep ayam kecap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-128688) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-138651) | [Riwayat versi resep](#riwayat-versi-resep) |
| Harga jual | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-128910) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-138941) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| Biaya per kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-129215) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-139592) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| Jika dibuat 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-129477) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-139279) | [Simulasi alternatif](#simulasi-alternatif) |
| Atur kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-129719) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-139926) | Onboarding khusus Pemilik |
| Simulasi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-129938) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-140219) | [Simulasi alternatif](#simulasi-alternatif) |
| Koreksi stok | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-130181) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-140501) | [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) |
| Riwayat stok ayam | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-130382) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-140776) | [Riwayat dan koreksi stok](#riwayat-dan-koreksi-stok) |
| Penerimaan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-130598) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-141063) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| Tugas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-130890) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-141367) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| Batch | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-131103) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-141635) | [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| Periksa sisa kemasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-131388) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-141936) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| Lapor kendala | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-131609) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-142225) | [Kendala dan laporan pekerja](#kendala-dan-laporan-pekerja) |
| Serah terima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-131838) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-142528) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| Pengambilan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-132094) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-142800) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| Kas dan proyeksi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-132292) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-143072) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| Tagihan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-132563) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-143371) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| Pengeluaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-132790) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-143656) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| Riwayat kas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-133016) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-143940) | [Kas masuk dan pengeluaran](#kas-masuk-dan-pengeluaran) |
| Pembayaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-133227) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-144222) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| DP | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-133488) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-144500) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| Analisis rinci | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-133765) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-144798) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| Hasil bulan ini | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-134051) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-145112) | [Analisis dan rincian per tanggal](#analisis-dan-rincian-per-tanggal) |
| Bank data | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-134282) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-145414) | [Dapur dan pintasan operasional](#dapur-dan-pintasan-operasional) |
| Pilih tipe pesanan — bottom sheet | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-134496) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-145650) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| Tinjau pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-145877) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-151747) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| Kelayakan lengkap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-146108) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-152049) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| Jika jadwal digeser | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-146377) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-152343) | [Simulasi alternatif](#simulasi-alternatif) |
| Revisi pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-146596) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-152633) | [Detail pesanan dan revisi draf](#detail-pesanan-dan-revisi-draf) |
| Pembatalan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-146839) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-152911) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| Pesan lagi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-147057) [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-151513) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-153203) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-158871) | Tidak ada layar mandiri |
| Pembelian tunai tercatat | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-147291) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-153475) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| Pembelian belum dibayar | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-147513) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-153765) | [Pembelian dan penerimaan bahan](#pembelian-dan-penerimaan-bahan) |
| Hasil memasak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-147712) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-154032) | [Batch dan hasil memasak](#batch-dan-hasil-memasak) |
| Penugasan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-147945) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-154336) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| Pesanan sudah diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-148164) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-154629) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| Catat masalah pengiriman | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-148383) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-154916) | [Pengiriman dan serah terima](#pengiriman-dan-serah-terima) |
| Alokasi pembayaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-148608) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-155209) | [Tagihan kolektif dan alokasi](#tagihan-kolektif-dan-alokasi) |
| Pembayaran sebagian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-148856) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-155491) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| Uang muka diterima | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-149058) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-155761) | [Tagihan dan pembayaran](#tagihan-dan-pembayaran) |
| Semua sudah dibaca | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-149282) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-156053) | [Daftar notifikasi dan status baca](#daftar-notifikasi-dan-status-baca) |
| Periksa isi pesan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-149505) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-156344) | [Tempel WhatsApp dan tinjau isian](#tempel-whatsapp-dan-tinjau-isian) |
| Periksa A dan B | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-149735) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-156645) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| Periksa A dan C | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-149934) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-156912) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| Periksa B dan C | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-150153) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-157199) | [Konfirmasi tunggal dan massal](#konfirmasi-tunggal-dan-massal) |
| Pesanan harian | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-150372) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-157486) | [Form pesanan harian dan khusus](#form-pesanan-harian-dan-khusus) |
| Penawaran | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-150631) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-157786) | [Penawaran dan pembatalan reservasi](#penawaran-dan-pembatalan-reservasi) |
| Atur tugas memasak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-150892) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-158067) | [Tugas dan penugasan](#tugas-dan-penugasan) |
| Satu kotak lagi | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-151095) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-158317) | [Pengemasan dan checklist penerima](#pengemasan-dan-checklist-penerima) |
| Versi baru tersimpan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-151314) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-158604) | [Riwayat versi resep](#riwayat-versi-resep) |
| Hanya untuk pemilik | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-159143) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-159919) | Tidak ada layar mandiri |
| Halaman lanjutan belum tersedia di demo | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-159531) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-160389) | Tidak ada layar mandiri |
| 185 Harga jual • target 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-162396) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-165509) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 186 Harga jual • biaya berubah | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-162701) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-165847) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 187 Harga jual • biaya dan target berubah | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-163006) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-166185) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 188 Ubah biaya • contoh baru | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-163311) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-166523) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 189 Harga pilihan siap | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-163573) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-166857) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 190 Mulai cek pesanan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-168041) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-169906) | [Cek kelayakan dan pilih pesanan](#cek-kelayakan-dan-pilih-pesanan) |
| 191 Mulai hitung bahan | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-168348) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-170259) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| 192 Mulai simulasi kapasitas | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-168658) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-170596) | [Cek kapasitas dapur](#cek-kapasitas-dapur), [Simulasi alternatif](#simulasi-alternatif) |
| 193 Atur biaya • target laba 30% • Rp18.500 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-171421) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-172613) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 193 Atur biaya • target laba 30% • Rp20.000 | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-171683) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-172947) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 194 Hitung kebutuhan 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-173840) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-175052) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| 195 Biaya per kotak • 60 kotak | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-174137) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-175371) | [Hitung kebutuhan bahan dan biaya per porsi](#hitung-kebutuhan-bahan-dan-biaya-per-porsi) |
| 196 Harga jual • 60 kotak • 25% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176577) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-178459) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 196 Harga jual • 60 kotak • 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-176882) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-178797) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |
| 197 Biaya 60 kotak • target 30% | [M](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-177187) [D](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-179135) | [Target margin dan harga pilihan](#target-margin-dan-harga-pilihan) |

### Referensi pendukung

Logo, navigasi, komponen, usulan dan contoh gambar berikut tidak dihitung sebagai route.

| Nama | Page 2 |
| --- | --- |
| Logo Pawon – P | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18630) |
| Logo Pawon – Horizontal | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-18649) |
| PAWON • Mulai review di sini | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106626) |
| Navigation master / owner | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106749) |
| Navigation master / admin | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106762) |
| Navigation master / worker | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106775) |
| Navigation master / solo | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106785) |
| PAWON / desktop content grid | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106798) |
| PAWON / Tombol | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-106801) |
| PAWON / Navigasi / home | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108076) |
| PAWON / Navigasi / orders | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108083) |
| PAWON / Navigasi / kitchen | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108090) |
| PAWON / Navigasi / more | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108097) |
| PAWON / Navigasi / search | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108104) |
| PAWON / Navigasi / check | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108111) |
| PAWON / Navigasi / arrow | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108118) |
| PAWON / Navigasi / back | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108125) |
| PAWON / Navigasi / clock | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108132) |
| PAWON / Navigasi / wallet | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108139) |
| PAWON / Navigasi / box | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108146) |
| PAWON / Navigasi / alert | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108153) |
| PAWON / Navigasi / user | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108160) |
| PAWON / Pola kawung | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108595) |
| PAWON / Botanical Linework | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108672) |
| PAWON / Anyaman Geometry | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108699) |
| PAWON / Steam Contour | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108731) |
| PAWON / Sulur bunga | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108741) |
| PAWON / Kawung bunga | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108778) |
| PAWON / Rangkaian bunga | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-108815) |
| PAWON / Sidebar row / Beranda | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109225) |
| PAWON / Sidebar row / Pesanan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109235) |
| PAWON / Sidebar row / Menu harian | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109245) |
| PAWON / Sidebar row / Kemampuan dapur | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109255) |
| PAWON / Sidebar row / Produksi | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109265) |
| PAWON / Sidebar row / Persediaan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109275) |
| PAWON / Sidebar row / Keuangan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109285) |
| PAWON / Sidebar row / Analisis usaha | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109295) |
| PAWON / Sidebar row / Pengaturan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109305) |
| PAWON / Sidebar row / Menu lainnya | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109315) |
| PAWON / Sidebar row / Beranda sederhana | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109325) |
| PAWON / Sidebar row / Ringkasan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109335) |
| PAWON / Sidebar row / Pekerjaan saya | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109345) |
| PAWON / Sidebar row / Belanja | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109355) |
| PAWON / Sidebar row / Pembayaran | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109365) |
| PAWON / Sidebar row / Beranda admin | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109375) |
| PAWON / Sidebar row / Jadwal tim | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109385) |
| PAWON / Sidebar row / Laporan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109395) |
| PAWON / Sidebar row / Tugas | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109405) |
| PAWON / Sidebar row / Jadwal | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109415) |
| PAWON / Sidebar row / Profil | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109425) |
| PAWON / Sidebar row / Laporkan kendala | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109435) |
| Usulan / Beranda pemilik | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109445) |
| Usulan / Pesanan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109525) |
| Usulan / Kalkulator | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109615) |
| Usulan / Kalender pesanan | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109680) |
| ayam-kecap | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109769) |
| ikan-kuning | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109770) |
| nasi-kotak | [Buka](https://www.figma.com/design/W11bJK9Uh2AKEDNiGbfd1a/pawon?node-id=297-109771) |

[Kembali ke daftar isi](#daftar-isi).
