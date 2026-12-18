import { orderUnit } from './product.js';
import { useState } from 'react';
import { useSession } from '../../stores/session.js';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { advanceFulfillment, deliveryGroups } from './fulfillment.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';
import { FeatureStory } from './FeatureStory.jsx';

const STYLES = `
.ff-toolbar { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.ff-toolbar input, .ff-toolbar select { font: inherit; padding: 10px 14px; border: 1px solid #dddfd5; border-radius: 12px; background: #fff; color: inherit; }
.ff-toolbar input { flex: 1; min-width: 180px; }
.ff-list { display: grid; gap: 8px; max-height: 420px; overflow-y: auto; }
.ff-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 16px; text-align: left; font: inherit; color: inherit; background: #f7f9f3; border: 1px solid #d5dccd; border-radius: 14px; cursor: pointer; }
.ff-item:hover { border-color: #3a5c39; }
.ff-info { display: grid; flex: 1; min-width: 0; }
.ff-badge { padding: 4px 12px; border-radius: 999px; font-size: .85em; font-weight: 700; background: #f4ead9; color: #7a5320; }
.ff-badge[data-stage="Dikemas"], .ff-badge[data-stage="Dikirim"] { background: #e3edf5; color: #24506f; }
.ff-badge[data-stage="Diserahkan"] { background: #e1eedc; color: #2f5a2c; }
.ff-dialog { width: min(600px, 94vw); max-height: 90vh; margin: auto; padding: 0; border: 0; border-radius: 20px; overflow-y: auto; background: #fff; color: #1f2a1f; }
.ff-dialog::backdrop { background: rgb(20 30 20 / .45); }
.ff-dialog > header { position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: #fff; border-bottom: 1px solid #e8e9e1; }
.ff-dialog > header button { width: 36px; height: 36px; border: 0; border-radius: 50%; background: #f4f2ea; font-size: 22px; cursor: pointer; }
.ff-body { padding: 20px; }
.ff-body > .workspace-card { margin: 0; padding: 0; border: 0; box-shadow: none; background: none; }
.ff-check { border: 1px solid #dddfd5; border-radius: 14px; padding: 12px 16px; }
.ff-check summary { cursor: pointer; font-weight: 700; }
.ff-check summary span { float: right; margin-left: auto; margin-right: 10px; font-weight: 400; opacity: .7; }
.ff-hint { margin: 8px 0; opacity: .75; }
.ff-row { display: grid; grid-template-columns: 2fr 1fr; gap: 8px; margin: 0 0 12px; padding: 12px; border: 1px solid #e8e9e1; border-radius: 12px; }
.ff-row input:not([type="checkbox"]) { width: 100%; min-width: 0; }
.ff-wide { grid-column: 1 / -1; }
.ff-tick { display: flex; align-items: center; gap: 8px; }
.ff-remove { justify-self: end; border: 0; background: none; color: #a4432c; font: inherit; cursor: pointer; }
`;

