import { FeaturePhoto } from './FeaturePhoto.jsx';
import editorial from '../../assets/page2/pesanan-mobile.webp';
import editorialWide from '../../assets/page2/pesanan-desktop.webp';
import eventMeal from '../../assets/page2/pesanan-khusus-mobile.webp';
import eventMealWide from '../../assets/page2/pesanan-khusus-desktop.webp';
import meal from '../../assets/page2/pesanan-harian-mobile.webp';
import mealWide from '../../assets/page2/pesanan-harian-desktop.webp';
import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MenuPhoto } from './MenuPhoto.jsx';
import { BulkOffers } from './BulkOffers.jsx';
import { OrderRevision } from './OrderRevision.jsx';
import { OrderReview } from './OrderReview.jsx';
import { rupiah } from './calculations.js';

export function OrdersPage({ data, profile, createForm, cancel, error }) {
  const [search,setSearch] = useState('');
  const [kind,setKind] = useState('Semua');
  const [params] = useSearchParams();
  const typeDialog = useRef(null);
  const editor = useRef(null);
  const [initialKind, setInitialKind] = useState(params.has('baru') ? 'Khusus' : null);
  function chooseKind(value) {
    setInitialKind(value);
    typeDialog.current.close();
    editor.current.open = true;
    requestAnimationFrame(() => editor.current?.querySelector('input')?.focus());
  }
  const [selected,setSelected] = useState(params.get('pilih'));
  const customer = (order) => data.customers.find((row) => row.id === order.customerId)?.name || order.name;
  const rows = data.orders.filter((row) => (kind === 'Semua' || (row.kind || 'Khusus') === kind) &&
    (customer(row) + ' ' + row.name).toLocaleLowerCase('id').includes(search.trim().toLocaleLowerCase('id')));
  return <div className="orders-page">
    <div className="orders-header">
      <div><h1>Pesanan</h1><p>Pesanan harian dan acara di {data.setup.name}.</p></div>
      <Link className="orders-calendar" to="/usaha/jadwal">Kalender pesanan</Link>
    </div>
    <div className="orders-columns"><section className="orders-index">
      <label className="orders-search">
        <input type="search" aria-label="Cari pesanan berdasarkan pelanggan" placeholder=" " value={search} onChange={(e) => setSearch(e.target.value)} />
        <span aria-hidden="true">Cari pesanan berdasarkan pelanggan</span>
      </label>
      <div className="order-filters">{['Semua','Harian','Khusus'].map((name) => <button type="button" key={name} aria-pressed={kind === name} onClick={() => setKind(name)}>{name}</button>)}</div>
      <ul className="workspace-list">{rows.map((order) => {
        const menu = data.menus.find((row) => row.id === order.menuId);
        return <li key={order.id}><button className="order-line" aria-expanded={selected === order.id} onClick={() => setSelected(selected === order.id ? null : order.id)}>
          {menu?.photo ? <MenuPhoto menu={menu} /> : <FeaturePhoto mobile={order.kind === 'Harian' ? meal : eventMeal} desktop={order.kind === 'Harian' ? mealWide : eventMealWide} />}
          <span><b>{customer(order)}</b><span>{order.portions} porsi · {menu?.name || order.name}</span><small>{order.due}</small><strong>{order.status}</strong></span>
          {Number.isFinite(order.invoice ?? menu?.price) && <b>{rupiah(order.invoice ?? menu.price * order.portions)}</b>}
        </button>
        {selected === order.id && <div className="workspace-card"><h2>{order.name}</h2><span>{order.portions} porsi</span>
          <OrderRevision workspace={data} order={order} />
          {profile.permissions.includes('finance') && <OrderReview data={data} order={order} />}
          {!profile.permissions.includes('finance') && profile.permissions.includes('confirm') && order.status==='Ditawarkan' &&
            <BulkOffers orders={[order]} single />}
          {order.status === 'Draf' && <button className="action action--outline" onClick={() => cancel(order)}>Batalkan pesanan</button>}
        </div>}</li>;
      })}</ul>{!rows.length && <p>Belum ada pesanan yang sesuai.</p>}
    </section><aside><section className="orders-entry"><h2>Catat pesanan</h2>
      <details ref={editor} open={params.has('baru') || undefined}>
        <summary onClick={event => {
          if (initialKind || params.has('baru')) return;
          event.preventDefault();
          typeDialog.current.showModal();
        }}>Pesanan baru</summary>
        {(initialKind || params.has('baru')) && createForm(initialKind || 'Khusus')}
      </details>
      <dialog ref={typeDialog} aria-labelledby="order-kind-title" className="order-kind-sheet"
        onClick={event => { if (event.target === typeDialog.current) typeDialog.current.close(); }}>
        <div>
          <h2 id="order-kind-title">Catat pesanan</h2>
          <p>Pilih jenis pesanan yang akan dicatat.</p>
          <button type="button" className="action action--primary" onClick={() => chooseKind('Harian')}>Pesanan harian</button>
          <button type="button" className="action" onClick={() => chooseKind('Khusus')}>Pesanan khusus</button>
          <button type="button" aria-label="Tutup pilihan" className="order-kind-close" onClick={() => typeDialog.current.close()}>×</button>
        </div>
      </dialog>
      <Link to="/usaha/pesan-whatsapp">Dari WhatsApp<small>Tempel pesan pelanggan.</small></Link>
      <Link to="/usaha/pelanggan">Pelanggan</Link>
      {profile.permissions.includes('confirm') && <BulkOffers orders={data.orders} />}
    </section>
    <section className="order-editorial"><span><b>Pesanan lebih tertata</b><small>Catat dan periksa kebutuhan pelanggan.</small></span><FeaturePhoto mobile={editorial} desktop={editorialWide} /></section></aside></div>
    {error && <p role="alert">Perubahan belum tersimpan.</p>}
  </div>;
}
