import { FeaturePhoto } from './FeaturePhoto.jsx';
import workerArt from '../../assets/page2/pekerja-mobile.webp';
import workerArtWide from '../../assets/page2/pekerja-desktop.webp';
import adminArt from '../../assets/page2/admin-mobile.webp';
import adminArtWide from '../../assets/page2/admin-desktop.webp';
import { Link } from 'react-router';
import { useWorkspaceUpdate } from './useWorkspace.js';
import orders from '../../assets/home-d-IconOrders.svg';
import clock from '../../assets/home-d-IconClock.svg';
import alert from '../../assets/home-d-IconAlert.svg';
import {orderUnit} from './product.js';
import wallet from '../../assets/solo-IconWallet.svg';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import check from '../../assets/worker-IconCheck.svg';
import './roleHome.css';

function Row({to,icon,title,detail}) {
  return <Link className="role-row" to={'/usaha/'+to} viewTransition>{icon && <span className="role-row-icon"><img alt="" src={icon} /></span>}<span>{title}{detail && <small>{detail}</small>}</span><b className="role-row-chevron" aria-hidden="true">›</b></Link>;
}

export function SimpleHome({data}) {
  const update = useWorkspaceUpdate();
  const solo = data.setup.mode === 'solo';
  function expand() {
    const setup = {...data.setup, dashboardMode:'full'};
    update.command('setup',setup,current=>({...current,setup}));
  }
  return <div className="role-home simple-home">
    <div className="role-box"><h2>Cara kerja</h2>
      <button type="button" className="role-row" disabled={update.isPending} onClick={expand}><span>Gunakan tampilan lengkap<small>Lihat ringkasan usaha dan alat hitung.</small></span><b className="role-row-chevron" aria-hidden="true">›</b></button>
      {update.error && <p role="alert">{update.error.message}</p>}
      <Row title={solo ? 'Kelola bersama tim' : 'Kelola sendiri'} detail={solo ? 'Bagi pekerjaan dengan anggota dapur.' : 'Atur pekerjaan pribadi.'} to={solo ? 'tim' : 'mandiri'} />
      <Row title="Pengaturan" to="pengaturan" />
    </div>
  </div>;
}

