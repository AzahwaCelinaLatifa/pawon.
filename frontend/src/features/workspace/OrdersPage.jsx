import {orderUnit} from './product.js';
import {QuickCheck} from './CheckPanel.jsx';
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

export function OrdersPage({ data, draftId, profile, createForm, cancel, error }) {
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
  const detail = data.orders.find((row) => row.id === selected);
  const detailMenu = detail && data.menus.find((row) => row.id === detail.menuId);

  return <div className="orders-page">
    <div className="orders-header">
      <div><h1>Catat Pesanan</h1></div>
      <Link className="orders-calendar" to="/usaha/jadwal">Kalender pesanan</Link>
    </div>
    <div className={'orders-columns'+(params.has('baru')?' order-quick':'')}><section className="orders-index">
            <div className="orders-toolbar">
        <label className="orders-search">
          <input type="search" aria-label="Cari pesanan berdasarkan pelanggan" placeholder=" " value={search} onChange={(e) => setSearch(e.target.value)} />
          <span aria-hidden="true">Cari pelanggan</span>
        </label>
        <select className="order-kind-filter" aria-label="Jenis pesanan" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="Semua">Semua jenis</option>
          <option value="Harian">Harian</option>
          <option value="Khusus">Khusus</option>
        </select>
      </div>
      <ul className="workspace-list">{rows.map((order) => {
        const menu = data.menus.find((row) => row.id === order.menuId);
        return <li key={order.id}><button type="button" className="order-line" aria-haspopup="dialog" onClick={() => setSelected(order.id)}>
          {menu?.photo ? <MenuPhoto menu={menu} /> : <FeaturePhoto mobile={order.kind === 'Harian' ? meal : eventMeal} desktop={order.kind === 'Harian' ? mealWide : eventMealWide} />}
          <span><b>{customer(order)}</b><span>{order.portions} {orderUnit(data,order)} · {menu?.name || order.name}</span><small>{order.due}</small>{order.status !== 'Draf' && <strong>{order.status}</strong>}</span>
          {profile.permissions.includes('finance')&&Number.isFinite(order.invoice ?? menu?.price) && <b>{rupiah(order.invoice ?? menu.price * order.portions)}</b>}
        </button></li>;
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
          <p>Pilih jenis pesanan.</p>
          <button type="button" className="action action--primary" onClick={() => chooseKind('Harian')}>Pesanan harian</button>
          <button type="button" className="action" onClick={() => chooseKind('Khusus')}>Pesanan khusus</button>
          <button type="button" aria-label="Tutup pilihan" className="order-kind-close" onClick={() => typeDialog.current.close()}>×</button>
        </div>
      </dialog>
      {draftId&&<div className="check-note" role="status">Pesanan tersimpan sebagai draf.
        {profile.permissions.includes('finance')&&profile.permissions.includes('tools')?
          <Link to={'/usaha/kelayakan?pesanan='+draftId}>Periksa dan buat penawaran</Link>:
          <button type="button" className="action action--soft" onClick={()=>{setSelected(draftId);setKind('Semua');setSearch('');editor.current.open=false;}}>Buka draf</button>}
      </div>}
      <Link to="/usaha/pesan-whatsapp">Dari WhatsApp<small>Tempel pesan untuk membuat draf.</small></Link>
      <Link to="/usaha/pelanggan">Pelanggan</Link>
      {profile.permissions.includes('confirm') && <BulkOffers data={data} orders={data.orders} />}
    </section>
    <section className="order-editorial"><span><b>Pesanan lebih tertata</b><small>Catat pesanan dan periksa kesiapan dapur.</small></span><FeaturePhoto mobile={editorial} desktop={editorialWide} /></section></aside></div>

    {detail && <dialog key={detail.id} className="order-detail-sheet" aria-labelledby="order-detail-title"
      ref={(el) => { if (el && !el.open) el.showModal(); }}
      onClose={() => setSelected(null)}
      onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      <div>
        <header>
          <h2 id="order-detail-title">{detail.name}</h2>
          <button type="button" aria-label="Tutup detail" onClick={() => setSelected(null)}>×</button>
        </header>
        <span>{detail.portions} {orderUnit(data,detail)} · {detailMenu?.name || detail.name}</span>
        <p>{detail.handover||data.setup.handover||'Antar'}</p>
        {detail.status==='Draf'&&<QuickCheck data={data} order={detail} finance={profile.permissions.includes('finance')}/>}
        {['Draf','Ditawarkan'].includes(detail.status)&&profile.permissions.includes('tools')&&<Link className="action action--soft" to={'/usaha/kelayakan?pesanan='+detail.id}>Lihat hasil pemeriksaan</Link>}
        <Link className="action action--outline" onClick={()=>{setSelected(null);setInitialKind(detail.kind||'Khusus');editor.current.open=true;requestAnimationFrame(()=>editor.current?.scrollIntoView());}} to={'/usaha/pesanan?baru=1&salin='+detail.id}>Salin ke pesanan baru</Link>
        <OrderRevision workspace={data} order={detail} />
        {profile.permissions.includes('finance') && <OrderReview data={data} order={detail} />}
        {!profile.permissions.includes('finance') && profile.permissions.includes('confirm') && detail.status==='Ditawarkan' &&
          <BulkOffers data={data} orders={[detail]} single />}
        {detail.status === 'Draf' && <button type="button" className="action action--outline action--danger" onClick={() => {setSelected(null);cancel(detail);}}>Batalkan pesanan</button>}
        {error && <p role="alert">Perubahan belum tersimpan. Periksa koneksi, lalu coba lagi.</p>}
      </div>
    </dialog>}

    {error && <p role="alert">Perubahan belum tersimpan. Periksa koneksi, lalu coba lagi.</p>}
  </div>;
}