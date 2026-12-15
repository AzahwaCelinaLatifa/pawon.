import { orderUnit } from './product.js';
import { useState } from 'react';
import { useSession } from '../../stores/session.js';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { advanceFulfillment, deliveryGroups } from './fulfillment.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';
import { FeatureStory } from './FeatureStory.jsx';

function Shipment({ workspace, order, profile }) {
  const update = useWorkspaceUpdate();
  const [rows, setRows] = useState([]);
  const [draftPacked, setDraftPacked] = useState(0);
  const [deliveryAction, setDeliveryAction] = useState(null);
  const shipment = order.fulfillment ?? { stage: 'Persiapan' };
  const preparing = shipment.stage === 'Persiapan';
  const teamPacking = profile.role === 'admin' && preparing;
  const count = preparing ? draftPacked : shipment.packed;
  const validCount = Number.isSafeInteger(count) && count >= 0 && count <= order.portions;
  const percent = validCount && order.portions > 0 ? Math.round(count / order.portions * 100) : 0;
  const apply = (change, options) => update.command('fulfillment', { id:order.id, change }, (current) => advanceFulfillment(current, order.id, profile, change), options);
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
      const entries = rows.map((id) => ({
        id, name: values[id + '-name'], quantity: Number(values[id + '-quantity']),
        notes: values[id + '-notes'], checked: values[id + '-checked'] === 'on',
      }));
      apply({ action: 'pack', ...values, packed: Number(values.packed), entries });
    }}>
      <label className="form-field">Jumlah kemasan siap<input name="packed" type="number" min="1" required
        onChange={event => setDraftPacked(Number(event.target.value))} /></label>
      <ChoiceField label="Pemenuhan" name="method" defaultValue={order.handover||workspace.setup.handover||'Antar'} options={[
        { value:'Antar', label:'Antar' },
        { value:'Ambil sendiri', label:'Ambil sendiri' }, {value:'Sajikan',label:'Sajikan di tempat'},
      ]} required />
      <label className="form-field">Lokasi serah terima<input name="destination" placeholder="Wajib untuk antar" /></label>
      <details className="workspace-card"><summary>Checklist kemasan per penerima</summary>
        {rows.map((id, index) => <fieldset className="workspace-form" key={id}><legend>Kemasan {index + 1}</legend>
          <label className="form-field">Nama penerima kemasan<input name={id + '-name'} required /></label>
          <label className="form-field">Jumlah produk dalam kemasan<input name={id + '-quantity'} type="number" min="1" required /></label>
          <label className="form-field">Variasi, catatan diet atau ruang<input name={id + '-notes'} /></label>
          <label><input name={id + '-checked'} type="checkbox" /> Isi dan label sudah diperiksa</label>
          <button type="button" className="action action--outline" onClick={() => setRows(rows.filter((entry) => entry !== id))}>Hapus baris kemasan</button>
        </fieldset>)}
        <button type="button" className="action action--outline" onClick={() => setRows([...rows, crypto.randomUUID()])}>Tambah penerima kemasan</button>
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
        apply({ action: shipment.openIssue ? 'resolve' : 'issue', ...Object.fromEntries(new FormData(event.currentTarget)) });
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
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}

export function Fulfillment() {
  const { data, isError } = useWorkspace();
  const profile = useSession((state) => state.profile);
  if (!data) return <p role="status">{isError ? 'Data pengiriman belum dimuat. Muat ulang halaman untuk mencoba lagi.' : 'Memuat pengiriman…'}</p>;
  const orders = data.orders.filter((order) => order.status === 'Dikonfirmasi' && (profile.permissions.includes('kitchen') || order.reservation?.assignee === profile.name));
  const teamPacking = profile.role === 'admin' && orders.length > 0 &&
    orders.every(order => !order.fulfillment || order.fulfillment.stage === 'Persiapan');
  return <><h1>{teamPacking ? 'Pengemasan tim' : 'Pengemasan dan pengiriman'}</h1>
    {deliveryGroups(orders).map((group) => <section className="workspace-card" key={group.key}>
      <h2>Tujuan pengiriman</h2><p>{group.deadline.replace('T', ' · ')} WIB</p><h3>{group.destination}</h3>
      {group.orders.map((order) => <p key={order.id}><a href={'#kiriman-' + order.id}>{order.name}</a> · {order.portions} {orderUnit(data,order)}</p>)}
      <strong>Total {group.portions} {group.orders[0] ? orderUnit(data,group.orders[0]) : 'produk'}</strong>
    </section>)}
    {orders.map((order) => <Shipment key={order.id} workspace={data} order={order} profile={profile} />)}
    {!orders.length && <p>Belum ada pesanan terkonfirmasi untuk dikemas.</p>}
    {profile.permissions.includes('kitchen') && data.deliveries.length > 0 && <section className="workspace-card"><h2>Catatan sebelumnya</h2>{data.deliveries.map((row) => <p key={row.id}>{row.name} · {row.status}</p>)}</section>}
    <FeatureStory topic="packing" />
  </>;
}



