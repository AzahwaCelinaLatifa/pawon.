import { Link, Navigate } from 'react-router';
import { useSession } from '../../stores/session.js';
import { useWorkspace } from './useWorkspace.js';
import { BackupSettings } from './BackupSettings.jsx';
import user from '../../assets/header-profile.svg';
import orders from '../../assets/home-d-IconOrders.svg';
import more from '../../assets/settings-m-IconMore.svg';
import './settings.css';

const access = [
  ['Profil usaha dan akun','Nama usaha, jam kerja, dan keamanan.','profil',user],
  ['Anggota dan izin','Atur akses tim dapur.','anggota',orders],
  ['Tampilan dan ukuran tulisan','Atur ukuran tulisan.','aksesibilitas',more],
];
const modes = [
  ['Kelola sendiri','Atur pekerjaan pribadi.','mandiri'],
  ['Kelola bersama tim','Bagi tugas antaranggota.','tim'],
];
function SettingsGroup({title,items}) {
  return <section className="settings-card">
    <h2>{title}</h2>
    {items.map(([label,hint,path,icon]) => <Link to={'/usaha/' + path} key={path}>
      {icon && <img width="22" alt="" src={icon} />}
      <span><strong>{label}</strong><small>{hint}</small></span><b aria-hidden="true">›</b>
    </Link>)}
  </section>;
}
export function Settings() {
  const profile = useSession(state => state.profile);
  const { data, isError } = useWorkspace();
  if (!profile?.permissions.includes('settings')) return <Navigate to="/usaha" replace />;
  if (isError) return <p role="alert">Pengaturan tidak dapat dimuat.</p>;
  if (!data) return <p role="status">Memuat pengaturan…</p>;
  return <div className="settings-page">
    <h1>Pengaturan</h1><p>{data.setup.name}</p>
    <div className="settings-columns">
      <SettingsGroup title="Usaha dan akses" items={access} />
      <div className="settings-modes">
        <SettingsGroup title="Cara mengelola dapur" items={modes} />
        <Link to="/usaha/bantuan">Bantuan <b aria-hidden="true">›</b></Link>
        <Link className="settings-logout" to="/keluar">Keluar dari akun</Link>
      </div>
    </div>
    <details className="settings-extra"><summary>{profile.businessId ? 'Akun dan keamanan' : 'Data demo'}</summary>
      {profile.businessId ? <><Link to="/akun">Ganti ruang usaha</Link><Link to="/akun/sandi">Atur kata sandi baru</Link></> : <BackupSettings workspace={data} />}
    </details>
  </div>;
}