export function TeamHome({data,profile,capacity,today}) {
  const worker = profile.role === 'worker';
  const startOf=task=>data.orders.find(o=>o.id===task.orderId)?.reservation?.start || task.due+'T23:59';
  const tasks = data.tasks.filter(t => t.due === today && t.status !== 'Dibatalkan' && (!worker || t.assignee === profile.name)).sort((a,b)=>startOf(a).localeCompare(startOf(b)));
  const finished = tasks.filter(t => t.status === 'Selesai').length;
  const task = tasks.find(t => t.status === 'Sedang dikerjakan') || tasks.find(t => t.status !== 'Selesai');
  const order = data.orders.find(o => o.id === task?.orderId);
  const next = data.orders.filter(o => o.reservation?.deadline?.startsWith(today) && o.status === 'Dikonfirmasi' && o.fulfillment?.stage !== 'Diserahkan')
    .sort((a,b) => a.reservation.deadline.localeCompare(b.reservation.deadline))[0];
  const percent = worker ? Math.round(100*finished/(tasks.length || 1)) : capacity.capacity ? Math.round(100*capacity.committed/capacity.capacity) : null;
  const time = value => value?.slice(11,16).replace(':','.');
  return <div className={'role-home ' + (worker ? 'worker-home' : 'admin-home')}>
    <section className="role-hero">
      {worker ? <>
        <b>{task ? task.status : 'Tugas hari ini'}{order?.reservation?.start && '  /  '+time(order.reservation.start)}</b>
        <h2>{task?.name || (tasks.length ? 'Semua tugas selesai' : 'Belum ada tugas')}</h2>
        {task && <p>{order ? 'Siapkan '+order.portions+' '+orderUnit(data,order)+' sebelum '+time(order.reservation.end)+' WIB.' : 'Periksa tugas dan catat progresnya.'}</p>}
        <Link className="role-action" to="/usaha/tugas" viewTransition>{task?.orderId ? 'Buka tugas memasak' : 'Buka tugas'}</Link>
      </> : <>
        <b>Produksi hari ini</b><h2>{capacity.mixed?'Jadwal per produk':capacity.committed+' '+capacity.unit+' terjadwal'}</h2>
        <div className="role-bar" role="progressbar" aria-valuenow={Math.min(100, percent || 0)} aria-valuemin={0} aria-valuemax={100}><div style={{width:Math.min(100,percent||0)+'%'}} /></div>
        <p>{percent == null ? 'Kapasitas belum diketahui.' : percent+'% kapasitas dapur terpakai.'}</p>
      </>}
    </section>
    <section className="role-box">
      {worker ? <div className="role-progress"><span className="home-ring" style={{'--used':percent+'%'}}><b>{percent}%</b></span>
        <div><h2>{finished} dari {tasks.length} selesai</h2><p>{tasks.length-finished} tugas tersisa.</p></div></div> :
        <><b>{next ? 'Penyerahan pukul '+time(next.reservation.deadline) : 'Penyerahan hari ini'}</b>
        <h2>{next ? 'Periksa kemasan' : 'Belum ada penyerahan'}</h2>
        <p>{next ? 'Cek ' + next.portions + ' '+orderUnit(data,next)+' ' + next.name + '.' : 'Periksa jadwal tugas tim hari ini.'}</p></>}
      <Link className="role-action" to={worker ? '/usaha/tugas' : '/usaha/jadwal'} viewTransition>{worker ? 'Semua tugas saya' : 'Buka jadwal tim'}</Link>
    </section>
    <section className="role-box role-queue">
      {worker ? <><h2>Urutan kerja</h2>
        {order&&<><p>{data.menus.find(m=>m.id===order.menuId)?.instructions}</p><p>Periksa jumlah, label dan kemasan sebelum menyerahkan hasil ke pengelola.</p></>}
        {tasks.length ? tasks.map(t => <Row key={t.id} to="tugas" title={t.name} detail={t.status} icon={t.status === 'Selesai' ? check : kitchen} />)
          : <p className="role-empty">Belum ada tugas untuk hari ini.</p>}
      </> : <>
        <h2>Pintasan operasional</h2>
        <Row to="pesanan" icon={orders} title="Pesanan dan pelanggan" detail="Lihat pesanan yang perlu disiapkan." />
        <Row to="pelanggan" icon={orders} title="Pelanggan" detail="Catat pelanggan dan langganan."/>
        {profile.permissions.includes('finance')&&<Row to="keuangan" title="Pembayaran dan tagihan" icon={wallet}/>}
        <Row to="tugas" icon={clock} title="Pembagian kerja" detail="Atur jadwal dan tugas tim." />
        <Row to="kendala" icon={alert} title="Laporan kendala" detail="Lihat kendala pekerja." />
      </>}
    </section>
    <section className="role-box role-guidance">
      {worker ? <Row to="kendala" icon={alert} title="Laporkan kendala" detail="Ada masalah? Beri tahu pengelola." /> :
        <div className="role-access-note"><h2>Akses admin</h2><p>Kamu dapat mengelola pesanan dan produksi. Pemilik mengatur izin lainnya.</p></div>}
      <div className="role-editorial-card"><span><strong>{worker ? 'Fokus pada tugas' : 'Administrasi teratur'}</strong>{worker ? 'Pantau pekerjaan dan laporkan kendala.' : 'Atur pesanan dan tugas dapur.'}</span>
        <FeaturePhoto mobile={worker ? workerArt : adminArt} desktop={worker ? workerArtWide : adminArtWide} /></div>
    </section>
  </div>;
}
