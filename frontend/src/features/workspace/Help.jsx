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

export function Help() {
  return <><h1>Panduan PAWON</h1><p className="feature-subtitle">Pilih hal yang ingin kamu pelajari.</p>
    <div className="guide-layout">
      <section className="workspace-card guide-card">
        <FeaturePhoto mobile={guidePhoto} desktop={guidePhotoWide} />
        <h2>Kenali PAWON</h2>
        <Link className="action action--primary" to="/panduan/1">Lihat panduan awal</Link>
      </section>
      <div className="guide-topics">
        {[
          [orderIcon, 'Mencatat pesanan', 'Pilih pesanan harian atau khusus.', 'Buka Pesanan, pilih Pesanan baru, lalu isi pelanggan, menu, jumlah porsi dan tanggal. Periksa draf sebelum mencatat penawaran.'],
          [kitchenIcon, 'Memahami hasil pemeriksaan', 'Kenali tiga kemungkinan keputusan dapur.', 'Periksa alasan pada hasil kelayakan. Lengkapi data yang kurang atau coba jadwal dan porsi lain sebelum menawarkan pesanan.'],
          [stockIcon, 'Membaca stok bebas', 'Bedakan stok fisik dan stok yang bisa digunakan.', 'Di Persediaan bahan, buka riwayat bahan untuk melihat jumlah fisik, alokasi bagi pesanan terkonfirmasi dan sisa yang tersedia.'],
          [alertIcon, 'Data belum muncul', 'Lihat langkah penanganan kendala.', 'Pastikan kamu berada di ruang usaha dan tanggal yang sesuai. Periksa peran melalui menu Profil.'],
        ].map(([icon, title, hint, body]) => <details key={title}>
          <summary><img src={icon} alt="" /><span><b>{title}</b>{hint}</span></summary>
          <p>{body}</p>
        </details>)}
      </div>
    </div></>;
}

export function Accessibility() {
  const profile = useSession((state) => state.profile);
  const { data, isError } = useWorkspace();
  const update = useWorkspaceUpdate();
  if (!data) return <p role="status">{isError ? 'Pengaturan gagal dimuat.' : 'Memuat pengaturan…'}</p>;
  const size = data.textSize?.[profile.role] ?? 'normal';
  return <><h1>Tampilan yang nyaman</h1><p className="feature-subtitle">Pilih ukuran tulisan dan lihat contohnya sebelum kembali ke pengaturan.</p>
    <fieldset className="workspace-card"><legend>Ukuran tulisan</legend>
      {[['small', 'Kecil'], ['normal', 'Normal'], ['large', 'Besar']].map(([value, label]) => <label key={value}><input type="radio" name="ukuran" checked={size === value} disabled={update.isPending}
        onChange={() => update.command('textSize', { size:value }, (current) => ({ ...current, textSize: { ...current.textSize, [profile.role]: value } }))} /> {label} </label>)}
    </fieldset>
    <section className="workspace-card"><h2>Contoh tampilan</h2><p>Pesanan hari ini</p></section>
    {profile.permissions.includes('settings') && <Link className="workspace-card" to="/usaha/pengaturan">Pilih tampilan beranda</Link>}
    <Link className="workspace-card" to="/panduan/1">Lihat panduan awal</Link>
    {update.isError && <p role="alert">Ukuran tulisan belum tersimpan.</p>}</>;
}
