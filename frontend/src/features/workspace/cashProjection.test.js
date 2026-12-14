import { expect, it } from 'vitest';
import { cashProjection } from './cashProjection.js';

it('memisahkan kas tercatat dari sisa tagihan yang diperkirakan diterima', () => {
  const workspace = {
    setup: { cash: 800000 },
    payments: [
      { orderId: 'future', due: '2027-01-03', type: 'Pemasukan', amount: 100000 },
      { due: '2027-01-01', type: 'Pengeluaran', amount: 30000 },
      { orderId: 'past', due: '2026-12-31', type: 'Pemasukan', amount: 5000 },
    ],
    orders: [
      { id: 'future', status: 'Dikonfirmasi', due: '2027-01-02', invoice: 500000 },
      { id: 'past', status: 'Dikonfirmasi', due: '2026-12-31', invoice: 400000 },
      { id: 'draft', status: 'Draf', due: '2027-01-02', invoice: 300000 },
    ],
  };

  expect(cashProjection(workspace, '2027-01-01')).toEqual({
    openingCash: 800000,
    availableCash: 775000,
    expectedReceipts: 500000,
    receivables: 895000,
    expenses: 30000,
  });
});

it('tidak membuat proyeksi saldo jika saldo awal belum tersedia', () => {
  expect(cashProjection({ setup: {}, payments: [], orders: [] }, '2027-01-01')).toBeNull();
});
