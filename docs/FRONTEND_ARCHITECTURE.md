# Arsitektur frontend

React, Vite, JSX, React Router, Tailwind CSS dan CSS khusus. Organisasi kode mengikuti fitur. Letakkan komponen bersama di components, desain global di styles dan aset lokal di assets. Buat direktori baru bersama kode pemakainya.

Rute publik mencakup landing, panduan, masuk, pendaftaran dan undangan. Rute usaha memakai layout dengan navigasi bawah pada ponsel dan sidebar pada desktop. Navigasi dan operasi mengikuti izin membership pada usaha aktif.

Gunakan TanStack Query untuk data server, Zustand untuk state global lokal, dan React Hook Form dengan Zod untuk formulir. Mock dan implementasi API menggunakan antarmuka service yang sama. Hasil simulasi dipisahkan dari transaksi sampai dikonfirmasi.
 
Demo saat ini menggunakan layanan asinkron di services/workspace.js, TanStack Query untuk sinkronisasi tampilan, dan penyimpanan lokal untuk entitas contoh. Zustand menyimpan profil demo selama aplikasi berjalan. Pemilihan profil demo terpisah dari formulir autentikasi.

Akun terverifikasi menggunakan services/businessApi.js dan TanStack Query per ID usaha. SDK Auth menyimpan sesi di sessionStorage tab dan memulihkan akses dengan permintaan ke API saat halaman dimuat ulang. Profil aktif diperoleh dari server. Pergantian akun dan proses keluar membersihkan cache. Penyimpanan lokal demo tetap terpisah.

Operasi mengirim nama perintah, payload, revisi terakhir dan UUID permintaan. Server membaca ulang data, memvalidasi izin dan memeriksa revisi sebelum menyimpan. Jika terjadi konflik, frontend meminta data terbaru. Fitur Storage dan Realtime bersifat opsional sampai skema cloud dipasang.
