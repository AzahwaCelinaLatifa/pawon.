import {dailyActions} from './dailyActions.js';
import {dateInJakarta} from '../../services/workspace.js';
import { Link } from 'react-router';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import { ShortcutGroup } from './Shortcuts.jsx';

export function Hub({ type }) {
  const profile = useSession(state => state.profile);
  const {data} = useWorkspace();
  const context = {profile, setup:data?.setup};
  return <>
    <h1>{type === 'kitchen' ? 'Dapur' : 'Lainnya'}</h1>
    <div className="quick-menu">
      <ShortcutGroup {...context} primary title="Akses utama" paths={['menu-harian','kapasitas','kalkulator']} />
      <div className="quick-columns">
        <ShortcutGroup {...context} title="Persiapan" paths={['kelayakan','menu','stok','belanja']} />
        <ShortcutGroup {...context} title="Produksi dan tim" paths={['tugas','jadwal','pengiriman','anggota']} />
      </div>
    </div>
  </>;
}

export function Overview({ type }) {
  const { data, isError } = useWorkspace();
  const update = useWorkspaceUpdate();
  const profile = useSession((state) => state.profile);
  if (isError) return <p role="alert">Data belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat…</p>;
  if (type === 'alerts') {
    const alerts = dailyActions(data,profile,dateInJakarta());
    const read = data.readAlerts?.[profile.role] ?? [];
    const unread = alerts.filter((item) => !read.includes(item.id));
    function mark(ids) {
      update.command('read', { ids }, (current) => ({ ...current, readAlerts: { ...current.readAlerts,
        [profile.role]: [...new Set([...(current.readAlerts?.[profile.role] ?? []), ...ids])] } }));
    }
    return <><h1>Notifikasi</h1>{alerts.length ? <section className="notification-center"><div className="alert-intro"><h2>{unread.length ? 'Yang perlu diperhatikan' : 'Semua sudah dibaca'}</h2>
      <p role="status">{unread.length ? unread.length + ' pemberitahuan baru.' : 'Tidak ada pemberitahuan baru.'}</p></div>
      <div className="alert-list">{alerts.map(({ id, title, detail, url, urgent, due }) => <Link key={id} to={url} onClick={() => mark([id])}><strong>{read.includes(id) ? 'Sudah dibaca' : 'Baru'} · {title}<small>{urgent} {due} · {detail}</small></strong></Link>)}</div>
      {unread.length > 0 && <button className="action mark-read" disabled={update.isPending} onClick={() => mark(unread.map((item) => item.id))}>Tandai semua sudah dibaca</button>}
      {update.isError && <p role="alert">Status baca belum tersimpan. Coba tandai lagi.</p>}</section> : <p>Belum ada notifikasi.</p>}</>;
  }
  return null;
}


