import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, UtensilsCrossed } from 'lucide-react';
import order from '../../assets/home-d-IconOrders.svg';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import clock from '../../assets/home-d-IconClock.svg';
import wallet from '../../assets/solo-IconWallet.svg';
import { orderUnit,setupLevel } from './product.js';
import { dailyActions } from './dailyActions.js';
import { capacityForDay, rupiah } from './calculations.js';
import { workingCapital } from './economics.js';
import { financialSummary } from './financialSummary.js';
import alert from '../../assets/home-d-IconAlert.svg';
import activity from '../../assets/page2/pemilik-mobile.webp';
import desktop from '../../assets/page2/pemilik-desktop.webp';
import './home.css';


const actions=[
  ['Catat pesanan','pesanan?baru=1',order,'Simpan draf'],
  ['Cek kemampuan dapur','kelayakan',kitchen,'Uji pesanan'],
  ['Saran harga jual','harga',wallet,'Jaga laba'],
  ['Produksi hari ini','tugas',clock,'Lihat tugas'],
];

export function Attention({data,profile,today}) {
  const items=dailyActions(data,profile,today);
  return <section className="home-block attention">
    <h2>Perlu perhatian</h2>
    {items.slice(0,4).map(item=><Link key={item.id} to={item.url}><img src={alert} alt=""/>
      <span>{item.title}<small>{item.urgent}{item.due?' · '+item.due:''} · {item.detail}</small></span>›</Link>)}
    {!items.length&&<p>Tidak ada tindakan mendesak saat ini.</p>}
    {items.length>4&&<Link to="/usaha/notifikasi">Lihat {items.length-4} lainnya</Link>}
  </section>;
}

function DailyCapacity({data,capacity,today}) {
  const [selected,setSelected]=useState('');
  const product=data.menus.find(menu=>menu.id===selected)||data.menus[0];
  const byProduct=capacity.mixed && Boolean(product);
  const view=byProduct ? capacityForDay(data,today,{menuId:product.id}) : capacity;
  const {remaining,unit,committed,reserved}=view;
  const missing=remaining==null;
  const estimated=product && setupLevel(data,product)==='Mulai cepat';
  let status='Masih bisa menerima pesanan. Cek bahan dan jadwal.';
  if (estimated) status='Perkiraan awal. Lengkapi resep dan harga bahan.';
  if (!product) status='Tambahkan produk untuk memeriksa pesanan.';
  if (remaining===0) status='Produksi hari ini penuh. Pilih tanggal lain.';
  if (missing) status='Lengkapi data dapur untuk menghitung kapasitas.';
  let target='/usaha/kelayakan';
  if (byProduct) target+='?menu='+encodeURIComponent(product.id);
  if (missing) target='/usaha/onboarding';
  return <section className="daily-hero">
    <div>
      <span>Kapasitas hari ini</span>
      {byProduct&&<select aria-label="Kapasitas produk" value={product.id} onChange={event=>setSelected(event.target.value)}>
        {data.menus.map(menu=><option key={menu.id} value={menu.id}>{menu.name}</option>)}
      </select>}
      <div aria-live="polite">
        <h2>{missing?'Atur kapasitas':remaining+' '+unit+' tersisa'}</h2>
        {!missing&&<p>Pesanan terkonfirmasi {committed} dari {view.capacity} {unit}. Cadangan {reserved} {unit}.</p>}
        <p>{status}</p>
      </div>
      <Link className="action" to={target}>{missing?'Mulai pengaturan':'Cek kemampuan dapur'} <ChevronRight size={18}/></Link>
    </div>
    <picture><source media="(min-width:1024px)" srcSet={desktop}/><img src={activity} alt=""/></picture>
  </section>;
}

export function HomeSummary({data,capacity,today,profile}) {
  const tasks=data.tasks.filter(t=>t.due>=today&&!['Selesai','Dibatalkan'].includes(t.status))
    .map(task=>({task,item:data.orders.find(o=>o.id===task.orderId)}))
    .sort((a,b)=>(a.item?.reservation?.start||a.task.due).localeCompare(b.item?.reservation?.start||b.task.due));
  const summary=financialSummary(data,today.slice(0,7)+'-01',today);
  const capital=workingCapital(data,today);
  const catalog=data.setup.catalog==='fixed';
  const simple=data.setup.dashboardMode==='simple';
  return <div className="owner-daily">
    <DailyCapacity data={data} capacity={capacity} today={today}/>
    <div className="workspace-grid dashboard-tools">
      {actions.map(([name,url,icon,description])=><Link key={url} className="workspace-card" to={'/usaha/'+url}>
        <span className="dashboard-tool-icon"><img src={icon} alt=""/></span><strong>{name}</strong>{!simple&&<span>{description}</span>}
      </Link>)}
    </div>
    <div className="daily-main">
      <Attention data={data} profile={profile} today={today}/>
      <div className="check-tabs"><Link to="/usaha/kalkulator">Hitung kebutuhan bahan</Link><Link to="/usaha/belanja">Daftar belanja</Link></div>
      {catalog?<Link className="home-block" to="/usaha/menu">Buka katalog produk</Link>:
      <Link className="home-block daily-menu-cta" to="/usaha/menu-harian" viewTransition>
        <div className="daily-menu-head">
          <span className="daily-menu-icon" aria-hidden="true"><UtensilsCrossed size={20} /></span>
          <div>
            <h2>Menu hari ini</h2>
            <p>{data.dailyMenus?.[today]?.length
              ? `${data.dailyMenus[today].length} menu aktif · ${data.dailyMenus[today].map((item) => item.name).join(', ')}`
              : 'Belum ada menu diatur untuk hari ini.'}</p>
          </div>
        </div>
        <span className="daily-menu-pill">
          <span>Atur menu harian</span>
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </Link>}
    </div>
    <aside className="daily-aside">
      <section className="home-block daily-tasks"><h2>Jadwal berikutnya</h2>
        {tasks.slice(0,3).map(({task,item})=><Link key={task.id} to="/usaha/tugas"><span>{task.name}
          <small>{task.due===today?'Hari ini':task.due} {item?.reservation?.start.slice(11)} · {task.assignee}{item&&' · '+item.portions+' '+orderUnit(data,item)}</small></span>›</Link>)}
        <Link to="/usaha/jadwal">{tasks.length?'Buka kalender produksi':'Belum ada tugas · buka jadwal'}</Link>
      </section>
      <section className="home-block"><h2>Bulan ini</h2>
        <Link to="/usaha/pesanan">{summary.orderCount} pesanan terkonfirmasi</Link>
        <Link to="/usaha/keuangan">Kas yang bisa dipakai · {capital.free==null?'Lengkapi kas awal':rupiah(capital.free)}</Link>
        <Link to="/usaha/analisis">Estimasi laba · {summary.estimatedProfit==null?'Belum lengkap':rupiah(summary.estimatedProfit)}</Link>
        <Link to="/usaha/onboarding">{setupLevel(data,data.menus[0])} · atur usaha</Link>
      </section>
    </aside>
  </div>;
}
