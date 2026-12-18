import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { CircleHelp } from 'lucide-react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const nav = (url) => `.workspace-sidebar a[href="${url}"]`;

const STEPS = [
  [null, 'Selamat datang di PAWON', 'Ikuti alur usaha dari pesanan masuk sampai evaluasi.'],

  // Pemilik dan admin
  [nav('/usaha/pesanan'), 'Catat pesanan', 'Catat pesanan masuk beserta pelanggan, jumlah, dan jadwalnya.'],
  [nav('/usaha/dapur'), 'Cek kemampuan dapur', 'Periksa kapasitas, stok, dan jadwal. Sesuaikan lewat simulasi bila perlu.'],
  [nav('/usaha/pesanan'), 'Konfirmasi pesanan', 'Kalau dapur sanggup, konfirmasi pesanan dan catat DP.'],
  [nav('/usaha/dapur'), 'Siapkan bahan', 'Cek stok. Kalau kurang, buat daftar belanja dan catat pembeliannya.'],
  [nav('/usaha/dapur'), 'Produksi dan penyerahan', 'Pantau produksi, pengemasan, lalu pengiriman atau pengambilan.'],
  [nav('/usaha/keuangan'), 'Pantau keuangan', 'Lihat pembayaran, pengeluaran, piutang, dan arus kas.'],
  [nav('/usaha/lainnya'), 'Analisis dan pengaturan', 'Evaluasi usaha, kelola tim, dan atur aplikasi.'],

  // Pekerja
  [nav('/usaha/tugas'), 'Tugas', 'Kerjakan tugas produksi dan pengemasan yang diberikan.'],
  [nav('/usaha/jadwal'), 'Jadwal', 'Lihat kapan tugas harus dikerjakan.'],
  [nav('/usaha/kendala'), 'Lapor kendala', 'Laporkan kalau ada masalah saat produksi.'],

  ['summary[aria-label="Notifikasi"]', 'Notifikasi', 'Hal yang perlu ditindaklanjuti muncul di sini.'],
];

// Menu desktop dan mobile sama-sama ada di DOM, jadi ambil yang terlihat
const visible = (selector) =>
  [...document.querySelectorAll(selector)].find((el) => el.getClientRects().length);

const removeCursor = () => document.querySelector('.tour-cursor')?.remove();

function moveCursor(element) {
  let cursor = document.querySelector('.tour-cursor');
  if (!cursor) {
    cursor = document.createElement('div');
    cursor.className = 'tour-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#c2643f" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.body.appendChild(cursor);
  }
  const hidden = !element || element.id === 'driver-dummy-element';
  cursor.style.opacity = hidden ? 0 : 1;
  if (hidden) return;
  const box = element.getBoundingClientRect();
  cursor.style.transform = `translate(${box.left + box.width * 0.6}px, ${box.top + box.height * 0.5}px)`;
}

function createTour() {
  const steps = STEPS.flatMap(([selector, title, description]) => {
    const element = selector ? visible(selector) : undefined;
    if (selector && !element) return []; // menu yang tidak ada untuk peran ini dilewati
    return [{ element, popover: { title, description } }];
  });
  return driver({
    steps,
    showProgress: true,
    progressText: '{{current}} dari {{total}}',
    nextBtnText: 'Lanjut',
    prevBtnText: 'Kembali',
    doneBtnText: 'Selesai',
    popoverClass: 'pawon-tour',
    onHighlighted: (element) => moveCursor(element),
    onDestroyed: removeCursor,
  });
}

export function ProductTour({ role }) {
  const { pathname } = useLocation();
  const tour = useRef(null);

  function start() {
    tour.current?.destroy();
    tour.current = createTour();
    tour.current.drive();
  }

  useEffect(() => {
    const key = 'pawon-tour-' + role;
    const timer = setTimeout(() => {
      if (pathname !== '/usaha' || localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      start();
    }, 600);
    return () => {
      clearTimeout(timer);
      tour.current?.destroy();
      removeCursor();
    };
  }, [pathname, role]);

  return (
    <button type="button" className="tour-button" aria-label="Lihat panduan" onClick={start}>
      <CircleHelp size={21} aria-hidden="true" />
    </button>
  );
}