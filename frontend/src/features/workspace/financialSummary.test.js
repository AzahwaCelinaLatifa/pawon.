import { expect, it } from 'vitest';
import { financialSummary } from './financialSummary.js';

it('membedakan arus kas per periode dari piutang pesanan hingga akhir periode', () => {
  const workspace = {
    menus: [{ id: 'm', name: 'Menu' }],
    orders: [{ id: 'o', menuId: 'm', portions: 10, invoice: 100000, due: '2027-01-05', status: 'Dikonfirmasi' }],
    payments: [
      { orderId: 'o', due: '2026-12-30', type: 'Pemasukan', amount: 10000 },
      { orderId: 'o', due: '2027-01-05', type: 'Pemasukan', amount: 50000 },
      { orderId: 'o', due: '2027-01-06', type: 'Pengeluaran', kind: 'Refund', amount: 5000 },
      { orderId: 'o', due: '2027-02-01', type: 'Pemasukan', amount: 45000 },
    ],
  };
  const report = financialSummary(workspace, '2027-01-01', '2027-01-31');
  expect(report).toMatchObject({ income: 50000, expense: 5000, net: 45000, invoiceTotal: 100000, receivables: 45000 });
});
