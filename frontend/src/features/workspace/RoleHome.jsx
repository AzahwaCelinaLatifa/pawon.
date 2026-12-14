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
import box from '../../assets/home-d-IconBox.svg';
import wallet from '../../assets/solo-IconWallet.svg';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import check from '../../assets/worker-IconCheck.svg';
import './roleHome.css';

function Row({to,icon,title,detail}) {
  return <Link className="role-row" to={'/usaha/'+to}>{icon && <img alt="" src={icon} />}<span>{title}{detail && <small>{detail}</small>}</span>›</Link>;
}

export function SimpleHome({data}) {
  const update = useWorkspaceUpdate();
  const solo = data.setup.mode === 'solo';
  function expand() {
    const setup = {...data.setup, dashboardMode:'full'};
    update.command('setup',setup,current=>({...current,setup}));
  }
  return <div className="role-home simple-home">
    <div className="role-box">
      {!solo && <h2>Apa yang ingin Ibu lakukan?</h2>}
      <Row icon={orders} title="Catat pesanan" to="pesanan?baru=1" />
      <Row icon={clock} title={solo ? 'Lihat pekerjaan saya' : 'Lihat tugas tim'} to="tugas" />
      <Row icon={box} title="Lihat daftar belanja" to="belanja" />
      <Row icon={wallet} title="Catat pembayaran" to="keuangan" />
    </div>
    <div><h2>Cara kerja</h2>
      <button className="role-row" disabled={update.isPending} onClick={expand}><span>Gunakan tampilan lengkap<small>Lihat ringkasan usaha dan kalkulator.</small></span>›</button>
      {update.error && <p role="alert">{update.error.message}</p>}
      <Row title={solo ? 'Kelola bersama tim' : 'Kelola sendiri'} detail={solo ? 'Bagi pekerjaan dengan anggota dapur.' : 'Atur pekerjaan pribadi.'} to={solo ? 'tim' : 'mandiri'} />
      <Row title="Pengaturan" to="pengaturan" />
    </div>
  </div>;
}

export function TeamHome({data,profile,capacity,today}) {
  const worker = profile.role === 'worker';
  const tasks = data.tasks.filter(t => t.due === today && t.status !== 'Dibatalkan' && (!worker || t.assignee === profile.name));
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
        {task && <p>{order ? 'Masak ' + order.portions + ' porsi sesuai resep.' : 'Periksa tugas dan catat progresnya.'}</p>}
        <Link className="role-action" to="/usaha/tugas">{task?.orderId ? 'Buka tugas memasak' : 'Buka tugas'}</Link>
      </> : <>
        <b>Produksi hari ini</b><h2>{capacity.committed} porsi terjadwal</h2>
        <div className="role-bar"><div style={{width:Math.min(100,percent||0)+'%'}} /></div>
        <p>{percent == null ? 'Kapasitas belum diketahui.' : percent+'% kapasitas dapur terpakai.'}</p>
      </>}
    </section>
    <section className="role-box">
      {worker ? <div className="role-progress"><span className="home-ring" style={{'--used':percent+'%'}}><b>{percent}%</b></span>
        <div><h2>{finished} dari {tasks.length} selesai</h2><p>{tasks.length-finished} tugas tersisa.</p></div></div> :
        <><b>{next ? 'Pengiriman pukul '+time(next.reservation.deadline) : 'Pengiriman hari ini'}</b>
        <h2>{next ? 'Periksa kemasan' : 'Belum ada pengiriman'}</h2>
        <p>{next ? 'Cek ' + next.portions + ' kotak ' + next.name + '.' : 'Periksa jadwal tugas tim hari ini.'}</p></>}
      <Link className="role-action" to={worker ? '/usaha/tugas' : '/usaha/jadwal'}>{worker ? 'Semua tugas saya' : 'Buka jadwal tim'}</Link>
    </section>
    <section className="role-queue">
      {worker ? <><h2>Urutan kerja</h2>
        {tasks.map(t => <Row key={t.id} to="tugas" title={t.name} detail={t.status} icon={t.status === 'Selesai' ? check : kitchen} />)}
      </> : <>
        <Row to="pesanan" icon={orders} title="Pesanan dan pelanggan" detail="Lihat pesanan yang perlu disiapkan." />
        <Row to="tugas" icon={clock} title="Pembagian kerja" detail="Atur jadwal dan tugas tim." />
        <Row to="kendala" icon={alert} title="Laporan kendala" detail="Lihat kendala pekerja." />
      </>}
    </section>
    <section className="role-guidance">
      {worker ? <Row to="kendala" icon={alert} title="Laporkan kendala" detail="Laporkan jika ada masalah." /> :
        <><h2>Akses admin</h2><p>Kamu dapat mengelola pesanan dan produksi. Izin lain diatur pemilik.</p></>}
      <div><span><strong>{worker ? 'Fokus pada tugas' : 'Administrasi teratur'}</strong>{worker ? 'Pantau pekerjaan dan laporkan kendala.' : 'Atur pesanan dan tugas dapur.'}</span>
        <FeaturePhoto mobile={worker ? workerArt : adminArt} desktop={worker ? workerArtWide : adminArtWide} /></div>
    </section>
  </div>;
}
