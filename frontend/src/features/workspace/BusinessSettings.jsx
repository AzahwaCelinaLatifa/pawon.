import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import {
  Bell, BookOpenText, ChefHat, CircleAlert, Minus, Plus,
  ShoppingBasket, Store, Truck, Type, UserRoundSearch,
} from 'lucide-react';
import { QuickLink, ShortcutGroup } from './Shortcuts.jsx';
import './business.css';

// Konten mulai dari kiri dan memakai lebar penuh, seperti halaman lain
const alignLeft = `
h1:has(+ .quick-menu) { justify-self: start; margin-inline: 0 !important; text-align: left; }
div.quick-menu, div.manage { grid-column: 1 / -1; justify-self: stretch; width: 100%; max-width: none !important; margin-inline: 0 !important; }
div.manage > * { margin-inline: 0 !important; }
div.manage h1, div.manage h2 { text-align: left; }
`;

export function BusinessMenu() {
  const profile = useSession(state => state.profile);
  const {data} = useWorkspace();
  const context = {profile, setup:data?.setup};
  const canOrder = profile.permissions.includes('orders');
  const kitchen = profile.permissions.includes('kitchen');
  const operations = ['menu','stok','kapasitas','anggota'];
  if (canOrder) operations.unshift('menu-harian');
  if (canOrder && profile.role === 'admin') operations.push('tugas');

  return <>
    <style>{alignLeft}</style>
    <h1>Menu usaha</h1>
    <div className="quick-menu">
      {canOrder && <Link className="action action--primary quick-create" to="/usaha/pesanan?baru=1">
        <Plus size={21} aria-hidden="true" /> Catat pesanan
      </Link>}
      <div className="quick-columns">
        <ShortcutGroup {...context} title="Operasional" paths={operations} />
        <div className="quick-stack">
          <ShortcutGroup {...context} title="Laporan" paths={['keuangan','analisis']} />
          <ShortcutGroup {...context} title="Akun dan bantuan" paths={['pengaturan','profil','bantuan']} />
        </div>
      </div>
      <details className="quick-extra" open={profile.role !== 'owner'}>
        <summary>Pintasan lain<Plus aria-hidden="true" size={20}/><Minus aria-hidden="true" size={20}/></summary>
        <div className="quick-links">
          {kitchen && <QuickLink to="/usaha/dapur" icon={ChefHat} tone="sage">Dapur</QuickLink>}
          {kitchen && <QuickLink to="/usaha/belanja" icon={ShoppingBasket} tone="wheat">Daftar belanja</QuickLink>}
          {canOrder && <QuickLink to="/usaha/pelanggan" icon={UserRoundSearch} tone="sage">Pelanggan</QuickLink>}
          {kitchen && <QuickLink to="/usaha/pengiriman" icon={Truck} tone="clay">Pengemasan dan pengiriman</QuickLink>}
          <QuickLink to="/usaha/notifikasi" icon={Bell}>Notifikasi</QuickLink>
          <QuickLink to="/usaha/kendala" icon={CircleAlert} tone="clay">Laporan kendala</QuickLink>
          <QuickLink to="/usaha/bantuan" icon={BookOpenText}>Panduan PAWON</QuickLink>
          <QuickLink to="/usaha/aksesibilitas" icon={Type}>Tampilan yang nyaman</QuickLink>
          {profile.businessId && <QuickLink to="/akun" icon={Store}>Ganti ruang usaha</QuickLink>}
        </div>
      </details>
    </div>
  </>;
}

