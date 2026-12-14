import { addPayment, depositLimit, netPaid, refundPayment } from './invoices.js';
import { rupiah } from './calculations.js';
import { dateInJakarta } from '../../services/workspace.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

export function Invoices({ workspace }) {
  const update = useWorkspaceUpdate();
  const orders = workspace.orders.filter((order) => order.status === 'Dikonfirmasi' && Number.isSafeInteger(order.invoice));
  const drafts = workspace.orders.filter((order) => ['Draf','Ditawarkan'].includes(order.status));
  return <section id="invoice-list" className="workspace-card"><h2>Tagihan pesanan</h2>
    {orders.length === 0 && <p>Belum ada tagihan pesanan terkonfirmasi.</p>}
    {[...orders, ...drafts].map((order, index) => {
      const advance = order.status !== 'Dikonfirmasi';
      const paid = netPaid(workspace, order);
      const total = advance ? depositLimit(workspace, order) : order.invoice;
      const remaining = total - paid;
      const balance = remaining > 0 ? rupiah(remaining) : 'Lunas';
      return <details key={order.id} id={index === orders.length ? 'advance-list' : undefined}>
        <summary>{order.name} · {advance ? 'DP diterima ' + rupiah(paid) : balance}</summary>
        <p>Penanggung tagihan {workspace.customers.find(({ id }) => id === (order.payerId || order.customerId))?.name ?? 'Belum tersedia'}</p>
        {advance ? <p>{total ? 'Estimasi ' + rupiah(total) + '. DP akan mengurangi tagihan saat konfirmasi.' : 'Lengkapi harga menu untuk mencatat DP.'}</p>
          : <p>Total {rupiah(total)} · Dibayar {rupiah(paid)}</p>}
        {remaining > 0 && <form className="workspace-form" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          const payment = { ...values, amount: Number(values.amount), id: crypto.randomUUID() };
          update.command('pay', { id:order.id, payment }, (current) => addPayment(current, order.id, payment), { onSuccess: () => form.reset() });
        }}>
          {advance ? <input type="hidden" name="kind" value="DP" /> : <ChoiceField label="Jenis pembayaran" name="kind" defaultValue="DP" options={[
            { value:'DP', label:'DP' },
            { value:'Cicilan', label:'Cicilan' },
            { value:'Pelunasan', label:'Pelunasan' },
          ]} required />}
          <ChoiceField label="Metode" name="method" defaultValue="Tunai" options={[
            { value:'Tunai', label:'Tunai' },
            { value:'Transfer', label:'Transfer' },
            { value:'QRIS', label:'QRIS' },
          ]} required />
          <label className="form-field">Tanggal diterima<input name="due" type="date" max={advance ? dateInJakarta() : undefined} defaultValue={dateInJakarta()} required /></label>
          <label className="form-field">{advance ? 'DP diterima (Rp)' : 'Pembayaran diterima (Rp)'}<input name="amount" type="number" min="1" max={remaining} required /></label>
          <button className="action action--primary" disabled={update.isPending}>{advance ? 'Simpan DP' : 'Simpan pembayaran'}</button>
        </form>}
        {paid > 0 && <form className="workspace-form" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          if (!window.confirm('Catat uang yang sudah dikembalikan kepada pelanggan?')) return;
          const refund = { ...values, amount: Number(values.amount), due: dateInJakarta(), id: crypto.randomUUID() };
          update.command('refund', { id:order.id, payment:refund }, (current) => refundPayment(current, order.id, refund), { onSuccess: () => form.reset() });
        }}>
          <label className="form-field">Nominal refund (Rp)<input type="number" min="1" max={paid} name="amount" required /></label>
          <label className="form-field">Alasan refund<input name="reason" required /></label>
          <button className="action action--outline" disabled={update.isPending}>Catat refund</button>
        </form>}
      </details>;
    })}
    {!drafts.length && <p id="advance-list">Untuk mencatat DP sebelum konfirmasi, buat draf pesanan terlebih dahulu.</p>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}


