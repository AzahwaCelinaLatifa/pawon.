import { useMutation } from '@tanstack/react-query';
import { useSession } from '../../stores/session.js';
import { businessApi } from '../../services/businessApi.js';
import { useState } from 'react';
import { cancelReservation, evaluateOrder, recordOffer, reopenConfirmedOrder } from './orderReview.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { rupiah } from './calculations.js';

export function OrderReview({ data, order }) {
  const update = useWorkspaceUpdate();
  const businessId = useSession(state => state.profile.businessId);
  const mayConfirm = useSession(state=>state.profile.permissions.includes('confirm'));
  const simulation = useMutation({
    mutationFn: plan => businessApi('/businesses/' + businessId + '/simulate', { id:order.id, plan }),
  });
  const [review, setReview] = useState(null);
  const [approved, setApproved] = useState(false);
  const offered = order.status === 'Ditawarkan';
  if (order.status === 'Dikonfirmasi') return <><p>Tagihan {rupiah(order.invoice)} · Produksi {order.reservation?.start?.replace('T', ' ')} WIB</p>
    <details><summary>Batalkan reservasi</summary>
      <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        const reason = new FormData(event.currentTarget).get('reason');
        const revise = event.nativeEvent.submitter?.value === 'revise';
        const question = revise ? 'Lepas reservasi lama dan buat draf revisi?' : 'Batalkan pesanan dan lepaskan reservasi?';
        if (!window.confirm(question)) return;
        const id = crypto.randomUUID();
        update.command(revise ? 'reopen' : 'cancel', { id:order.id, reason, revisionId:id }, (workspace) => revise ? reopenConfirmedOrder(workspace, order.id, reason, id) : cancelReservation(workspace, order.id, reason));
      }}>
        <label className="form-field">Alasan pembatalan<input name="reason" required /></label>
        <button className="action action--outline" disabled={update.isPending}>Batalkan pesanan dan reservasi</button>
        <button className="action action--outline" type="submit" value="revise" disabled={update.isPending}>Buat draf revisi dan lepas reservasi</button>
      </form>
      {update.error && <p role="alert">{update.error.message}</p>}
    </details></>;
  if (!offered && order.status !== 'Draf') return null;
  const plan = offered ? order.offer.plan : review;
  const result = businessId && !offered ? review && simulation.data : plan && evaluateOrder(data, order, plan);
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const keys = ['units', 'portionsPerBatch', 'minutesPerBatch', 'packing', 'transit', 'buffer'];
    const schedule = (values.portionsPerBatch || values.minutesPerBatch)
      ? Object.fromEntries(keys.map((key) => [key, Number(values[key])]))
      : null;
    const draft = { ...values, extra:Number(values.extra), schedule };
    setReview(draft);
    if (businessId) simulation.mutate(draft);
  }
  return <details className="workspace-card"><summary>{offered ? 'Tinjau persetujuan pelanggan' : 'Periksa dan buat penawaran'}</summary>
    {!offered && <form className="workspace-form" onSubmit={submit} onChange={() => setReview(null)}>
      <label className="form-field">Mulai produksi (WIB)<input name="start" type="datetime-local" required /></label>
      <label className="form-field">Selesai produksi (WIB)<input name="end" type="datetime-local" required /></label>
      <label className="form-field">Tenggat pengiriman (WIB)<input name="deadline" type="datetime-local" required /></label>
      <label className="form-field">Penawaran berlaku sampai (WIB)<input name="expires" type="datetime-local" /></label>
      <label className="form-field">Pelaksana<select name="assignee">{[...new Set([...(businessId ? [] : ['Bu Rina']), ...data.team.map((item) => item.name)])].map((name) => <option key={name}>{name}</option>)}</select></label>
      <label className="form-field">Unit alat<input name="equipment" required placeholder="Misalnya Kompor 1, Kompor 2" /></label>
      <label className="form-field">Total biaya selain bahan (Rp)<input name="extra" type="number" min="0" required /></label>
      <details className="workspace-card"><summary>Hitung durasi batch dan pengiriman</summary>
        <label className="form-field">Jumlah alat yang bisa bekerja paralel<input name="units" type="number" min="1" defaultValue="1" /></label>
        <label className="form-field">Porsi per batch per alat<input name="portionsPerBatch" type="number" min="1" /></label>
        <label className="form-field">Durasi satu batch (menit)<input name="minutesPerBatch" type="number" min="1" /></label>
        <label className="form-field">Pengemasan (menit)<input name="packing" type="number" min="0" defaultValue="0" /></label>
        <label className="form-field">Perjalanan (menit)<input name="transit" type="number" min="0" defaultValue="0" /></label>
        <label className="form-field">Buffer waktu (menit)<input name="buffer" type="number" min="0" defaultValue="0" /></label>
      </details>
      <button className="action action--outline" disabled={simulation.isPending}>Periksa kelayakan</button>
      {simulation.error && <p role="alert">{simulation.error.message}</p>}
    </form>}
    {result && <>{result.window && <p>{result.window.batch} batch · {result.window.cooking} menit memasak · {result.window.prep} menit hingga serah terima</p>}<p>Biaya {result.cost == null ? 'belum lengkap' : rupiah(result.cost)} · Kebutuhan tunai {rupiah(result.cashRequired)} · Nilai penawaran {rupiah(result.revenue)}</p>
      {result.reasons.map((message) => <p key={message}>{message}</p>)}
      {offered && plan.expires && <p>Berlaku sampai {plan.expires.replace('T', ' ')} WIB</p>}
      {offered && <label><input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} /> Pelanggan sudah menyetujui penawaran ini</label>}
      {(!offered || mayConfirm) && <button className="action action--primary" disabled={update.isPending || result.reasons.length > 0 || (offered && !approved)} onClick={() => update.command(offered ? 'confirm' : 'offer', offered ? { ids:[order.id], approved } : { id:order.id, plan }, (workspace) => recordOffer(workspace, order.id, plan, offered))}>{offered ? 'Konfirmasi dan reservasi' : 'Catat penawaran'}</button>}
      {offered && <button className="action action--outline" onClick={() => update.command('orderStatus', { id:order.id, status:'Draf' }, (workspace) => ({ ...workspace, orders: workspace.orders.map((item) => item.id === order.id && item.status === 'Ditawarkan' ? { ...item, status: 'Draf', offer: null } : item) }))}>Kembali ke draf</button>}
    </>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </details>;
}