export function OwnerProfile() {
  const { data } = useWorkspace();
  const profile = useSession(state => state.profile);
  const update = useWorkspaceUpdate();
  const navigate = useNavigate();
  if (!data) return <p role="status">Memuat profil…</p>;
  function save(event) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    update.command('profile',input,workspace => ({...workspace,setup:{...workspace.setup,...input}}),{
      onSuccess:() => navigate('/usaha/pengaturan'),
    });
  }
  return <div className="manage owner-profile">
    <style>{alignLeft}</style>
    <h1>Profil dan keamanan</h1>
    <form onSubmit={save} className="more-columns">
      <section>
        <label className="wizard-field">Nama usaha<input name="name" required maxLength={120} defaultValue={data.setup.name} /></label>
        <label className="wizard-field">Nama pemilik<input name="owner" required maxLength={100} defaultValue={data.setup.owner || profile.name} /></label>
        <div className="wizard-field">Jam kerja<div className="wizard-time">
          <input aria-label="Jam mulai" name="opens" type="time" required defaultValue={data.setup.opens} />
          <span aria-hidden="true">–</span>
          <input aria-label="Jam selesai" name="closes" type="time" required defaultValue={data.setup.closes} />
        </div></div>
      </section>
      <div className="profile-side">
        <section>
          {profile.businessId ? <Link to="/akun/sandi">Ubah kata sandi&ensp; ›</Link>
            : <Link to="/demo">Ganti peran demo&ensp; ›</Link>}
          <button className="manage-button" disabled={update.isPending}>Simpan profil</button>
          {update.error && <p role="alert">{update.error.message}</p>}
        </section>
        <details>
          <summary>Pengaturan lanjutan</summary>
          <Link to="/usaha/onboarding">Kapasitas, alat, menu, dan modal awal</Link>
        </details>
      </div>
    </form>
  </div>;
}

export function Mode({solo}) {
  const { data } = useWorkspace();
  const profile = useSession(state => state.profile);
  const update = useWorkspaceUpdate();
  const navigate = useNavigate();
  const [review,setReview] = useState(false);
  if (!data) return <p role="status">Memuat anggota…</p>;
  const active = data.tasks.filter(t => !['Selesai','Dibatalkan'].includes(t.status) && t.assignee !== profile.name);
  const team = data.team.filter(member => member.role !== 'owner');
  function apply() {
    const mode = solo ? 'solo' : 'team';
    update.command('mode',{mode,reviewed:review},workspace => ({
      ...workspace,setup:{...workspace.setup,mode,workers:solo ? 1 : workspace.setup.workers},
      tasks:workspace.tasks.map(t => solo && active.some(item => item.id === t.id) ? {...t,assignee:profile.name} : t),
    }), {onSuccess:() => navigate('/usaha')});
  }
  return <div className="manage mode-page">
    <style>{alignLeft}</style>
    {solo ? <>
      <h1>Beralih ke Mode Mandiri</h1>
      <section><h2>{active.length ? 'Masih ada tugas aktif' : 'Tidak ada tugas aktif anggota'}</h2>
        <p>{active.length > 0 && 'Pindahkan tugas ' + team.map(m => m.name).join(' dan ') + ' ke daftar pribadi. '}Periksa kembali jadwal dan akses anggota.</p>
        {review && <>{active.map(t => <p key={t.id}>{t.name} · {t.assignee} → {profile.name}</p>)}
          {profile.businessId && <p>Mode Mandiri menonaktifkan akses {team.length} anggota, membatalkan seluruh undangan, dan memindahkan pekerjaan aktif kepada Anda.</p>}</>}
      </section>
      <button className="manage-button" disabled={update.isPending} onClick={() => review ? apply() : setReview(true)}>{review ? 'Konfirmasi dan beralih ke Mode Mandiri' : 'Periksa tugas yang akan dipindahkan'}</button>
      <Link className="mode-link" to="/usaha/pengaturan">Tetap gunakan tim</Link>
    </> : <>
      <h1>Mode Tim</h1>
      <h2>Pengelolaan bersama</h2>
      <Link className="mode-link" to="/usaha/anggota">Undang anggota</Link>
      <Link className="mode-link" to="/usaha/anggota">Atur izin admin</Link>
      <button className="manage-button" disabled={update.isPending} onClick={apply}>Mulai mode Tim</button>
    </>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </div>;
}