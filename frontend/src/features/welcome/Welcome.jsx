import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useEffect } from 'react';
import { ActionLink, BrandLink } from '../../components/ui/PublicControls.jsx';
import '../auth/splash.css';
import brandWord from '../../assets/imgTulisanPawon.svg';
import orders from '../../assets/page2/panduan-pesanan-mobile.webp';
import ordersWide from '../../assets/page2/panduan-pesanan-desktop.webp';
import capacity from '../../assets/page2/panduan-kapasitas-mobile.webp';
import capacityWide from '../../assets/page2/panduan-kapasitas-desktop.webp';
import workflow from '../../assets/page2/panduan-alur-mobile.webp';
import workflowWide from '../../assets/page2/panduan-alur-desktop.webp';
import receipt from '../../assets/home-d-IconOrders.svg';
import customer from '../../assets/header-profile.svg';
import stock from '../../assets/home-d-IconBox.svg';
import clock from '../../assets/home-d-IconClock.svg';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import wallet from '../../assets/solo-IconWallet.svg';
import './welcome.css';
import backArrow from '../../assets/arrow-back.svg';
import nextArrow from '../../assets/arrow-light.svg';

const guide = [
  { image: orders, wide: ordersWide,
    rows: [[receipt, 'Catat pesanan', 'Menu dan jumlah porsi'], [customer, 'Pilih pelanggan', 'Simpan tujuan pengiriman']],
    title: 'Kelola pesanan tanpa repot.', summary: 'Simpan menu, jumlah porsi, dan waktu pengiriman untuk setiap pelanggan.' },
  { image: capacity, wide: capacityWide,
    rows: [[stock, 'Bahan & alat', 'Periksa kebutuhan produksi'], [clock, 'Waktu & tenaga', 'Kenali kapasitas yang tersedia']],
    title: 'Kenali kemampuan dapurmu.', summary: 'Periksa bahan, waktu, dan tenaga yang tersedia sebelum menerima pesanan.' },
  { image: workflow, wide: workflowWide,
    rows: [[kitchen, 'Produksi & pengemasan', 'Pantau proses tiap pesanan'], [wallet, 'Pengiriman & pembayaran', 'Catat sampai pesanan selesai']],
    title: 'Dapur tertata, usaha berdaya.', summary: 'Pantau proses memasak, pengemasan, pengiriman, dan pembayaran setiap pesanan.' },
];

export function Welcome() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => navigate('/panduan/1', { replace: true }), 1600);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <main className="splash" role="status" aria-label="Memuat PAWON">
      <div className="splash-center">
        <div className="splash-brand">
          <img className="splash-mark" src="/favicon.svg" alt="" />
          <img className="splash-word" src={brandWord} alt="" />
        </div>
        <p className="splash-tagline">Dapur tertata, usaha berdaya.</p>
        <div className="splash-loader" aria-hidden="true"><span /></div>
      </div>
    </main>
  );
}

export function Guide() {
  const { step } = useParams();
  const index = Number(step) - 1;
  const current = guide[index];
  if (!current || String(index + 1) !== step) return <Navigate to="/panduan/1" replace />;
  const last = index === guide.length - 1;

  return (
    <main className={'welcome welcome--guide guide-' + step}>
      <header className="welcome-header"><BrandLink to="/daftar" /><ActionLink variant="plain" to="/daftar">Lewati panduan</ActionLink></header>
      <picture className="welcome-photo">
        <source media="(min-width: 960px)" srcSet={current.wide} />
        <img className="welcome-image" src={current.image} alt="" />
      </picture>
      <div className="welcome-copy">
        <h1>{current.title}</h1>
        <p>{current.summary}</p>
        <ul className="guide-benefits">{current.rows.map(([icon, label, detail]) => (
          <li key={label}><img src={icon} alt="" /><span><strong>{label}</strong>{detail}</span></li>
        ))}</ul>
        <nav className="guide-navigation" aria-label="Langkah panduan">
          <ActionLink to={index === 0 ? '/masuk' : '/panduan/' + index} variant="back" aria-label="Kembali"><img alt="" src={backArrow} /></ActionLink>
          <div className="guide-progress">
            <div className="guide-steps">
              {guide.map(({ title }, position) => (
                <Link key={title} to={'/panduan/' + (position + 1)} aria-label={'Langkah ' + (position + 1)} aria-current={index === position ? 'step' : undefined} />
              ))}
            </div>
            <span>{step} dari {guide.length}</span>
          </div>
          <ActionLink to={last ? '/daftar' : '/panduan/' + (index + 2)} variant="next">{last ? 'Daftar' : 'Lanjut'}<img alt="" src={nextArrow} /></ActionLink>
        </nav>
      </div>
    </main>
  );
}

