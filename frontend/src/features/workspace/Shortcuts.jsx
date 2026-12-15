import { Link } from 'react-router';
import {
  BookOpen, Calculator, CalendarClock, CalendarDays, ChartNoAxesCombined,
  CircleHelp, ClipboardCheck, ClipboardList, Gauge, Package, Settings, ShoppingBasket,
  Truck, UserRound, UsersRound, Wallet,
} from 'lucide-react';
import './shortcuts.css';

const shortcuts = {
  'menu-harian': ['Menu harian', CalendarDays, 'sage', 'kitchen'],
  kapasitas: ['Cek kapasitas', Gauge, 'sage', 'tools'],
  kalkulator: ['Hitung bahan', Calculator, 'wheat', 'tools'],
  kelayakan: ['Cek pesanan dan simulasi', ClipboardCheck, 'sage', 'tools'],
  menu: ['Menu dan resep', BookOpen, 'sage', 'kitchen'],
  stok: ['Stok bahan', Package, 'wheat', 'kitchen'],
  belanja: ['Daftar belanja', ShoppingBasket, 'wheat', 'kitchen'],
  anggota: ['Tim dan akses', UsersRound, 'sage', 'team'],
  tugas: ['Tugas produksi', ClipboardList, 'clay', 'kitchen'],
  jadwal: ['Jadwal produksi', CalendarClock, 'clay', 'kitchen'],
  pengiriman: ['Pengemasan dan pengiriman', Truck, 'clay', 'kitchen'],
  keuangan: ['Keuangan', Wallet, 'wheat', 'finance'],
  analisis: ['Laporan usaha', ChartNoAxesCombined, 'wheat', 'finance'],
  pengaturan: ['Pengaturan', Settings, 'paper', 'settings'],
  profil: ['Profil', UserRound, 'paper'],
  bantuan: ['Bantuan', CircleHelp, 'paper'],
};

export function QuickLink({to, icon: Icon, tone='paper', children}) {
  return <Link className="quick-link" data-tone={tone} to={to}>
    <Icon aria-hidden="true" size={21} strokeWidth={1.85} />
    <span>{children}</span>
  </Link>;
}

export function ShortcutGroup({title, paths, profile, setup, primary=false}) {
  const visible = paths.filter(path => {
    const permission = shortcuts[path][3];
    if (permission && !profile.permissions.includes(permission)) return false;
    if (path === 'anggota') return setup?.mode !== 'solo';
    if (path === 'menu-harian') return setup?.catalog !== 'fixed';
    return true;
  });
  if (!visible.length) return null;
  return <section className={primary ? 'quick-primary' : 'quick-group'} aria-label={title}>
    {!primary && <h2>{title}</h2>}
    <div className="quick-links">
      {visible.map(path => {
        const [label, icon, tone] = shortcuts[path];
        return <QuickLink key={path} to={'/usaha/'+path} icon={icon} tone={tone}>{label}</QuickLink>;
      })}
    </div>
  </section>;
}
