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

it('menghitung laba perkiraan dari biaya yang tersimpan saat pesanan dikonfirmasi', () => {
  const workspace = {
    menus: [{ id: 'm', name: 'Menu' }],
    orders: [
      { id: 'o1', menuId: 'm', portions: 10, invoice: 100000, due: '2027-01-05', status: 'Dikonfirmasi', reservation: { cost: 70000.5 } },
      { id: 'o2', menuId: 'm', portions: 5, invoice: 50000, due: '2027-01-06', status: 'Dikonfirmasi', reservation: { cost: 30000.25 } },
      { id: 'draft', menuId: 'm', portions: 100, invoice: 900000, due: '2027-01-06', status: 'Draf', reservation: { cost: 1 } },
    ],
    payments: [],
  };

  const report = financialSummary(workspace, '2027-01-01', '2027-01-31');
  expect(report).toMatchObject({
    invoiceTotal: 150000, estimatedCost: 100000.75, estimatedProfit: 49999.25,
    estimatedOrderCount: 2, orderCount: 2,
  });
  expect(report.estimatedMargin).toBeCloseTo(49999.25 / 150000 * 100);
});

it('tidak menyajikan laba atau margin pasti saat biaya estimasi belum lengkap', () => {
  const workspace = {
    menus: [],
    orders: [{ id: 'o', menuId: 'm', portions: 1, invoice: 1000, due: '2027-01-05', status: 'Dikonfirmasi' }],
    payments: [],
  };

  expect(financialSummary(workspace, '2027-01-01', '2027-01-31')).toMatchObject({
    estimatedCost: 0, estimatedProfit: null, estimatedMargin: null, estimatedOrderCount: 0, orderCount: 1,
  });
});
