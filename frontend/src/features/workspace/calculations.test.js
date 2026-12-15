import { describe, expect, it } from 'vitest';
import { quantityInStockUnit, calculateIngredients, capacityForDay } from './calculations.js';
import { priceAdvice } from './economics.js';

describe('Perhitungan dapur', () => {
  it('menggabungkan bahan identik sebelum membandingkan stok', () => {
    const result = calculateIngredients({ ingredients: [{ id: 'rice', quantity: 80 }, { id: 'rice', quantity: 20 }] }, [{ id: 'rice', stock: 900, price: 10 }], 10);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({ required: 1000, missing: 100, cost: 10000 });
    expect(result.unitCost).toBe(1000);
  });

  it('menandai biaya yang belum bisa dihitung', () => {
    expect(calculateIngredients({ ingredients: [{ id: 'rice', quantity: 80 }] }, [], 10).total).toBeNull();
  });

  it('menghitung saran harga dari margin harga jual', () => {
    expect(priceAdvice(10000, 20).suggested).toBe(12500);
    expect(priceAdvice(10000, 100)).toBeNull();
  });

  it('mengurangi kapasitas dari pesanan terkonfirmasi pada hari yang sama', () => {
    const orders = [
      { due: '2026-12-10', status: 'Dikonfirmasi', portions: 75 },
      { due: '2026-12-11', status: 'Draf', portions: 90 },
      { due: '2026-12-11', status: 'Dikonfirmasi', portions: 40 },
    ];
    expect(capacityForDay({ setup: { portions: 150 }, orders }, '2026-12-11').remaining).toBe(110);
    expect(capacityForDay({ setup: {}, orders }, '2026-12-11').remaining).toBeNull();
  });
});


it('mengonversi satuan yang kompatibel dan menghitung yield, buffer serta batch sekali', () => {
  expect(quantityInStockUnit(0.5, 'kg', 'g')).toBe(500);
  expect(quantityInStockUnit(0.5, 'l', 'ml')).toBe(500);
  expect(quantityInStockUnit(1, 'l', 'g')).toBeNull();
  const menu = { wholeBatch: true, batchSize: 5, bufferPercent: 10, ingredients: [{ id: 'rice', quantity: 100, yieldPercent: 80 }] };
  const result = calculateIngredients(menu, [{ id: 'rice', stock: 1000, price: 8 }], 6);
  expect(result.rows[0].required).toBeCloseTo(1375);
  expect(result.rows[0].missing).toBeCloseTo(375);
});

it('membulatkan HPP Rp18.500 dan target 25 persen sesuai contoh v2.2', () => {
  expect(priceAdvice(18500, 25).suggested).toBe(25000);
});

it('mengalokasikan cadangan harian sekali dan melepasnya setelah cutoff WIB', () => {
  const due = '2026-12-11';
  const workspace = { setup: { portions: 150, dailyReserve: 90, dailyCutoff: '09:00' }, orders: [{ due, status: 'Dikonfirmasi', kind: 'Harian', portions: 40 }] };
  const beforeCutoff = new Date('2026-12-11T01:59:00Z');
  const afterCutoff = new Date('2026-12-11T02:00:00Z');
  expect(capacityForDay(workspace, due, null, beforeCutoff)).toMatchObject({ reserved: 50, remaining: 60 });
  expect(capacityForDay(workspace, due, { kind: 'Harian', portions: 20 }, beforeCutoff)).toMatchObject({ reserved: 30, remaining: 80 });
  expect(capacityForDay(workspace, due, null, afterCutoff)).toMatchObject({ reserved: 0, remaining: 110 });
});

it('membebankan kapasitas pada tanggal produksi meskipun diantar hari berikutnya', () => {
  const workspace = { setup: { portions: 150 }, orders: [{ due: '2026-12-13', status: 'Dikonfirmasi', portions: 90, reservation: { start: '2026-12-12T12:00' } }] };
  expect(capacityForDay(workspace, '2026-12-12').remaining).toBe(60);
  expect(capacityForDay(workspace, '2026-12-13').remaining).toBe(150);
});
