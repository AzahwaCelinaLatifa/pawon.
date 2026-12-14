import { it, expect } from 'vitest';
import { recordProduction } from './production.js';
import { advanceFulfillment } from './fulfillment.js';
import { reservedStock } from './purchases.js';

it('menghitung bahan terpakai dan menunggu hasil tambahan sebelum pengemasan', () => {
  const actor = { name: 'Sari', permissions: [] };
  const id = 'production-o';
  const data = { orders: [{ id: 'o', portions: 40, status: 'Dikonfirmasi', reservation: { assignee: 'Sari', materials: [{ id: 'ayam', required: 4 }] } }],
    ingredients: [{ id: 'ayam', name: 'Ayam', stock: 6 }], movements: [], tasks: [{ id, orderId: 'o', assignee: 'Sari', status: 'Sedang dikerjakan' }] };
  const first = { portions: 38, sequence: 0, used: { ayam: 4.2 }, reason: 'Dua porsi rusak' };
  const pack = { action: 'pack', method: 'Antar', packed: 40, destination: 'Kantor' };
  const partial = recordProduction(data, id, actor, first);
  expect(partial.ingredients[0].stock).toBeCloseTo(5.8);
  expect(reservedStock(partial, 'ayam')).toBe(0);
  expect(() => recordProduction(partial, id, actor, first)).toThrow(/berubah/);
  expect(() => advanceFulfillment(partial, 'o', actor, pack)).toThrow(/memasak/);
  const done = recordProduction(partial, id, actor, { sequence: 1, portions: 2, used: { ayam: 0.2 }, reason: '' });
  expect(done.ingredients[0].stock).toBeCloseTo(5.6);
  expect(done.tasks[0].status).toBe('Selesai');
  expect(advanceFulfillment(done, 'o', actor, pack).orders[0].fulfillment.stage).toBe('Dikemas');
});
