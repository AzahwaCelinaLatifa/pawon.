import { Link } from 'react-router';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';

const kitchen = [
  ['/usaha/menu', 'Bank menu dan resep'],
  ['/usaha/stok', 'Persediaan bahan'],
  ['/usaha/menu-harian', 'Menu harian'],
  ['/usaha/belanja', 'Daftar belanja'],
  ['/usaha/tugas', 'Tugas produksi'],
  ['/usaha/jadwal', 'Jadwal produksi'],
  ['/usaha/pengiriman', 'Pengemasan dan pengiriman'],
];
export function Hub({ type }) {
  const profile = useSession((state) => state.profile);
  const links = kitchen;
  return <><h1>{type === 'kitchen' ? 'Dapur' : 'Lainnya'}</h1><p className="feature-subtitle">Kelola sumber data yang dapat digunakan kembali.</p><div className="workspace-grid">{links.filter(([, , permission]) => !permission || profile.permissions.includes(permission)).map(([url, title]) => <Link key={url} className="workspace-card" to={url}>{title}</Link>)}</div></>;
}

export function Overview({ type }) {
  const { data, isError } = useWorkspace();
  const update = useWorkspaceUpdate();
  const profile = useSession((state) => state.profile);
  if (isError) return <p role="alert">Data gagal dimuat.</p>;
  if (!data) return <p role="status">Memuat…</p>;
  if (type === 'alerts') {
    const alerts = [
      ...(profile.permissions.includes('orders') ? data.orders.filter((order) => order.status === 'Draf').map((order) => ({ id: order.id, text: order.name + ' perlu keputusan', url: '/usaha/pesanan' })) : []),
      ...(profile.permissions.includes('kitchen') ? data.ingredients.filter((ingredient) => ingredient.stock === 0).map((ingredient) => ({ id: ingredient.id, text: 'Stok ' + ingredient.name + ' habis', url: '/usaha/stok' })) : []),
      ...data.tasks.filter((task) => task.assignee === profile.name && !['Selesai', 'Dibatalkan'].includes(task.status)).map((task) => ({ id: task.id, text: task.name, url: '/usaha/tugas' })),
    ];
    const read = data.readAlerts?.[profile.role] ?? [];
    const unread = alerts.filter((item) => !read.includes(item.id));
    function mark(ids) {
      update.command('read', { ids }, (current) => ({ ...current, readAlerts: { ...current.readAlerts,
        [profile.role]: [...new Set([...(current.readAlerts?.[profile.role] ?? []), ...ids])] } }));
    }
    return <><h1>Notifikasi</h1>{alerts.length ? <section className="notification-center"><div className="alert-intro"><h2>{unread.length ? 'Yang perlu diperhatikan' : 'Semua sudah dibaca'}</h2>
      <p role="status">{unread.length ? unread.length + ' pemberitahuan baru.' : 'Tidak ada pemberitahuan baru.'}</p></div>
      <div className="alert-list">{alerts.map(({ id, text, url }) => <Link key={id} to={url} onClick={() => mark([id])}><strong>{read.includes(id) ? 'Sudah dibaca' : 'Baru'} · {text}</strong></Link>)}</div>
      {unread.length > 0 && <button className="action mark-read" disabled={update.isPending} onClick={() => mark(unread.map((item) => item.id))}>Tandai semua sudah dibaca</button>}
      {update.isError && <p role="alert">Status baca belum tersimpan.</p>}</section> : <p>Belum ada notifikasi.</p>}</>;
  }
  return null;
}


