import {orderUnit} from './product.js';
import { useState } from 'react';
import { confirmOffers } from './orderReview.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function BulkOffers({ data, orders, single=false }) {
  const [selected, setSelected] = useState([]);
  const [approved, setApproved] = useState(false);
  const update = useWorkspaceUpdate();
  const offers = orders.filter(({ status }) => status === 'Ditawarkan');
  const selectedOffers = offers.filter(({ id }) => selected.includes(id));
  const minimum = single ? 1 : 2;
  if (offers.length < minimum) return null;
  return <details className="workspace-card"><summary>{single ? 'Konfirmasi pesanan' : 'Konfirmasi beberapa penawaran'}</summary>
    <fieldset className="workspace-form">
      <legend>Pilih penawaran yang sudah disetujui</legend>
      {offers.map((order) => <label key={order.id}><input type="checkbox" checked={selected.includes(order.id)}
        onChange={(event) => {
          setSelected(event.target.checked ? [...selected, order.id] : selected.filter((id) => id !== order.id));
          setApproved(false);
        }} /> {order.name} · {order.portions} {orderUnit(data,order)}</label>)}
      <label><input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} /> Semua pelanggan yang dipilih sudah menyetujui penawaran</label>
      <button className="action action--primary" disabled={!approved || selectedOffers.length < minimum || update.isPending} onClick={() =>
        update.command('confirm', { ids:selectedOffers.map(item => item.id), approved }, (current) => confirmOffers(current, selectedOffers.map(({ id }) => id)), { onSuccess: () => { setSelected([]); setApproved(false); } })
      }>{single?'Konfirmasi dan reservasi':'Periksa gabungan dan konfirmasi'}</button>
      {update.error && <p role="alert">{update.error.message}</p>}
    </fieldset>
  </details>;
}
