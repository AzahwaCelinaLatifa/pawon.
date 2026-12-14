import { useState } from 'react';
import { dateInJakarta } from '../../services/workspace.js';
import { allocatePayment, balanceDue, invoiceGroups } from './invoices.js';
import { rupiah } from './calculations.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function CollectivePayments({ workspace }) {
  const [message, setMessage] = useState('');
  const update = useWorkspaceUpdate();
  const groups = [...invoiceGroups(workspace)].filter(([, orders]) => orders.length > 1);
  if (!groups.length) return null;

  return <section className="workspace-card"><h2>Tagihan kolektif</h2>
    {groups.map(([payerId, orders]) => {
      const label = workspace.customers.find(({ id }) => id === payerId)?.name ?? 'Penanggung tagihan';
      const balance = orders.reduce((sum, order) => sum + balanceDue(workspace, order), 0);
      return <details key={payerId}><summary>{label} · {rupiah(balance)}</summary>
        {orders.map((order) => <p key={order.id}>{order.name} · {order.due} · {rupiah(balanceDue(workspace, order))}</p>)}
        <button className="action action--outline" onClick={async () => {
          try {
            const lines = orders.map((order) => order.name + ' · ' + rupiah(balanceDue(workspace, order)));
            await navigator.clipboard.writeText([label, ...lines, 'Total tersisa ' + rupiah(balance)].join('\n'));
            setMessage('Rincian tagihan disalin.');
          } catch { setMessage('Rincian tagihan belum disalin.'); }
        }}>Salin rincian tagihan</button>
        {balance > 0 && <form className="workspace-form" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          const payment = { ...values, id: crypto.randomUUID(), due: dateInJakarta(), amount: Number(values.amount) };
          update.command('allocate', { id:payerId, payment }, (current) => allocatePayment(current, payerId, payment), { onSuccess: () => form.reset() });
        }}>
          <p>Pembayaran dialokasikan mulai dari tagihan dengan tanggal paling awal.</p>
          <label className="form-field">Metode pembayaran kolektif<select name="method"><option>Tunai</option><option>Transfer</option><option>QRIS</option></select></label>
          <label className="form-field">Nominal pembayaran kolektif (Rp)<input name="amount" type="number" min="1" max={balance} required /></label>
          <button className="action action--primary" disabled={update.isPending}>Alokasikan pembayaran</button>
        </form>}
      </details>;
    })}
    {message && <p role="status">{message}</p>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}
