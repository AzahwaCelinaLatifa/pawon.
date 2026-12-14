import { lazy, Suspense } from 'react';
import { Fulfillment } from '../features/workspace/Fulfillment.jsx';
import { Help, Accessibility } from '../features/workspace/Help.jsx';
import { AccountSession, VerifyAccount } from '../features/auth/AccountSession.jsx';
import { createRoot } from 'react-dom/client';
import { ResumeBusiness } from '../features/auth/ResumeBusiness.jsx';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/lora/600.css';
import '../styles/global.css';
import '../styles/workspace.css';
import { ActionLink, BrandLink } from '../components/ui/PublicControls.jsx';
import { InvitePage, RecoveryPage } from '../features/auth/AccountHelp.jsx';
import { AuthPage } from '../features/auth/AuthPage.jsx';
import { Guide, Welcome } from '../features/welcome/Welcome.jsx';
import { Mode, BusinessMenu } from '../features/workspace/BusinessSettings.jsx';
import { Settings } from '../features/workspace/Settings.jsx';
import { DemoPicker, Setup } from '../features/workspace/Setup.jsx';
import { ConfirmLogout, Dashboard, Permission, WorkspaceLayout, WorkspaceProfile } from '../features/workspace/Layout.jsx';
import { DailyMenu, ShoppingList } from '../features/workspace/Daily.jsx';
import { KitchenTool } from '../features/workspace/KitchenTool.jsx';
import { OrderMessage } from '../features/workspace/OrderMessage.jsx';
import { Records, Schedule } from '../features/workspace/Records.jsx';
import { MenuBank } from '../features/workspace/MenuBank.jsx';
import { Hub, Overview } from '../features/workspace/Overview.jsx';

function MissingPage() {
  return (
    <main className="auth-panel">
      <BrandLink />
      <h1>Halaman tidak ditemukan</h1>
      <ActionLink to="/">Kembali ke beranda PAWON</ActionLink>
    </main>
  );
}

const records = [
  ['pesanan', 'orders', 'orders'], ['pelanggan', 'customers', 'orders'],
  ['stok', 'ingredients', 'kitchen'], ['tugas', 'tasks'], ['kendala', 'issues'],
  ['keuangan', 'payments', 'finance'],
  ['anggota', 'team', 'team'],
];

const tools = [['kalkulator', 'calculator', 'tools'], ['kapasitas', 'capacity', 'tools'], ['kelayakan', 'decision', 'tools'], ['harga', 'pricing', 'finance'], ['simulasi', 'scenarios', 'tools']];
const Analytics = lazy(() => import('../features/workspace/Analytics.jsx'));
const client = new QueryClient();

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <ResumeBusiness>
    <BrowserRouter>
      <Routes>
        <Route index element={<Welcome />} />
        <Route path="panduan/:step" element={<Guide />} />
        <Route path="masuk" element={<AuthPage key="login" mode="login" />} />
        <Route path="daftar" element={<AuthPage key="register" mode="register" />} />
        <Route path="lupa-kata-sandi" element={<RecoveryPage />} />
        <Route path="undangan" element={<InvitePage />} />
        <Route path="akun" element={<AccountSession />} />
        <Route path="akun/sandi" element={<AccountSession reset />} />
        <Route path="akun/verifikasi" element={<VerifyAccount />} />
        <Route path="demo" element={<DemoPicker />} />
        <Route path="usaha/onboarding" element={<Setup />} />
        <Route path="ruang-usaha" element={<AccountSession />} />
        <Route path="keluar" element={<ConfirmLogout />} />
        <Route path="usaha" element={<WorkspaceLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="profil" element={<WorkspaceProfile />} />
          <Route path="dapur" element={<Permission name="kitchen"><Hub type="kitchen" /></Permission>} />
          <Route path="lainnya" element={<BusinessMenu />} />
          <Route path="mandiri" element={<Permission name="settings"><Mode solo /></Permission>} />
          <Route path="tim" element={<Permission name="settings"><Mode /></Permission>} />
          <Route path="pengaturan" element={<Settings />} />
          <Route path="bantuan" element={<Help />} />
          <Route path="aksesibilitas" element={<Accessibility />} />
          <Route path="menu" element={<Permission name="kitchen"><MenuBank /></Permission>} />
          <Route path="menu/baru" element={<Permission name="kitchen"><MenuBank view="new" /></Permission>} />
          <Route path="menu/resep/:menuId?/:stage?" element={<Permission name="kitchen"><MenuBank view="recipes" /></Permission>} />
          <Route path="jadwal" element={<Schedule />} />
          <Route path="pengiriman" element={<Permission name="kitchen"><Fulfillment /></Permission>} />
          <Route path="menu-harian" element={<Permission name="kitchen"><DailyMenu /></Permission>} />
          <Route path="belanja" element={<Permission name="kitchen"><ShoppingList /></Permission>} />
          <Route path="pesan-whatsapp" element={<Permission name="orders"><OrderMessage /></Permission>} />
          <Route path="notifikasi" element={<Overview type="alerts" />} />
          <Route path="analisis" element={<Permission name="finance"><Suspense fallback={<p role="status">Memuat analisis…</p>}><Analytics /></Suspense></Permission>} />
          {records.map(([path, collection, permission]) => <Route key={path} path={path} element={permission ? <Permission name={permission}><Records collection={collection} /></Permission> : <Records collection={collection} />} />)}
          {tools.map(([path, type, permission]) => <Route key={path} path={path} element={<Permission name={permission}><KitchenTool type={type} /></Permission>} />)}
        </Route>
        <Route path="*" element={<MissingPage />} />
      </Routes>
    </BrowserRouter>
    </ResumeBusiness>
  </QueryClientProvider>,
);






