import { Link } from 'react-router';
import order from '../../assets/home-d-IconOrders.svg';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import clock from '../../assets/home-d-IconClock.svg';
import box from '../../assets/home-d-IconBox.svg';
import alert from '../../assets/home-d-IconAlert.svg';
import activity from '../../assets/page2/pemilik-mobile.webp';
import desktop from '../../assets/page2/pemilik-desktop.webp';
import './home.css';

const actions = [
  ['Pesanan baru','pesanan?baru=1',order],
  ['Cek dapur','kapasitas',kitchen],
  ['Produksi','jadwal',clock],
  ['Belanja','belanja',box],
];

export function HomeSummary({data,capacity,today,profile}) {
  const tasks = data.tasks.filter(task => task.due === today && task.status !== 'Dibatalkan');
  const drafts = data.orders.filter(item => item.status === 'Draf');
  const percent = capacity.capacity ? Math.round(capacity.committed / capacity.capacity * 100) : null;
  const tools = profile.permissions.includes('tools');
  return <div className="home-columns">
    <div>
      <Link className="workspace-card dashboard-orders" to="/usaha/pesanan">
        <span>Pesanan hari ini</span><strong>{capacity.committed} porsi</strong>
        <span>Masuk jadwal produksi.</span><span className="dashboard-orders-action">Lihat pesanan&ensp;›</span>
        <picture><source media="(min-width:1024px)" srcSet={desktop} /><img src={activity} alt="" /></picture>
      </Link>
      <div className="home-shortcuts">{actions.map(([name,url,icon]) =>
        <Link key={name} to={'/usaha/' + (url === 'kapasitas' && !tools ? 'dapur' : url)}><span><img src={icon} alt="" /></span>{name}</Link>)}
      </div>
      <section className="home-block attention"><h2>Perlu perhatian</h2>
        {drafts.length ? <>
          <Link to="/usaha/pesanan"><img src={alert} alt="" /><span>{drafts.length} pesanan perlu keputusan<small>Periksa sebelum menerima.</small></span>›</Link>
          <Link to={'/usaha/pesanan?pilih=' + drafts[0].id}><img src={order} alt="" /><span>{drafts[0].name}<small>{drafts[0].portions} kotak · Periksa kemampuan dapur.</small></span>›</Link>
        </> : <p>Belum ada pesanan yang perlu keputusan.</p>}
      </section>
      <section className="home-block"><h2>Menu hari ini</h2>
        <Link to="/usaha/menu-harian">{data.dailyMenus?.[today]?.map(item => item.name).join(', ') || 'Atur menu harian'}</Link>
      </section>
    </div>
    <div>
      <Link className="home-block readiness" to={tools ? '/usaha/kapasitas' : '/usaha/dapur'}><h2>Kesiapan dapur</h2>
        <div><span className="home-ring" style={{'--used':Math.min(100,percent || 0)+'%'}}><b>{percent == null ? '—' : percent+'%'}</b></span>
          <span>{percent == null ? 'Kapasitas belum diketahui' : capacity.remaining+' porsi tersisa'}
          {percent != null && <small>{capacity.committed} dari {capacity.capacity} porsi sudah terjadwal.</small>}</span></div>
      </Link>
      <section className="home-block"><h2>Jadwal produksi</h2>
        {tasks.length ? tasks.slice(0,3).map(task => {
          const item = data.orders.find(o => o.id === task.orderId);
          const start = item?.reservation?.start?.slice(11,16).replace(':','.');
          return <Link key={task.id} to="/usaha/tugas"><span>{start && start+' '}{task.name}<small>{task.assignee}{item && ' · '+item.portions+' porsi'}</small></span>›</Link>;
        }) : <Link to="/usaha/jadwal">Belum ada jadwal produksi hari ini.</Link>}
      </section>
      <Link className="home-create" to="/usaha/pesanan?baru=1">Catat pesanan acara</Link>
    </div>
  </div>;
}
