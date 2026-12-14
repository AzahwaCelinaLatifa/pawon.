import { Navigate, Link, useParams } from 'react-router';
import { ActionLink, BrandLink } from '../../components/ui/PublicControls.jsx';
import hero from '../../assets/page2/landing-mobile.webp';
import heroWide from '../../assets/page2/landing-desktop.webp';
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
import petalA from '../../assets/imgGroup.svg';
import petalB from '../../assets/imgGroup1.svg';
import petalC from '../../assets/imgGroup2.svg';
import petalD from '../../assets/imgGroup3.svg';
import petalF from '../../assets/imgGroup5.svg';

const guide = [
  { image: orders, wide: ordersWide, label: '01 / Pesanan',
    rows: [[receipt, 'Catat pesanan', 'Menu dan jumlah porsi'], [customer, 'Pilih pelanggan', 'Simpan tujuan pengiriman']],
    title: 'Kelola pesanan tanpa repot.', summary: 'Simpan menu, jumlah porsi, dan waktu pengiriman untuk setiap pelanggan.' },
  { image: capacity, wide: capacityWide, label: '02 / Kapasitas dapur',
    rows: [[stock, 'Bahan & alat', 'Periksa kebutuhan produksi'], [clock, 'Waktu & tenaga', 'Kenali kapasitas yang tersedia']],
    title: 'Kenali kemampuan dapurmu.', summary: 'Periksa bahan, waktu, dan tenaga yang tersedia sebelum menerima pesanan.' },
  { image: workflow, wide: workflowWide, label: '03 / Operasional',
    rows: [[kitchen, 'Produksi & pengemasan', 'Pantau proses tiap pesanan'], [wallet, 'Pengiriman & pembayaran', 'Catat sampai pesanan selesai']],
    title: 'Dapur tertata, usaha berdaya.', summary: 'Pantau proses memasak, pengemasan, pengiriman, dan pembayaran setiap pesanan.' },
];

function Heritage() {
  return (
    <div aria-hidden="true" className="heritage">
      {[petalA, petalB, petalC, petalD, petalD, petalF].map((asset, position) => <img key={position} src={asset} alt="" />)}
    </div>
  );
}

export function Welcome() {
  return (
    <main className="welcome welcome--landing">
      <Heritage />
      <header className="welcome-header"><BrandLink /><ActionLink variant="outline" to="/masuk">Masuk</ActionLink></header>
      <picture className="welcome-photo">
        <source media="(min-width: 960px)" srcSet={heroWide} />
        <img className="welcome-image" src={hero} alt="Persiapan masakan oleh tim katering" />
      </picture>
      <div className="welcome-copy">
        <span className="landing-eyebrow eyebrow">Pengelolaan katering</span>
        <h1>Dapur tertata, usaha berdaya.</h1>
        <p>Catat pesanan, cek kapasitas dapur, dan pantau pembayaran katering dalam satu tempat.</p>
        <div className="welcome-actions">
          <ActionLink variant="guide" to="/panduan/1">Lihat panduan</ActionLink>
          <ActionLink to="/daftar">Daftarkan usaha</ActionLink>
        </div>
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
      <header className="welcome-header"><BrandLink /><ActionLink variant="plain" to="/">Lewati panduan</ActionLink></header>
      <picture className="welcome-photo">
        <source media="(min-width: 960px)" srcSet={current.wide} />
        <img className="welcome-image" src={current.image} alt="" />
      </picture>
      <div className="welcome-copy">
        <span className="landing-eyebrow eyebrow">{current.label}</span>
        <h1>{current.title}</h1>
        <p>{current.summary}</p>
        <ul className="guide-benefits">{current.rows.map(([icon, label, detail]) => (
          <li key={label}><img src={icon} alt="" /><span><strong>{label}</strong>{detail}</span></li>
        ))}</ul>
        <nav className="guide-navigation" aria-label="Langkah panduan">
          <ActionLink to={index === 0 ? '/' : '/panduan/' + index} variant="back" aria-label="Kembali"><img alt="" src={backArrow} /></ActionLink>
          <div className="guide-progress">
            <div className="guide-steps">
              {guide.map(({ title }, position) => (
                <Link key={title} to={'/panduan/' + (position + 1)} aria-label={'Langkah ' + (position + 1)} aria-current={index === position ? 'step' : undefined} />
              ))}
            </div>
            <span>{step} dari {guide.length}</span>
          </div>
          <ActionLink to={last ? '/' : '/panduan/' + (index + 2)} variant="next">{last ? 'Mulai' : 'Lanjut'}<img alt="" src={nextArrow} /></ActionLink>
        </nav>
      </div>
    </main>
  );
}

