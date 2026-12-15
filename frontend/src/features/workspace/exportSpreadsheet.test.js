import { describe, expect, test } from 'vitest';
import { buildCsvReport, buildFinancialReportData, buildXlsxReport } from './exportSpreadsheet.js';

const sampleWorkspace = {
  setup: { name: 'Dapur Bu Rina', cash: 800000 },
  customers: [{ id: 'c1', name: 'Ibu Ratih' }],
  menus: [{ id: 'm1', name: 'Nasi ayam kecap', price: 15000 }],
  orders: [
    {
      id: 'o1', name: 'Pesanan rapat', customerId: 'c1', menuId: 'm1',
      kind: 'Khusus', portions: 20, due: '2026-12-14', status: 'Dikonfirmasi',
      invoice: 300000, reservation: { cost: 160000 },
    },
  ],
  payments: [
    { id: 'p1', orderId: 'o1', name: 'DP · Pesanan rapat', due: '2026-12-14', amount: 150000, type: 'Pemasukan', kind: 'DP', method: 'Transfer' },
    { id: 'p2', name: 'Gas LPG', due: '2026-12-14', amount: 25000, type: 'Pengeluaran', method: 'Tunai' },
  ],
};

describe('exportSpreadsheet', () => {
  test('menghitung ringkasan penjualan dan arus kas dengan benar', () => {
    const report = buildFinancialReportData(sampleWorkspace, { from: '2026-12-01', to: '2026-12-31' });
    expect(report.summaryRows.find(([k]) => k === 'Kas Masuk Periode (Rp)')?.[1]).toBe(150000);
    expect(report.summaryRows.find(([k]) => k === 'Kas Keluar Periode (Rp)')?.[1]).toBe(25000);
    expect(report.summaryRows.find(([k]) => k === 'Sisa Piutang Periode (Rp)')?.[1]).toBe(150000);
    expect(report.salesRows[1]).toEqual([
      '2026-12-14', 'Pesanan rapat', 'Ibu Ratih', 'Nasi ayam kecap', 'Khusus', 20, 'Dikonfirmasi', 300000, 150000, 150000,
    ]);
  });

  test('menghasilkan CSV UTF-8 BOM yang aman dari formula injection', () => {
    const injected = {
      ...sampleWorkspace,
      payments: [{ id: 'p3', name: '=CMD()', due: '2026-12-14', amount: 1000, type: 'Pengeluaran' }],
    };
    const csv = buildCsvReport(injected, { from: '2026-12-01', to: '2026-12-31' });
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("'=CMD()");
  });

  test('menghasilkan file XLSX valid dengan signature ZIP dan tiga worksheet', () => {
    const bytes = buildXlsxReport(sampleWorkspace, { from: '2026-12-01', to: '2026-12-31' });
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);
    const decoded = new TextDecoder().decode(bytes);
    expect(decoded).toContain('xl/workbook.xml');
    expect(decoded).toContain('xl/worksheets/sheet1.xml');
    expect(decoded).toContain('xl/worksheets/sheet2.xml');
    expect(decoded).toContain('xl/worksheets/sheet3.xml');
    expect(decoded).toContain('Pesanan rapat');
  });
});
