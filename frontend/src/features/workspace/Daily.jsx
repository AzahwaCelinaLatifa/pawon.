import { MenuPhoto } from './MenuPhoto.jsx';
import { FeaturePhoto } from './FeaturePhoto.jsx';
import { useSession } from '../../stores/session.js';
import dailyMeal from '../../assets/page2/harian-ayam-mobile.webp';
import dailyMealWide from '../../assets/page2/harian-ayam-desktop.webp';
import { Link, useSearchParams } from 'react-router';
import { orderRecipe } from './orderRecipe.js';
import { Purchases } from './Purchases.jsx';
import { useState } from 'react';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { dateInJakarta } from '../../services/workspace.js';
import { calculateIngredients, scaleRecipe, rupiah } from './calculations.js';

const shoppingStyles = `
.shopping-page { grid-column: 1 / -1; justify-self: stretch; width: 100%; min-width: 0; container-type: inline-size; display: grid; gap: 16px; align-content: start; }
.shopping-page h1, .shopping-page h2, .shopping-page p { margin: 0; }
.shopping-intro { display: grid; gap: 6px; }
.shopping-intro p { max-width: 68ch; color: var(--muted); }
.shopping-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.shopping-col { display: grid; gap: 14px; min-width: 0; align-content: start; }
.shopping-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid var(--edge); }
.shopping-page .shopping-head h2 { font-family: inherit; font-size: 18px; }
.shopping-page .shopping-head .form-field { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0; width: auto; }
.shopping-page .shopping-head input { width: 180px; }
.shopping-rows { list-style: none; margin: 0; padding: 0; }
.shopping-rows li { border-top: 1px solid var(--edge); }
.shopping-rows label { display: flex; align-items: center; gap: 12px; padding: 12px 0; cursor: pointer; }
.shopping-rows input { width: 20px; height: 20px; flex: none; accent-color: var(--green); }
.shopping-item { flex: 1; display: grid; gap: 2px; min-width: 0; }
.shopping-item small { font-size: 14px; color: var(--muted); }
.shopping-rows label:has(input:checked) .shopping-item { text-decoration: line-through; opacity: .55; }
.shopping-total { display: flex; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 12px; background: #eef3e7; }
.shopping-empty { display: grid; gap: 2px; padding: 14px 16px; border-radius: 12px; background: #eef3e7; }
.shopping-empty span, .shopping-page .shopping-help { color: var(--muted); font-size: 14px; }
.shopping-page .shopping-link { width: fit-content; padding-inline: 18px; }
@container (min-width: 760px) {
  .shopping-grid { grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr); gap: 20px; }
}
`;

