import { addPayment, balanceDue, refundPayment } from './invoices.js';
import { rupiah } from './calculations.js';
import { dateInJakarta } from '../../services/workspace.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function Invoices({ workspace }) {
  const update = useWorkspaceUpdate();
  const orders = workspace.orders.filter((order) => order.status === 'Dikonfirmasi' && Number.isSafeInteger(order.invoice));
  return <section className="workspace-card"><h2>Tagihan pesanan</h2>
    {orders.length === 0 && <p>Belum ada tagihan pesanan terkonfirmasi.</p>}
    {orders.map((order) => {
      const remaining = balanceDue(workspace, order);
      return <details key={order.id}><summary>{order.name} · {remaining > 0 ? rupiah(remaining) : 'Lunas'}</summary>
        <p>Penanggung tagihan {workspace.customers.find(({ id }) => id === (order.payerId || order.customerId))?.name ?? 'Belum tersedia'}</p>
        <p>Total {rupiah(order.invoice)} · Dibayar {rupiah(order.invoice - remaining)}</p>
        {remaining > 0 && <form className="workspace-form" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          const payment = { ...values, amount: Number(values.amount), id: crypto.randomUUID() };
          update.command('pay', { id:order.id, payment }, (current) => addPayment(current, order.id, payment), { onSuccess: () => form.reset() });
        }}>
          <label className="form-field">Jenis pembayaran<select name="kind"><option>DP</option><option>Cicilan</option><option>Pelunasan</option></select></label>
          <label className="form-field">Metode<select name="method"><option>Tunai</option><option>Transfer</option><option>QRIS</option></select></label>
          <label className="form-field">Tanggal diterima<input name="due" type="date" defaultValue={dateInJakarta()} required /></label>
          <label className="form-field">Pembayaran diterima (Rp)<input name="amount" type="number" min="1" max={remaining} required /></label>
          <button className="action action--primary" disabled={update.isPending}>Simpan pembayaran</button>
        </form>}
        {remaining < order.invoice && <form className="workspace-form" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          if (!window.confirm('Catat uang yang sudah dikembalikan kepada pelanggan?')) return;
          const refund = { ...values, amount: Number(values.amount), due: dateInJakarta(), id: crypto.randomUUID() };
          update.command('refund', { id:order.id, payment:refund }, (current) => refundPayment(current, order.id, refund), { onSuccess: () => form.reset() });
        }}>
          <label className="form-field">Nominal refund (Rp)<input type="number" min="1" max={order.invoice - remaining} name="amount" required /></label>
          <label className="form-field">Alasan refund<input name="reason" required /></label>
          <button className="action action--outline" disabled={update.isPending}>Catat refund</button>
        </form>}
      </details>;
    })}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}


