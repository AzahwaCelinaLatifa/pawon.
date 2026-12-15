import { Planner } from './CheckPanel.jsx';
import { cancelReservation, reopenConfirmedOrder } from './orderReview.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { rupiah } from './calculations.js';

export function OrderReview({ data, order }) {
  const update = useWorkspaceUpdate();
  const offered = order.status === 'Ditawarkan';
  if (order.status === 'Dikonfirmasi') return <><p>Tagihan {rupiah(order.invoice)} · Produksi {order.reservation?.start?.replace('T', ' ')} WIB</p>
    <details><summary>Batalkan reservasi</summary>
      <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        const reason = new FormData(event.currentTarget).get('reason');
        const revise = event.nativeEvent.submitter?.value === 'revise';
        const question = revise ? 'Lepas jadwal lama dan buat draf revisi?' : 'Batalkan pesanan dan lepaskan jadwal?';
        if (!window.confirm(question)) return;
        const id = crypto.randomUUID();
        update.command(revise ? 'reopen' : 'cancel', { id:order.id, reason, revisionId:id }, (workspace) => revise ? reopenConfirmedOrder(workspace, order.id, reason, id) : cancelReservation(workspace, order.id, reason));
      }}>
        <label className="form-field">Alasan pembatalan<input name="reason" required /></label>
        <button className="action action--outline" disabled={update.isPending}>Batalkan pesanan dan reservasi</button>
        <button className="action action--outline" type="submit" value="revise" disabled={update.isPending}>Buat draf revisi dan lepas jadwal</button>
      </form>
      {update.error && <p role="alert">{update.error.message}</p>}
    </details></>;
  if (!offered && order.status !== 'Draf') return null;
  const menu=data.menus.find(m=>m.id===order.menuId);
  return menu && <details className="order-review"><summary>{offered?'Periksa persetujuan pelanggan':'Periksa dan buat penawaran'}</summary>
    <Planner data={data} original={order} menu={menu} key={[order.id,order.status,order.menuId,JSON.stringify(order.variations||{}),JSON.stringify(order.offer)].join('-')}/>
  </details>;
}