function Shipment({ workspace, order, profile, onApply, demoError }) {
  const update = useWorkspaceUpdate();
  const [rows, setRows] = useState([]);
  const [draftPacked, setDraftPacked] = useState(order.draftPacked ?? 0);
  const [deliveryAction, setDeliveryAction] = useState(null);
  const shipment = order.fulfillment ?? { stage: 'Persiapan' };
  const preparing = shipment.stage === 'Persiapan';
  const teamPacking = profile.role === 'admin' && preparing;
  const count = preparing ? draftPacked : shipment.packed;
  const validCount = Number.isSafeInteger(count) && count >= 0 && count <= order.portions;
  const percent = validCount && order.portions > 0 ? Math.round(count / order.portions * 100) : 0;
  const apply = (change, options) => {
    if (onApply) {
      if (onApply(change)) options?.onSuccess?.();
      return;
    }
    update.command('fulfillment', { id:order.id, change }, (current) => advanceFulfillment(current, order.id, profile, change), options);
  };
  const error = demoError || update.error?.message;
  const unit = orderUnit(workspace,order);
  const allocated = rows.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0);
  const edit = (rowId, field, value) => setRows(rows.map((row) => row.id === rowId ? { ...row, [field]: value } : row));
  const addRow = () => setRows([...rows, {
    id: crypto.randomUUID(),
    name: rows.length ? '' : workspace.customers.find(({ id }) => id === order.customerId)?.name ?? '',
    quantity: Math.max(order.portions - allocated, 0) || '',
    notes: '', checked: false,
  }]);
  return <section id={'kiriman-' + order.id} className="workspace-card">
    <h2>{order.name}</h2>
    <p>{workspace.customers.find(({ id }) => id === order.customerId)?.name} · {order.portions} {orderUnit(workspace,order)} · {order.due}</p>
    {order.notes && <p>{order.notes}</p>}
    <strong>{shipment.stage}</strong>
    {validCount && teamPacking && <div className="packing-progress team-packing" aria-live="polite">
      <strong>{count} dari {order.portions} {orderUnit(workspace,order)} siap</strong>
      <label>{orderUnit(workspace,order)} siap · {percent}%<progress value={count} max={order.portions} /></label>
    </div>}
    {validCount && !teamPacking && <div className="packing-progress" aria-live="polite">
      <span className="home-ring" style={{ '--used': percent + '%' }} aria-hidden="true"><b>{percent}%</b></span>
      <div><strong>{count} dari {order.portions} {orderUnit(workspace,order)} siap</strong>
        {preparing && <p>{count < order.portions ? 'Periksa sisa kemasan.' : 'Periksa kembali sebelum konfirmasi.'}</p>}
      </div>
    </div>}
    {preparing && <form className="workspace-form" onSubmit={(event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget));
      const entries = rows.map((row) => ({ ...row, quantity: Number(row.quantity) }));
      apply({ action: 'pack', ...values, packed: Number(values.packed), entries });
    }}>
      <label className="form-field">Jumlah kemasan siap<input name="packed" type="number" min="1" max={order.portions} required
        defaultValue={order.draftPacked} onChange={event => setDraftPacked(Number(event.target.value))} /></label>
      <ChoiceField label="Pemenuhan" name="method" defaultValue={order.handover||workspace.setup.handover||'Antar'} options={[
        { value:'Antar', label:'Antar' },
        { value:'Ambil sendiri', label:'Ambil sendiri' }, {value:'Sajikan',label:'Sajikan di tempat'},
      ]} required />
      <label className="form-field">Lokasi serah terima<input name="destination" placeholder="Wajib untuk antar" defaultValue={order.draftDestination} /></label>
      <details className="ff-check" onInvalidCapture={(event) => { event.currentTarget.open = true; }}>
        <summary>Checklist per penerima <span>{rows.length ? allocated + '/' + order.portions + ' ' + unit : 'Opsional'}</span></summary>
        <p className="ff-hint">{!rows.length ? 'Pakai jika pesanan dibagi ke beberapa penerima atau ruang.'
          : allocated === order.portions ? 'Jumlah sudah pas. Pastikan semua sudah dicentang.'
          : allocated < order.portions ? 'Masih kurang ' + (order.portions - allocated) + ' ' + unit + '.'
          : 'Kelebihan ' + (allocated - order.portions) + ' ' + unit + '.'}</p>
        {rows.map((row, index) => <fieldset className="ff-row" key={row.id}><legend>Penerima {index + 1}</legend>
          <label className="form-field">Nama<input required value={row.name} onChange={(e) => edit(row.id, 'name', e.target.value)} /></label>
          <label className="form-field">Jumlah<input type="number" min="1" required value={row.quantity} onChange={(e) => edit(row.id, 'quantity', e.target.value)} /></label>
          <label className="form-field ff-wide">Catatan<input placeholder="Variasi, diet, atau ruang" value={row.notes} onChange={(e) => edit(row.id, 'notes', e.target.value)} /></label>
          <label className="ff-tick"><input type="checkbox" required checked={row.checked} onChange={(e) => edit(row.id, 'checked', e.target.checked)} /> Isi dan label sudah diperiksa</label>
          <button type="button" className="ff-remove" onClick={() => setRows(rows.filter((item) => item.id !== row.id))}>Hapus</button>
        </fieldset>)}
        <button type="button" className="action action--outline" onClick={addRow}>Tambah penerima</button>
      </details>
      <button className="action action--primary" disabled={update.isPending}>Konfirmasi pengemasan</button>
    </form>}
    {shipment.destination && <p>{shipment.method} · {shipment.destination}</p>}{shipment.entries?.map((line) => <p key={line.id}>{line.name} · {line.quantity} {orderUnit(workspace,order)} {line.notes && '· ' + line.notes}</p>)}
    {shipment.stage === 'Dikemas' && shipment.method === 'Antar' && <button className="action action--primary" onClick={() => apply({ action: 'depart' })} disabled={update.isPending}>Catat keberangkatan</button>}
    {shipment.stage === 'Dikirim' && !shipment.openIssue && <section className="workspace-card">
      <h3>Konfirmasi pengiriman</h3>
      <div className="workspace-grid" role="group" aria-label="Kondisi pesanan saat diterima">
        <button type="button" className="action action--outline" aria-pressed={deliveryAction === 'receive'}
          onClick={() => setDeliveryAction('receive')}>Diterima lengkap</button>
        <button type="button" className="action action--outline" aria-pressed={deliveryAction === 'issue'}
          onClick={() => setDeliveryAction('issue')}>Terlambat atau jumlahnya kurang</button>
      </div>
      {deliveryAction === 'issue' && <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        apply({ action: 'issue', ...Object.fromEntries(new FormData(event.currentTarget)) }, {
          onSuccess: () => setDeliveryAction(null),
        });
      }}>
        <label className="form-field">Masalah<input name="detail" required /></label>
        <label className="form-field">Tindak lanjut<input name="followUp" required /></label>
        <button disabled={update.isPending} className="action action--outline">Simpan laporan</button>
      </form>}
      {deliveryAction === 'receive' && <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        apply({ action: 'receive', recipient: new FormData(event.currentTarget).get('recipient') }, {
          onSuccess: () => setDeliveryAction(null),
        });
      }}>
        <label className="form-field">Nama penerima<input required name="recipient" /></label>
        <button className="action action--primary" disabled={update.isPending}>Catat serah terima</button>
      </form>}
    </section>}
    {shipment.stage === 'Dikirim' && shipment.openIssue && <details className="workspace-card">
      <summary>Masalah pengiriman · perlu tindak lanjut</summary>
      <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        apply({ action: 'resolve', ...Object.fromEntries(new FormData(event.currentTarget)) });
      }}>
        <p>{shipment.openIssue.detail} · {shipment.openIssue.followUp}</p>
        <label className="form-field">Hasil tindak lanjut<input name="resolution" required /></label>
        <button disabled={update.isPending} className="action action--outline">Selesaikan masalah</button>
      </form>
    </details>}
    {!shipment.openIssue && shipment.stage === 'Dikemas' && shipment.method !== 'Antar' && <form className="workspace-form" onSubmit={(event) => {
      event.preventDefault();
      apply({ action: 'receive', recipient: new FormData(event.currentTarget).get('recipient') });
    }}>
      <label className="form-field">Nama penerima<input required name="recipient" /></label>
      <button className="action action--primary" disabled={update.isPending}>Catat serah terima</button>
    </form>}
    {shipment.recipient && <p>Diterima oleh {shipment.recipient}</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

function ShipmentList({ workspace, orders, profile, onApply, demoError, onSelect }) {
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const stageOf = (order) => order.fulfillment?.stage ?? 'Persiapan';
  const customerName = (order) => workspace.customers.find(({ id }) => id === order.customerId)?.name ?? '';
  const selected = orders.find((order) => order.id === selectedId);
  const shown = orders.filter((order) => (customerName(order) + ' ' + order.name).toLowerCase().includes(query.toLowerCase()) && (!stage || stageOf(order) === stage));
  const open = (id) => { onSelect?.(); setSelectedId(id); };

  return <>
    <style>{STYLES}</style>
    {deliveryGroups(orders).map((group) => <section className="workspace-card" key={group.key}>
      <h2>Tujuan pengiriman</h2><p>{group.deadline.replace('T', ' · ')} WIB</p><h3>{group.destination}</h3>
      {group.orders.map((order) => <p key={order.id}><button type="button" className="action action--outline" onClick={() => open(order.id)}>{order.name}</button> · {order.portions} {orderUnit(workspace,order)}</p>)}
      <strong>Total {group.portions} {orderUnit(workspace,group.orders[0])}</strong>
    </section>)}

    <section className="workspace-card">
      <div className="ff-toolbar">
        <input type="search" aria-label="Cari pelanggan" placeholder="Cari pelanggan" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Saring status" value={stage} onChange={(event) => setStage(event.target.value)}>
          <option value="">Semua status</option>
          {['Persiapan', 'Dikemas', 'Dikirim', 'Diserahkan'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="ff-list">
        {shown.map((order) => <button key={order.id} type="button" className="ff-item" onClick={() => open(order.id)}>
          <span className="ff-info">
            <strong>{customerName(order)}</strong>
            <span>{order.portions} {orderUnit(workspace,order)} · {order.name}</span>
            <small>{order.due}</small>
          </span>
          <span className="ff-badge" data-stage={stageOf(order)}>{stageOf(order)}</span>
          <span aria-hidden="true">›</span>
        </button>)}
        {!shown.length && <p className="ff-hint">Pesanan tidak ditemukan.</p>}
      </div>
    </section>

    {selected && <dialog className="ff-dialog" ref={(node) => { if (node && !node.open) node.showModal(); }}
      onClose={() => setSelectedId(null)} aria-label={'Pengiriman ' + selected.name}>
      <header><strong>Detail pengiriman</strong>
        <button type="button" aria-label="Tutup" onClick={() => setSelectedId(null)}>×</button></header>
      <div className="ff-body">
        <Shipment key={selected.id} workspace={workspace} order={selected} profile={profile} demoError={demoError}
          onApply={onApply && ((change) => onApply(selected.id, change))} />
      </div>
    </dialog>}
  </>;
}

const DEMO_ORDERS = [
  ['demo-1', 'Ibu Sari', 'Nasi Ayam Bakar', 40, '2026-12-18', '10 porsi tanpa sambal', 30, 'Jl. Melati No. 12, Yogyakarta'],
  ['demo-2', 'Ibu Ratih', 'Nasi ayam kecap', 40, '2026-12-17', '', 40, 'Jl. Kenanga No. 5'],
  ['demo-3', 'Pak Budi', 'Tumpeng mini', 15, '2026-12-19', '', 0, ''],
];

function DemoShipments({ profile, setup }) {
  const [error, setError] = useState('');
  const [workspace, setWorkspace] = useState(() => ({
    setup, menus: [], tasks: [],
    customers: DEMO_ORDERS.map(([id, customer]) => ({ id: 'c-' + id, name: customer })),
    orders: DEMO_ORDERS.map(([id, , name, portions, due, notes, draftPacked, draftDestination]) => ({
      id, name, customerId: 'c-' + id, portions, due, notes, draftPacked, draftDestination,
      status: 'Dikonfirmasi', handover: 'Antar', reservation: { assignee: profile.name },
    })),
  }));

  const onApply = (id, change) => {
    try {
      setWorkspace(advanceFulfillment(workspace, id, profile, change));
      setError('');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  return <ShipmentList workspace={workspace} orders={workspace.orders} profile={profile}
    onApply={onApply} demoError={error} onSelect={() => setError('')} />;
}

export function Fulfillment() {
  const { data, isError } = useWorkspace();
  const profile = useSession((state) => state.profile);
  if (!data) return <p role="status">{isError ? 'Data pengiriman belum dimuat. Muat ulang halaman untuk mencoba lagi.' : 'Memuat pengiriman…'}</p>;
  const orders = data.orders.filter((order) => order.status === 'Dikonfirmasi' && (profile.permissions.includes('kitchen') || order.reservation?.assignee === profile.name));
  const teamPacking = profile.role === 'admin' && orders.length > 0 &&
    orders.every(order => !order.fulfillment || order.fulfillment.stage === 'Persiapan');
  return <><h1>{teamPacking ? 'Pengemasan tim' : 'Pengemasan dan pengiriman'}</h1>
    {orders.length > 0 && <ShipmentList workspace={data} orders={orders} profile={profile} />}
    {!orders.length && (profile.demo
      ? <DemoShipments key={profile.role} profile={profile} setup={data.setup} />
      : <p>Belum ada pesanan terkonfirmasi untuk dikemas.</p>)}
    {profile.permissions.includes('kitchen') && data.deliveries.length > 0 && <section className="workspace-card"><h2>Catatan sebelumnya</h2>{data.deliveries.map((row) => <p key={row.id}>{row.name} · {row.status}</p>)}</section>}
    <FeatureStory topic="packing" />
  </>;
}