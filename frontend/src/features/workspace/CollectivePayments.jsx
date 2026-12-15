import { useState } from 'react';
import { dateInJakarta } from '../../services/workspace.js';
import { allocatePayment, balanceDue, invoiceGroups, previewAllocation } from './invoices.js';
import { rupiah } from './calculations.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

export function CollectivePayments({ workspace }) {
  const [message, setMessage] = useState('');
  const [amounts, setAmounts] = useState({});
  const update = useWorkspaceUpdate();
  const groups = [...invoiceGroups(workspace)].filter(([, orders]) => orders.length > 1);
  if (!groups.length) return null;

  return <section className="workspace-card"><h2>Tagihan kolektif</h2>
    {groups.map(([payerId, orders]) => {
      const label = workspace.customers.find(({ id }) => id === payerId)?.name ?? 'Penanggung tagihan';
      const balance = orders.reduce((sum, order) => sum + balanceDue(workspace, order), 0);
      const amount = Number(amounts[payerId]);
      const canPreview = Number.isSafeInteger(amount) && amount > 0 && amount <= balance;
      const allocations = canPreview ? previewAllocation(workspace, payerId, amount) : [];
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
          update.command('allocate', { id:payerId, payment }, (current) => allocatePayment(current, payerId, payment), {
            onSuccess: () => {
              form.reset();
              setAmounts((current) => ({ ...current, [payerId]: '' }));
            },
          });
        }}>
          <p>Pembayaran dialokasikan mulai dari tagihan dengan tanggal paling awal.</p>
          <ChoiceField label="Metode pembayaran kolektif" name="method" defaultValue="Tunai" options={[
            { value:'Tunai', label:'Tunai' },
            { value:'Transfer', label:'Transfer' },
            { value:'QRIS', label:'QRIS' },
          ]} required />
          <label className="form-field">Nominal pembayaran kolektif (Rp)<input name="amount" type="number" min="1" max={balance} placeholder={'Maksimal ' + balance} required
            value={amounts[payerId] ?? ''} onChange={(event) => setAmounts((current) => ({ ...current, [payerId]: event.target.value }))} />
            <span className="form-hint">Total tagihan tersisa: {rupiah(balance)}</span>
          </label>
          <div className="quick-chips">
            <button type="button" className="quick-chip" onClick={() => setAmounts((current) => ({ ...current, [payerId]: String(balance) }))}>
              Lunasi semua ({rupiah(balance)})
            </button>
          </div>
          {canPreview && <section className="workspace-card" aria-label="Pratinjau pembagian pembayaran">
            <h3>Bagikan pembayaran</h3>
            {allocations.map(({ order, amount: allocated }) => <p key={order.id}>
              {new Date(order.due + 'T12:00:00Z').toLocaleDateString('id-ID', { weekday: 'long', timeZone: 'UTC' })} · {rupiah(allocated)}
            </p>)}
            <strong>Sisa tagihan setelah pembayaran · {rupiah(balance - amount)}</strong>
          </section>}
          <button className="action action--primary" disabled={update.isPending}>Simpan pembayaran</button>
        </form>}
      </details>;
    })}
    {message && <p role="status">{message}</p>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}
