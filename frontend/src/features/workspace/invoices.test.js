import { expect, it } from 'vitest';
import { allocatePayment, balanceDue, previewAllocation } from './invoices.js';

it('mempratinjau alokasi berdasarkan tagihan tertua tanpa mengubah kas', () => {
  const order = { payerId: 'payer', invoice: 15000, status: 'Dikonfirmasi' };
  const workspace = { payments: [], orders: [{ ...order, id: 'later', due: '2026-12-15' }, { ...order, id: 'early', due: '2026-12-14' }] };
  const allocations = previewAllocation(workspace, 'payer', 20000);
  expect(allocations.map(({ order: item, amount }) => [item.id, amount])).toEqual([['early', 15000], ['later', 5000]]);
  expect(workspace.payments).toEqual([]);
  expect(() => previewAllocation(workspace, 'payer', 30001)).toThrow('Nominal melebihi total saldo terbuka atau tidak valid.');
});

it('mengalokasikan satu pembayaran kolektif ke tagihan paling awal dan mencatatnya sekali', () => {
  const order = { payerId: 'payer', invoice: 15000, status: 'Dikonfirmasi' };
  const workspace = { payments: [], orders: [{ ...order, id: 'later', due: '2026-12-15' }, { ...order, id: 'early', due: '2026-12-14' }] };
  const payment = { id: 'transfer', amount: 20000, method: 'Transfer', due: '2026-12-13' };
  const next = allocatePayment(workspace, 'payer', payment);
  expect(next.payments.map(({ orderId, amount }) => [orderId, amount])).toEqual([['early', 15000], ['later', 5000]]);
  expect(balanceDue(next, workspace.orders[0])).toBe(10000);
  expect(allocatePayment(next, 'payer', payment)).toBe(next);
});
