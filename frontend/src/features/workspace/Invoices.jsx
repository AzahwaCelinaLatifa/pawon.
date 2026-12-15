import { useState } from 'react';
import { Link } from 'react-router';
import { addPayment, depositLimit, netPaid, refundPayment } from './invoices.js';
import { rupiah } from './calculations.js';
import { dateInJakarta } from '../../services/workspace.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

function InvoiceCard({ workspace, order, isFirstAdvance, openAdvance, onAdvanceHandled }) {
  const update = useWorkspaceUpdate();
  const advance = order.status !== 'Dikonfirmasi';
  const paid = netPaid(workspace, order);
  const total = advance ? depositLimit(workspace, order) : order.invoice;
  const remaining = Math.max(0, total - paid);
  const balance = remaining > 0 ? rupiah(remaining) : 'Lunas';
  const defaultKind = advance ? 'DP' : (paid > 0 && remaining > 0 ? 'Pelunasan' : 'DP');
  const [kind, setKind] = useState(defaultKind);
  const [amount, setAmount] = useState(() => (defaultKind === 'Pelunasan' && remaining > 0 ? String(remaining) : ''));
  const [due, setDue] = useState(dateInJakarta);
  const [method, setMethod] = useState('Tunai');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const payerName = workspace.customers.find(({ id }) => id === (order.payerId || order.customerId))?.name ?? 'Belum tersedia';

  function handleKindChange(nextKind) {
    setKind(nextKind);
    setFeedback('');
    if (nextKind === 'Pelunasan' && remaining > 0) {
      setAmount(String(remaining));
    }
  }

  return (
    <details
      className="invoice-item"
      id={isFirstAdvance ? 'advance-list' : undefined}
      open={isFirstAdvance && openAdvance ? true : undefined}
      onToggle={(event) => {
        if (isFirstAdvance && event.currentTarget.open && onAdvanceHandled) onAdvanceHandled();
      }}
    >
      <summary>
        <span className="invoice-summary-main">
          <strong>{order.name}</strong>
          <small>{payerName} · {advance ? 'Pesanan belum dikonfirmasi' : 'Tagihan resmi'}</small>
        </span>
        <span className={'invoice-pill ' + (remaining === 0 && !advance ? 'is-paid' : advance ? 'is-draft' : 'is-open')}>
          {advance ? 'DP diterima ' + rupiah(paid) : remaining > 0 ? 'Sisa ' + balance : 'Lunas'}
        </span>
      </summary>
      <div className="invoice-body">
        <p className="invoice-meta">Penanggung tagihan: <strong>{payerName}</strong></p>
        {advance ? (
          total ? (
            <p className="form-hint">Estimasi nilai pesanan {rupiah(total)} · Maksimal DP tersisa {rupiah(remaining)}. DP otomatis mengurangi tagihan saat konfirmasi.</p>
          ) : (
            <p className="form-hint">
              Lengkapi harga menu terlebih dahulu untuk mencatat DP.{' '}
              <Link to="/usaha/harga">Atur harga menu</Link>
            </p>
          )
        ) : (
          <p className="invoice-meta">Total tagihan {rupiah(total)} · Sudah dibayar {rupiah(paid)} · Sisa {rupiah(remaining)}</p>
        )}
        {remaining > 0 && (
          <form
            className="workspace-form"
            onSubmit={(event) => {
              event.preventDefault();
              setFeedback('');
              const payment = {
                kind: advance ? 'DP' : kind,
                method,
                due,
                amount: Number(amount),
                id: crypto.randomUUID(),
              };
              update.command('pay', { id: order.id, payment }, (current) => addPayment(current, order.id, payment), {
                onSuccess: () => {
                  setAmount('');
                  setFeedback('Pembayaran berhasil dicatat ke kas.');
                },
              });
            }}
          >
            {advance ? (
              <input type="hidden" name="kind" value="DP" />
            ) : (
              <ChoiceField
                label="Jenis pembayaran"
                name={'kind-' + order.id}
                value={kind}
                onChange={(event) => handleKindChange(event.target.value)}
                options={[
                  { value: 'DP', label: 'Uang muka (DP)' },
                  { value: 'Cicilan', label: 'Cicilan' },
                  { value: 'Pelunasan', label: 'Pelunasan' },
                ]}
                required
              />
            )}
            <ChoiceField
              label="Metode"
              name={'method-' + order.id}
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              options={[
                { value: 'Tunai', label: 'Tunai' },
                { value: 'Transfer', label: 'Transfer' },
                { value: 'QRIS', label: 'QRIS' },
              ]}
              required
            />
            <label className="form-field">
              Tanggal diterima
              <input name="due" type="date" max={advance ? dateInJakarta() : undefined} value={due} onChange={(e) => setDue(e.target.value)} required />
            </label>
            <label className="form-field">
              {advance ? 'DP diterima (Rp)' : 'Pembayaran diterima (Rp)'}
              <input
                name="amount"
                type="number"
                min="1"
                max={remaining}
                placeholder={'Maksimal ' + remaining}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <span className="form-hint">
                {!advance && kind === 'Pelunasan'
                  ? `Pelunasan harus sama dengan sisa tagihan (${rupiah(remaining)}).`
                  : `Isi nominal rupiah tanpa titik (maks. ${rupiah(remaining)}).`}
              </span>
            </label>
            <div className="quick-chips" role="group" aria-label="Pilihan cepat nominal">
              {total > 0 && Math.ceil(total * 0.5) <= remaining && Math.ceil(total * 0.5) > 0 && (
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => {
                    if (!advance) setKind('DP');
                    setAmount(String(Math.ceil(total * 0.5)));
                  }}
                >
                  DP 50% ({rupiah(Math.ceil(total * 0.5))})
                </button>
              )}
              {!advance && remaining > 0 && (
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => {
                    setKind('Pelunasan');
                    setAmount(String(remaining));
                  }}
                >
                  Lunasi sisa ({rupiah(remaining)})
                </button>
              )}
            </div>
            <button className="action action--primary" disabled={update.isPending}>
              {advance ? 'Simpan DP' : 'Simpan pembayaran'}
            </button>
          </form>
        )}
        {paid > 0 && (
          <form
            className="workspace-form invoice-refund-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!window.confirm('Catat uang yang sudah dikembalikan kepada pelanggan?')) return;
              const refund = {
                amount: Number(refundAmount),
                reason: refundReason.trim(),
                due: dateInJakarta(),
                id: crypto.randomUUID(),
              };
              update.command('refund', { id: order.id, payment: refund }, (current) => refundPayment(current, order.id, refund), {
                onSuccess: () => {
                  setRefundAmount('');
                  setRefundReason('');
                  setFeedback('Refund berhasil dicatat.');
                },
              });
            }}
          >
            <h3>Catat pengembalian dana (Refund)</h3>
            <label className="form-field">
              Nominal refund (Rp)
              <input
                type="number"
                min="1"
                max={paid}
                name="amount"
                placeholder={'Maksimal ' + paid}
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                required
              />
            </label>
            <label className="form-field">
              Alasan refund
              <input
                name="reason"
                placeholder="Contoh: Acara ditunda atau revisi porsi"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                required
              />
            </label>
            <button className="action action--outline" disabled={update.isPending}>Catat refund</button>
          </form>
        )}
        {feedback && <p className="form-hint" role="status">{feedback}</p>}
      </div>
    </details>
  );
}

export function Invoices({ workspace, openAdvance = false, onAdvanceHandled }) {
  const update = useWorkspaceUpdate();
  const orders = workspace.orders.filter((order) => order.status === 'Dikonfirmasi' && Number.isSafeInteger(order.invoice));
  const drafts = workspace.orders.filter((order) => ['Draf', 'Ditawarkan'].includes(order.status));

  return (
    <section id="invoice-list" className="workspace-card">
      <h2>Tagihan pesanan</h2>
      {orders.length === 0 && <p className="form-hint">Belum ada tagihan pesanan terkonfirmasi.</p>}
      {[...orders, ...drafts].map((order, index) => (
        <InvoiceCard
          key={order.id}
          workspace={workspace}
          order={order}
          isFirstAdvance={index === orders.length}
          openAdvance={openAdvance}
          onAdvanceHandled={onAdvanceHandled}
        />
      ))}
      {!drafts.length && <p id="advance-list" className="form-hint">Untuk mencatat DP sebelum konfirmasi, buat draf pesanan terlebih dahulu.</p>}
      {update.error && <p className="form-error" role="alert">{update.error.message}</p>}
    </section>
  );
}
