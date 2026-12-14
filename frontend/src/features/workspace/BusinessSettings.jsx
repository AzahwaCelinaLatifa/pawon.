import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import './business.css';

const routes = [
  ['Menu dan pelanggan','menu-harian','orders'],
  ['Bahan, resep, dan menu','menu','kitchen'],
  ['Stok dan belanja','stok','kitchen'],
  ['Cek kapasitas','kapasitas','tools'],
  ['Tim dan akses','anggota','team'],
  ['Tim dan tugas','tugas','orders'],
  ['Keuangan','keuangan','finance'],
  ['Laporan usaha','analisis','finance'],
  ['Pengaturan','pengaturan','settings'],
];

export function BusinessMenu() {
  const profile = useSession(state => state.profile);
  const {data} = useWorkspace();
  const links = entries => entries.filter(([, path,permission]) =>
    profile.permissions.includes(permission) && (path !== 'tugas' || profile.role === 'admin')
  ).map(([label,path]) =>
    <Link key={path} to={'/usaha/'+path}>{label + '   ›'}</Link>);
  return <div className="manage more-menu"><h1>Menu usaha</h1>
    <p>{data?.setup.name + ' · ' + profile.label}</p>
    <div className="more-columns">
      <section>{links(routes.slice(0,7))}</section>
      <section>{links(routes.slice(7))}
        {profile.permissions.includes('orders') && <Link className="manage-button" to="/usaha/pesanan?baru=1">Catat pesanan</Link>}
      </section>
    </div>
    <details open={profile.role !== 'owner'}><summary>Pintasan lain</summary>
      {profile.permissions.includes('kitchen') && <><Link to="/usaha/dapur">Dapur</Link><Link to="/usaha/belanja">Daftar belanja</Link></>}
      {profile.permissions.includes('orders') && <Link to="/usaha/pelanggan">Pelanggan</Link>}
      {profile.permissions.includes('kitchen') && <Link to="/usaha/pengiriman">Pengemasan dan pengiriman</Link>}
      <Link to="/usaha/notifikasi">Notifikasi</Link><Link to="/usaha/kendala">Laporan kendala</Link>
      <Link to="/usaha/bantuan">Panduan PAWON</Link><Link to="/usaha/aksesibilitas">Tampilan yang nyaman</Link>
      {profile.businessId && <Link to="/akun">Ganti ruang usaha</Link>}
    </details>
  </div>;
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
    <h1>Profil dan keamanan</h1><p>Perubahan profil berlaku untuk ruang usaha ini.</p>
    <form onSubmit={save} className="more-columns"><section>
      <label className="wizard-field">Nama usaha<input name="name" required maxLength={120} defaultValue={data.setup.name} /></label>
      <label className="wizard-field">Nama pemilik<input name="owner" required maxLength={100} defaultValue={data.setup.owner || profile.name} /></label>
      <div className="wizard-field">Jam kerja<div className="wizard-time">
        <input aria-label="Jam mulai" name="opens" type="time" required defaultValue={data.setup.opens} />–
        <input aria-label="Jam selesai" name="closes" type="time" required defaultValue={data.setup.closes} />
      </div></div>
      </section><section>
      {profile.businessId ? <Link to="/akun/sandi">Ubah kata sandi&ensp; ›</Link>
        : <Link to="/demo">Ganti peran demo&ensp; ›</Link>}
      <button className="manage-button" disabled={update.isPending}>Simpan profil</button>
      {update.error && <p role="alert">{update.error.message}</p>}
    </section></form>
    <details><summary>Pengaturan lanjutan</summary><Link to="/usaha/onboarding">Kapasitas, alat, menu, dan modal awal</Link></details>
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
    {solo ? <>
      <h1>Beralih ke Mode Mandiri</h1><p>Periksa pekerjaan tim sebelum mengelola sendiri.</p>
      <section><h2>{active.length ? 'Masih ada tugas aktif' : 'Tidak ada tugas aktif anggota'}</h2>
        <p>{active.length > 0 && 'Pindahkan tugas ' + team.map(m => m.name).join(' dan ') + ' ke daftar pribadi. '}Periksa kembali jadwal dan akses anggota.</p>
        {review && <>{active.map(t => <p key={t.id}>{t.name} · {t.assignee} → {profile.name}</p>)}
          {profile.businessId && <p>Mode Mandiri menonaktifkan akses {team.length} anggota, membatalkan seluruh undangan, dan memindahkan pekerjaan aktif kepada Anda.</p>}</>}
      </section>
      <button className="manage-button" disabled={update.isPending} onClick={() => review ? apply() : setReview(true)}>{review ? 'Konfirmasi dan beralih ke Mode Mandiri' : 'Tinjau perpindahan tugas'}</button>
      <Link className="mode-link" to="/usaha/pengaturan">Tetap gunakan tim</Link>
    </> : <>
      <h1>Mode Tim</h1><p>Atur anggota serta pembagian tugas.</p>
      <h2>Pengelolaan bersama</h2>
      <Link className="mode-link" to="/usaha/anggota">Undang anggota</Link>
      <Link className="mode-link" to="/usaha/anggota">Atur izin admin</Link>
      <button className="manage-button" disabled={update.isPending} onClick={apply}>Mulai mode Tim</button>
    </>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </div>;
}
