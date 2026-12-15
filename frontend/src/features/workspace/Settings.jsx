import { Link, Navigate } from 'react-router';
import { useSession } from '../../stores/session.js';
import { useWorkspace } from './useWorkspace.js';
import { BookOpenText, Boxes, KeyRound, LogOut, Settings2, ShieldCheck, Store, Type, UserRound, UsersRound } from 'lucide-react';
import './settings.css';

function SettingsGroup({title, icon: Icon, tone, children}) {
  return <section className="settings-card">
    <h2><span data-tone={tone}><Icon size={21} strokeWidth={1.85} aria-hidden="true"/></span>{title}</h2>
    <div className="settings-links">{children}</div>
  </section>;
}

function Setting({to, icon: Icon, children, danger=false}) {
  return <Link to={to} className={danger ? 'settings-logout' : undefined} viewTransition={danger}>
    <Icon size={19} strokeWidth={1.85} aria-hidden="true"/>{children}
  </Link>;
}

export function Settings() {
  const profile = useSession(state => state.profile);
  const { data, isError } = useWorkspace();
  if (!profile?.permissions.includes('settings')) return <Navigate to="/usaha" replace />;
  if (isError) return <p role="alert">Pengaturan tidak dapat dimuat.</p>;
  if (!data) return <p role="status">Memuat pengaturan…</p>;
  return <div className="settings-page">
    <h1>Pengaturan</h1>
    <div className="settings-columns">
      <SettingsGroup title="Usaha" icon={Store} tone="sage">
        <Setting to="/usaha/profil" icon={UserRound}>Profil usaha dan akun</Setting>
        <Setting to="/usaha/onboarding" icon={Boxes}>Produk, kapasitas dan modal</Setting>
      </SettingsGroup>
      <SettingsGroup title="Tim dan akses" icon={UsersRound} tone="wheat">
        {data.setup.mode === 'team' && profile.permissions.includes('team') &&
          <Setting to="/usaha/anggota" icon={ShieldCheck}>Anggota dan izin</Setting>}
        <Setting to="/usaha/mandiri" icon={UserRound}>Kelola sendiri</Setting>
        <Setting to="/usaha/tim" icon={UsersRound}>Kelola bersama tim</Setting>
      </SettingsGroup>
      <SettingsGroup title="Preferensi" icon={Settings2} tone="sage">
        <Setting to="/usaha/aksesibilitas" icon={Type}>Tampilan dan ukuran tulisan</Setting>
        <Setting to="/usaha/bantuan" icon={BookOpenText}>Bantuan</Setting>
      </SettingsGroup>
      <SettingsGroup title={profile.businessId ? 'Akun dan keamanan' : 'Akun'} icon={ShieldCheck} tone="clay">
        {profile.businessId && <>
          <Setting to="/akun" icon={Store}>Ganti ruang usaha</Setting>
          <Setting to="/akun/sandi" icon={KeyRound}>Atur kata sandi baru</Setting>
        </>}
        <Setting to="/keluar" icon={LogOut} danger>Keluar dari akun</Setting>
      </SettingsGroup>
    </div>
  </div>;
}
