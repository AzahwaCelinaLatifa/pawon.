import { FeaturePhoto } from './FeaturePhoto.jsx';
import guidePhoto from '../../assets/page2/panduan-mobile.webp';
import guidePhotoWide from '../../assets/page2/panduan-desktop.webp';
import orderIcon from '../../assets/home-d-IconOrders.svg';
import kitchenIcon from '../../assets/home-d-IconKitchen.svg';
import stockIcon from '../../assets/home-d-IconBox.svg';
import alertIcon from '../../assets/home-d-IconAlert.svg';
import { Link } from 'react-router';
import { useSession } from '../../stores/session.js';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import './business.css';

export function Help() {
  return <div className="comfort-page">
    <h1>Panduan PAWON</h1>
    <div className="guide-layout">
      <section className="workspace-card guide-card">
        <FeaturePhoto mobile={guidePhoto} desktop={guidePhotoWide} />
        <h2>Kenali PAWON</h2>
        <Link className="action action--primary" to="/panduan/1">Lihat panduan awal</Link>
      </section>
      <div className="guide-topics">
        {[
          [orderIcon, 'Mencatat pesanan', 'Buka Pesanan, lalu pilih Pesanan baru. Isi pelanggan, produk, jumlah, dan tanggal. Periksa draf sebelum menawarkan.'],
          [kitchenIcon, 'Cek kemampuan dapur', 'Lengkapi resep, alat, waktu, biaya, dan kas. Jika belum cukup, coba jumlah atau jadwal lain. Minta persetujuan pelanggan sebelum konfirmasi.'],
          [stockIcon, 'Melihat bahan yang tersedia', 'Buka riwayat bahan. Jumlah tersedia adalah stok yang belum disiapkan untuk pesanan.'],
          [alertIcon, 'Data belum muncul', 'Cek usaha dan tanggal yang dipilih. Lihat peranmu di Profil.'],
        ].map(([icon, title, body]) => <details key={title}>
          <summary><img src={icon} alt="" /><span><b>{title}</b></span></summary>
          <p>{body}</p>
        </details>)}
      </div>
    </div>
  </div>;
}

export function Accessibility() {
  const profile = useSession((state) => state.profile);
  const { data, isError } = useWorkspace();
  const update = useWorkspaceUpdate();
  if (!data) return <p role="status">{isError ? 'Pengaturan belum dimuat. Muat ulang halaman untuk mencoba lagi.' : 'Memuat pengaturan…'}</p>;
  const size = data.textSize?.[profile.role] ?? 'normal';
  return <div className="comfort-page">
    <h1>Tampilan yang nyaman</h1>

    <section className="workspace-card">
      <h2 id="judul-ukuran">Ukuran tulisan</h2>
      <div className="size-options" role="radiogroup" aria-labelledby="judul-ukuran">
        {[['small', 'Kecil'], ['normal', 'Normal'], ['large', 'Besar']].map(([value, label]) => <label key={value}>
          <input type="radio" name="ukuran" checked={size === value} disabled={update.isPending}
            onChange={() => update.command('textSize', { size:value }, (current) => ({ ...current, textSize: { ...current.textSize, [profile.role]: value } }))} />
          {label}
        </label>)}
      </div>
    </section>

    <section className="workspace-card">
      <h2>Contoh tampilan</h2>
      <p>Pesanan hari ini</p>
    </section>

    {profile.permissions.includes('settings') && <Link className="workspace-card comfort-link" to="/usaha/pengaturan">Pilih tampilan beranda</Link>}
    <Link className="workspace-card comfort-link" to="/panduan/1">Lihat panduan awal</Link>
    {update.isError && <p role="alert">Ukuran tulisan belum tersimpan.</p>}
  </div>;
}