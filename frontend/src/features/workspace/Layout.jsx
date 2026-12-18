import './operations.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import profileGlyph from '../../assets/header-profile.svg';
import exitGlyph from '../../assets/panel-Frame.svg';
import backIcon from '../../assets/arrow-back.svg';
import { RoleAvatar } from '../../components/ui/RoleAvatar.jsx';
import { authClient, authError } from '../../services/auth.js';
import { useQueryClient } from '@tanstack/react-query';
import { LogoutDesktopArt } from './LogoutDesktopArt.jsx';
import { LogoutMobileArt } from './LogoutMobileArt.jsx';
import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { Bell, ChevronRight, ShieldCheck, Store, CalendarDays, ChefHat, ClipboardList, House, LogOut, Menu, Wallet, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { BrandLink } from '../../components/ui/PublicControls.jsx';
import { Heritage } from '../auth/Heritage.jsx';
import navWeave from '../../assets/nav-weave.svg';
import navMark from '../../assets/nav-mark.svg';
import navWord from '../../assets/nav-word.svg';
import navOrders from '../../assets/nav-orders.svg';
import navMore from '../../assets/nav-more.svg';
import { useSession } from '../../stores/session.js';
import { dateInJakarta } from '../../services/workspace.js';
import { watchBusiness } from '../../services/cloud.js';
import { businessKey } from '../../services/businessApi.js';
import { useWorkspace } from './useWorkspace.js';
import { OwnerProfile } from './BusinessSettings.jsx';
import { SimpleHome, TeamHome } from './RoleHome.jsx';
import taskGlyph from '../../assets/home-d-IconOrders.svg';
import clockGlyph from '../../assets/home-d-IconClock.svg';
import issueGlyph from '../../assets/home-d-IconAlert.svg';
import { dailyActions } from './dailyActions.js';
import { HomeSummary, Attention } from './HomeSummary.jsx';
import { capacityForDay } from './calculations.js';
import { issueAlerts } from './issueAlerts.js';
import { ProductTour } from './ProductTour.jsx';

const menus = [
  { url: '/usaha', label: 'Beranda', Icon: House },
  { url: '/usaha/pesanan', label: 'Pesanan', Icon: ClipboardList, permission: 'orders' },
  { url: '/usaha/dapur', label: 'Dapur', Icon: ChefHat, permission: 'kitchen' },
  { url: '/usaha/keuangan', label: 'Keuangan', Icon: Wallet, permission: 'finance' },
  { url: '/usaha/tugas', label: 'Tugas', Icon: ClipboardList, worker: true },
  { url: '/usaha/jadwal', label: 'Jadwal', Icon: CalendarDays, worker: true },
  { url: '/usaha/lainnya', label: 'Lainnya', Icon: Menu },
];

const roleIcons = { owner: Store, admin: ShieldCheck, worker: ChefHat };
const profileTitle = { owner: 'Profil dan keamanan', admin: 'Profil admin', worker: 'Profil pekerja' };

const sectionByRoute = {
  pelanggan:'pesanan','pesan-whatsapp':'pesanan',kelayakan:'dapur',simulasi:'dapur',kapasitas:'dapur',
  kalkulator:'dapur',menu:'dapur','menu-harian':'dapur',stok:'dapur',belanja:'dapur',pengiriman:'dapur',tugas:'dapur',jadwal:'dapur',
  harga:'keuangan',anggota:'lainnya',kendala:'lainnya',pengaturan:'lainnya',notifikasi:'lainnya',analisis:'lainnya',
  bantuan:'lainnya',aksesibilitas:'lainnya',profil:'lainnya',mandiri:'lainnya',tim:'lainnya',
};
const desktopLinks = [
  ['', 'Beranda', 'Beranda'], ['pesanan', 'Pesanan', 'Pesanan', 'orders'],
  ['dapur','Dapur','Produksi','kitchen'],['keuangan','Keuangan','Keuangan','finance'],['lainnya','Lainnya','MenuLainnya'],
];
const sidebarAssets = import.meta.glob('../../assets/sidebar-*.svg', { eager: true, query: '?url', import: 'default' });
const mobileAssets = import.meta.glob('../../assets/mobile-*.svg', { eager: true, query: '?url', import: 'default' });
const mobileGlyphs = { '/usaha': 'home', '/usaha/pesanan': 'orders', '/usaha/dapur': 'kitchen', '/usaha/keuangan': 'wallet', '/usaha/lainnya': 'more' };
function sidebarAsset(name) { return sidebarAssets['../../assets/sidebar-' + name + '.svg']; }

function suppressStaleHover(event) {
  event.currentTarget.dataset.routeChanged = 'true';
  event.currentTarget.dataset.routeSource = event.target.closest('a')?.getAttribute('href') || '';
}

function clearStaleHover(event) {
  const source = event.currentTarget.dataset.routeSource;
  const target = event.target.closest('a')?.getAttribute('href');
  if (source && target === source) return;
  delete event.currentTarget.dataset.routeChanged;
  delete event.currentTarget.dataset.routeSource;
}

function resetStaleHover(event) {
  delete event.currentTarget.dataset.routeChanged;
  delete event.currentTarget.dataset.routeSource;
}

function DesktopNav({ profile }) {
  const { pathname } = useLocation();
  const links = profile.role === 'worker'
    ? [desktopLinks[0], ['tugas', 'Tugas', 'Pesanan'], ['jadwal', 'Jadwal', 'clock'], ['profil','Profil','Pengaturan'], ['kendala', 'Laporkan kendala', 'issue']]
    : desktopLinks;
  return <nav className="desktop-workspace-nav" aria-label="Menu ruang usaha" onClick={suppressStaleHover}
    onPointerMove={clearStaleHover} onPointerLeave={resetStaleHover}>
    {links.filter(([, , , permission]) => !permission || profile.permissions.includes(permission)).map(([route,label,icon]) => {
      const segment = pathname.split('/')[2];
      const matchParent = profile.role !== 'worker' && sectionByRoute[segment]===route;
      return <NavLink viewTransition end key={route} className={({isActive}) => isActive || matchParent ? 'active' : ''} to={'/usaha' + (route ? '/' + route : '')} aria-label={label}><img alt="" src={icon === "clock" ? clockGlyph : icon === "issue" ? issueGlyph : sidebarAsset(icon)} /><span>{label}</span></NavLink>;
    })}
  </nav>;
}

function AppNav({ profile }) {
  const tasks = {url:'/usaha/tugas',label:'Tugas',image:taskGlyph};
  const items = profile.role === 'worker'
    ? [menus[0],tasks,{url:'/usaha/jadwal',label:'Jadwal',image:clockGlyph},{url:'/usaha/profil',label:'Profil',image:profileGlyph}]
    : menus;
  const route = useLocation().pathname.split('/')[2];
  const section = sectionByRoute[route] ?? route;
  return (
    <nav aria-label="Navigasi usaha" onClick={suppressStaleHover}
      onPointerMove={clearStaleHover} onPointerLeave={resetStaleHover}>
      <div className="nav-weave" aria-hidden="true"><Heritage parts={Array(6).fill(navWeave)} /></div>
      {items.filter(({ permission, worker }) => (!permission || profile.permissions.includes(permission)) && (!worker || profile.role === 'worker')).map(({ url, label, Icon, image }) => (
        <NavLink viewTransition end to={url} key={url} className={({ isActive }) => isActive || (section && url === '/usaha/' + section) ? 'active' : undefined}><i className="workspace-nav-icon">{image ? <img src={image} alt="" /> : mobileGlyphs[url]
          ? <img alt="" src={section === 'lainnya' && url === '/usaha/lainnya' ? navMore
            : section !== 'pesanan' && url === '/usaha/pesanan' ? navOrders
            : mobileAssets['../../assets/mobile-' + mobileGlyphs[url] + '.svg']} />
          : <Icon aria-hidden="true" size={21} />}</i><span>{label}</span></NavLink>
      ))}
    </nav>
  );
}

function closePanel(event) {
  const details = event.currentTarget.closest('details');
  details.open = false;
  details.querySelector('summary').focus();
}

export function WorkspaceLayout() {
  const profile = useSession((state) => state.profile);
  const navigate = useNavigate();
  const location = useLocation();
  const workspace = useWorkspace();
  const [, , , ,recipeId,recipeStage] = location.pathname.split('/');
  const recipeName = recipeId && workspace.data?.menus.find(item=>item.id===recipeId)?.name;
  const menuTitle = location.pathname.startsWith('/usaha/menu/resep')
    ? recipeStage === 'baru' ? 'Susun resep' : recipeStage === 'versi' ? 'Versi resep ' + (recipeName || '') : 'Resep'
    : {'/usaha/menu':'Daftar menu','/usaha/menu/baru':'Tambah menu'}[location.pathname];
  useEffect(() => {
    if (menuTitle) window.scrollTo({top:0,behavior:'instant'});
  }, [menuTitle,location.pathname]);
  const [collapsed, setCollapsed] = useState(false);
  const session = useSession();
  const cache = useQueryClient();
  const businessId = profile?.businessId;
  useEffect(() => watchBusiness(businessId, () => {
    cache.invalidateQueries({queryKey:businessKey(businessId)});
  }), [businessId,cache]);
  useEffect(() => {
    if (!profile?.businessId) return;
    if ([401,403].includes(workspace.error?.status)) {
      session.end();
      cache.clear();
      navigate('/akun', { replace:true });
    }
  }, [profile, workspace.error, session, navigate, cache]);
  if (!profile) return <Navigate to="/akun" replace />;
  const data = workspace.data;
  const RoleIcon = roleIcons[profile.role] ?? ChefHat;
  const simpleSolo = profile.role === 'owner' && data?.setup.mode === 'solo' && data?.setup.dashboardMode !== 'full';
  const homeTitle = profile.role === 'admin' ? 'Beranda Admin' : profile.role === 'worker' ? 'Beranda pekerja' : simpleSolo ? 'Beranda mandiri' : 'Beranda';
  const read = data?.readAlerts?.[profile.role] ?? [];
  const alerts = data ? [...issueAlerts(data), ...dailyActions(data,profile,dateInJakarta())].filter(item=>!read.includes(item.id)) : [];

  return (
    <div data-text-size={workspace.data?.textSize?.[profile.role]} className={'workspace-shell' + (collapsed ? ' workspace-shell--collapsed' : '')}>
      <a className="workspace-skip" href="#konten-utama">Lewati ke konten utama</a>
      <aside className="workspace-sidebar">
        <Link className="sidebar-brand" to="/usaha" aria-label="Beranda usaha"><img src={sidebarAsset('Mark')} alt="" /><img src={sidebarAsset('Brand')} alt="" /></Link>
        <button type="button" className="sidebar-toggle" aria-expanded={!collapsed} aria-label={collapsed ? 'Perluas navigasi' : 'Ringkas navigasi'} onClick={() => setCollapsed(!collapsed)}>
          {collapsed
            ? <PanelLeftOpen size={20} aria-hidden="true" />
            : <PanelLeftClose size={20} aria-hidden="true" />}
        </button>
        <AppNav profile={profile} />
        <DesktopNav profile={profile} />
        <Link className="sidebar-exit" to="/keluar" viewTransition><LogOut size={18} /><span>Keluar</span></Link>
      </aside>
      <header className={'workspace-top' + (location.pathname === '/usaha' ? '' : ' workspace-top--detail')}>
        {location.pathname !== '/usaha' && <button className="workspace-back" type="button" aria-label="Kembali" onClick={() => location.key !== 'default' && window.history.state?.idx > 0 ? navigate(-1) : navigate(menuTitle && location.pathname !== '/usaha/menu' ? '/usaha/menu' : '/usaha')}><img alt="" src={backIcon} /></button>}
        <BrandLink artwork={{mark:navMark,word:navWord}} />
        <span>{menuTitle || (location.pathname === '/usaha' ? homeTitle : location.pathname === '/usaha/profil' ? profileTitle[profile.role] : (desktopLinks.find(([route]) => location.pathname === '/usaha/' + route)?.[1] || location.pathname.split('/').pop().replaceAll('-', ' ')))}</span>
        <div className="workspace-top-actions" key={location.key} onKeyDown={(event) => {
          if (event.key === 'Escape') {
            const open = event.currentTarget.querySelector('details[open]');
            if (open) { open.open = false; open.querySelector('summary').focus(); }
          }
        }} onBlur={(event) => {
          const detail = event.target.closest('details');
          if (detail && !detail.contains(event.relatedTarget)) detail.open = false;
        }}>
          <ProductTour role={profile.role} />
          <details name="header-panel"><summary aria-label="Notifikasi"><Bell size={21} strokeWidth={1.9} aria-hidden="true" /></summary><div className={'header-panel alert-panel' + (alerts.length ? ' has-alerts' : '')}>
            <b>Notifikasi</b>
            {alerts.length ? <><span>{alerts.length} </span>
              {alerts.slice(0, 2).map((item) => <Link className="alert-preview" key={item.id} to="/usaha/notifikasi"><b>{item.title}</b><span>{item.detail}</span></Link>)}
              <Link to="/usaha/notifikasi" style={{
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  padding: '12px 14px', borderRadius: 12, background: '#29472f', color: '#fff', fontWeight: 600,
}}>
  Lihat semua notifikasi
  <ChevronRight size={18} aria-hidden="true" />
</Link></> :
              <><strong>Belum ada notifikasi baru</strong><span>Pembaruan {profile.role === 'worker' ? 'tugas Anda' : profile.role === 'admin' ? 'pekerjaan tim' : 'usaha Anda'} akan muncul di sini.</span></>}
            <button type="button" onClick={closePanel}>Tutup</button>
          </div></details>
          <details name="header-panel"><summary aria-label={'Buka profil ' + profile.label}><RoleIcon size={21} strokeWidth={1.9} aria-hidden="true" /></summary><div className="header-panel" data-role={profile.role}>
            <strong>{profile.demo ? 'Profil demo' : 'Profil akun'}</strong>
            <section className="header-identity"><RoleAvatar role={profile.role} size={40} /><span><b>{workspace.data?.setup.name}</b><small>{profile.role === 'owner' && data?.setup.owner || profile.name} · {profile.role === 'owner' && workspace.data?.setup.mode === 'solo' ? 'Pemilik · Mandiri' : profile.role === 'admin' && profile.permissions.includes('finance') && profile.permissions.includes('tools') ? 'Admin lengkap' : profile.label}</small></span></section>
            {profile.role !== 'admin' && <Link to="/usaha/profil" viewTransition><img src={profileGlyph} alt="" />{profile.role === 'worker' ? 'Lihat profil' : 'Profil dan keamanan'}</Link>}
            <Link className="panel-logout" to="/keluar" viewTransition><img src={exitGlyph} alt="" />Keluar</Link>
            <button type="button" onClick={closePanel}>Tutup</button>
          </div></details>
        </div>
      </header>
      <main key={location.pathname} className="workspace-main" data-page={location.pathname.split('/')[2]} id="konten-utama"><Outlet /></main>
    </div>
  );
}

export function Permission({ name, children }) {
  const profile = useSession((state) => state.profile);
  return profile?.permissions.includes(name) ? children : <Navigate to="/usaha" replace />;
}

export function WorkspaceProfile() {
  const profile = useSession((state) => state.profile);
  const workspace = useWorkspace();
  const setup = workspace.data?.setup;
  if (profile.role === 'owner') return <OwnerProfile />;
  const activeTasks = (workspace.data?.tasks ?? []).filter((task) => task.assignee === profile.name && task.status !== 'Selesai' && task.status !== 'Dibatalkan').length;
  return <><h1>{profileTitle[profile.role]}</h1>
    <section className="workspace-card profile-hero-card">
      <RoleAvatar role={profile.role} size={56} />
      <div className="profile-hero-meta">
          <div className="profile-name-row">
          <h2>{profile.name}</h2>
          <span className="profile-role-pill">{profile.label}</span>
        </div>
        <p>{setup?.name} · Jam kerja {setup?.opens}–{setup?.closes} WIB</p>
        <p>{activeTasks} tugas aktif hari ini</p>
      </div>
    </section>
    <div className="workspace-actions">
      <Link className="action action--primary" to="/usaha/tugas" viewTransition>Buka tugas saya</Link>
      <Link className="action action--outline" to="/usaha/kendala" viewTransition>Laporkan kendala</Link>
    </div></>;
}

export function ConfirmLogout() {
  const client = useQueryClient();
  const [message,setMessage] = useState('');
  const end = useSession((state) => state.end);
  const profile = useSession((state) => state.profile);
  const navigate = useNavigate();
  if (!profile) return <Navigate to="/masuk" replace />;
  return <main className="logout-screen"><LogoutMobileArt /><LogoutDesktopArt />
    <section className="logout-card"><BrandLink />
      <div className="logout-identity">
        <RoleAvatar role={profile.role} size={38} />
        <div>
          <strong>{profile.name}</strong>
          <small>{profile.demo ? 'Mode demo · ' : ''}{profile.label}</small>
        </div>
      </div>
      <h1>Keluar dari akun?</h1>
      <p>{profile.demo ? 'Perubahan di tab demo ini akan dihapus saat keluar.' : 'Kamu bisa masuk kembali menggunakan akun yang sama. Data yang sudah disimpan tetap tersedia.'}</p>
      <button className="action action--rust" onClick={async () => {
        if (profile.businessId) {
          try {
            const auth = await authClient();
            const { error } = await auth.signOut({scope:'local'});
            if (error) throw error;
          } catch (error) { setMessage(authError(error)); return; }
        }
        end();
        client.clear();
        navigate('/masuk', { replace: true, viewTransition: true });
      }}>Ya, keluar</button>
      {message && <p role="alert">{message}</p>}
      <button className="action action--outline" onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/usaha', { replace: true, viewTransition: true })}>Tetap di sini</button>
    </section></main>;
}

export function Dashboard() {
  const profile = useSession((state) => state.profile);
  const { data, isError, isPending } = useWorkspace();
  if (isPending) return <p role="status">Memuat beranda…</p>;
  if (isError) return <p role="alert">Beranda belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  const today = dateInJakarta();
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
  const greeting = profile.role === 'worker' ? 'bekerja' : hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 19 ? 'sore' : 'malam';
  const capacity = capacityForDay(data, today);
  const simple = profile.role === 'owner' && (data.setup.dashboardMode === 'simple' || (data.setup.mode === 'solo' && data.setup.dashboardMode !== 'full'));
  const team = profile.role !== 'owner';
  const title = 'Selamat ' + greeting + ', ' + (profile.role === 'owner' && data.setup.owner || profile.name) + '.';
  return (
    <>
      <div className={simple || team ? 'role-title' : 'home-heading'}>
        <h1>{simple ? 'Hari ini di dapur' : title}</h1>
      </div>
      {team ? <>
        {profile.role==='admin'&&<Attention data={data} profile={profile} today={today}/>}
        <TeamHome data={data} capacity={capacity} profile={profile} today={today}/>
      </> : <>
        <HomeSummary data={data} capacity={capacity} today={today} profile={profile}/>
        {simple&&<SimpleHome data={data}/>}
      </>}
    </>
  );
}