export function DailyMenu() {
  const { data, isError } = useWorkspace();
  const businessId = useSession(state => state.profile?.businessId);
  const update = useWorkspaceUpdate();
  const [params] = useSearchParams();
  const canEdit=useSession(s=>s.profile.permissions.includes('menu'));
  const finance=useSession(s=>s.profile.permissions.includes('finance'));
  const [date,setDate]=useState(params.get('tanggal')||dateInJakarta());
  const [component, setComponent] = useState('');
  const [sourceDate, setSourceDate] = useState('');
  const [message, setMessage] = useState('');
  if (isError) return <p role="alert">Menu harian belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat menu harian…</p>;
  const items = data.dailyMenus?.[date] ?? [];

  function save(transform) {
    update.command('daily', { date, items:transform(items) }, (workspace) => {
      const dailyMenus = workspace.dailyMenus ?? {};
      return { ...workspace, dailyMenus: { ...dailyMenus, [date]: transform(dailyMenus[date] ?? []) } };
    });
  }

  return <>
    <h1>Menu harian</h1>
    <section className="workspace-card daily-summary">
      <h2>{date === dateInJakarta() ? 'Pilihan menu hari ini' : 'Pilihan menu'}</h2>
      {items.length ? <ul className="workspace-list daily-choices">{items.map(({ id, name, menuId }) => {
        const menu = data.menus.find(entry => entry.id === menuId);
        return <li key={id}>
          {menu?.photo && <MenuPhoto menu={menu} />}
          {!menu?.photo && !businessId && menu?.id === 'ayam' && <FeaturePhoto mobile={dailyMeal} desktop={dailyMealWide} />}
          <div><strong>{name}</strong>
            {finance&&Number.isFinite(menu?.price) && <p>{rupiah(menu.price)} per {menu.unit||'porsi'}</p>}
          </div>
          {canEdit && <button type="button" disabled={update.isPending} onClick={() => {
            if (window.confirm('Hapus pilihan menu ini?')) save(current => current.filter(item => item.id !== id));
          }}>Hapus komponen</button>}
        </li>;
      })}</ul> : <p>Belum ada menu untuk tanggal ini.</p>}
      <p>Menu bisa berupa paket atau makanan satuan, dan dapat berubah setiap hari.</p>
      {!canEdit && <label className="form-field">Tanggal menu<input type="date" value={date} onChange={event=>setDate(event.target.value)} /></label>}
      {canEdit && <details className="daily-editor" open={params.has('menu') || undefined}>
        <summary>Atur menu</summary>
        <div className="workspace-form">
          <label className="form-field">Tanggal menu<input type="date" value={date} required onChange={(event) => setDate(event.target.value)} /></label>
          <form className="workspace-form workspace-card" onSubmit={(event) => {
            event.preventDefault();
            const name = component.trim();
            if (!date || !name) return;
            save((current) => [...current, { id: crypto.randomUUID(), name }]);
            setComponent('');
          }}>
            <label className="form-field">Komponen menu<input aria-label="Komponen menu" value={component} placeholder="Contoh: Nasi uduk, ayam goreng, orek tempe" required onChange={(event) => setComponent(event.target.value)} /><span className="form-hint">Tulis nama lauk, paket, atau makanan satuan.</span></label>
            <button className="action action--primary" type="submit" disabled={!date || update.isPending}>Tambah komponen</button>
          </form>
          <form className="workspace-form workspace-card" onSubmit={(event) => {
            event.preventDefault();
            const menuId = new FormData(event.currentTarget).get('menuId');
            const menu = data.menus.find(({ id }) => id === menuId);
            if (!menu || !date) return;
            save((current) => [...current, { id: crypto.randomUUID(), name: menu.name, menuId }]);
          }}>
            <label className="form-field">Pilih dari daftar menu<select name="menuId" defaultValue={params.get('menu') ?? ''} required><option value="">Pilih menu</option>{data.menus.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
            <button className="action action--outline" disabled={!date || update.isPending}>Tambahkan dari daftar menu</button>
          </form>
          <div className="workspace-card workspace-form">
            <label className="form-field">Salin dari tanggal<select value={sourceDate} onChange={(event) => setSourceDate(event.target.value)}><option value="">Pilih tanggal</option>{Object.keys(data.dailyMenus ?? {}).filter((day) => day !== date && data.dailyMenus[day].length).sort().reverse().map((day) => <option key={day}>{day}</option>)}</select></label>
            <button className="action action--outline" disabled={!sourceDate || !date || sourceDate === date || update.isPending} onClick={() => save((current) => [...current, ...data.dailyMenus[sourceDate].map((item) => ({ ...item, id: crypto.randomUUID() }))])}>Salin menu sebelumnya</button>
          </div>
        </div>
      </details>}
      {update.isError && <p role="alert">Menu harian belum tersimpan. Periksa koneksi, lalu coba lagi.</p>}
    </section>
    <section className="workspace-card daily-orders">
      <h2>{date === dateInJakarta() ? 'Pemesanan hari ini' : 'Pemesanan'}</h2>
      <p>Batas pesanan <b>{data.setup.dailyCutoff || 'Belum diatur'}</b></p>
      <p>Cadangan <b>{data.setup.dailyReserve == null ? 'Belum diatur' : data.setup.dailyReserve + ' '+(data.setup.unit||'porsi')}</b></p>
      <button className="action action--primary" disabled={!items.length} onClick={async () => {
        try {
          await navigator.clipboard.writeText(['Menu harian ' + date, ...items.map(({ name }) => '• ' + name)].join('\n'));
          setMessage('Daftar menu disalin untuk WhatsApp.');
        } catch { setMessage('Daftar menu belum dapat disalin.'); }
      }}>Salin daftar untuk WhatsApp</button>
      {message && <p role="status">{message}</p>}
    </section>
  </>;
}

export function ShoppingList() {
  const { data, isError } = useWorkspace();
  const [query]=useSearchParams();
  const canPay=useSession(s=>s.profile.permissions.includes('finance'));
  const [date,setDate]=useState(query.get('tanggal')||dateInJakarta());
  if (isError) return <p role="alert">Daftar belanja belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat daftar belanja…</p>;
  const orders = data.orders.filter((order) => ['Draf', 'Ditawarkan'].includes(order.status) && (order.offer?.plan?.start?.slice(0,10)||order.due) === date);
  const ingredients = orders.flatMap((order) => {
    const menu = data.menus.find(({ id }) => id === order.menuId);
    return menu ? scaleRecipe(orderRecipe(menu, order), order.portions) : [];
  });
  const { rows } = calculateIngredients({ ingredients }, data.ingredients, 1);
  const missing = rows.filter((row) => row.missing === null || row.missing > 0);
  const showTotal = canPay && missing.every(row => row.price != null && row.missing != null);
  let empty = ['Stok bahan cukup', 'Tidak perlu belanja untuk pesanan di tanggal ini.'];
  if (!orders.length) empty = ['Belum ada draf atau penawaran', 'Tidak ada pesanan yang dihitung untuk tanggal ini.'];
  else if (!rows.length) empty = ['Kebutuhan belum bisa dihitung', 'Periksa menu dan resep bahan pada pesanan di tanggal ini.'];
  return <div className="shopping-page">
    <style>{shoppingStyles}</style>
    <div className="shopping-intro">
      <h1>Daftar belanja</h1>
      <p>Daftar ini menghitung bahan untuk draf dan penawaran. Pesanan yang dikonfirmasi tidak dihitung.</p>
    </div>
    <div className="shopping-grid">
      <div className="shopping-col">
        <section className="workspace-card shopping-col">
          <div className="shopping-head">
            <h2>Perkiraan belanja</h2>
            <label className="form-field">Tanggal kebutuhan<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
          </div>
          {missing.length ? <>
            <p className="shopping-help">Centang bahan yang sudah dibeli. Centang hanya penanda sementara dan tidak mengubah stok.</p>
            <ul className="shopping-rows" key={date}>
              {missing.map(row => <li key={row.id}><label>
                <input type="checkbox" />
                <span className="shopping-item"><strong>{row.name}</strong>
                  <small>{row.missing === null ? 'Periksa bahan dan stok' : row.missing + ' ' + row.unit + ' perlu dibeli'}</small>
                </span>
                {canPay&&row.price != null && row.missing != null && <strong>{rupiah(row.price * row.missing)}</strong>}
              </label></li>)}
            </ul>
            {showTotal && <div className="shopping-total"><span>Total perkiraan</span>
              <strong>{rupiah(missing.reduce((sum, row) => sum + row.price * row.missing, 0))}</strong></div>}
          </> : <div className="shopping-empty" role="status">
            <strong>{empty[0]}</strong>
            <span>{empty[1]}</span>
          </div>}
          <Link className="action action--outline shopping-link" to="/usaha/stok">Lihat persediaan</Link>
        </section>
      </div>
      <div className="shopping-col">
        <Purchases workspace={data} />
      </div>
    </div>
  </div>;
}