import { expect, it } from 'vitest';
import { orderRecipe, reviseDraft } from './orderRecipe.js';
import { scaleRecipe } from './calculations.js';

it('menggunakan variasi yang sama pada perhitungan bahan dan menyimpan versi lama', () => {
  const menu = { id: 'm', ingredients: [{ id: 'rice', quantity: 100 }, { id: 'chicken', quantity: 80 }, { id: 'sauce', quantity: 5 }] };
  const original = { id: 'o', status: 'Draf', portions: 6, menuId: 'm', due: '2027-01-01' };
  const workspace = { menus: [menu], orders: [original], customers: [{ id: 'payer' }], ingredients: ['rice', 'chicken', 'sauce', 'egg'].map((id) => ({ id, unit: 'g' })) };
  const revised = reviseDraft(workspace, 'o', { due: '2027-01-02', portions: 4, payerId: 'payer', variations: { 0: 'half', 1: 'replace:egg', 2: 'none' } });
  expect(scaleRecipe(orderRecipe(menu, revised.orders[0]), 4)).toEqual([{ id: 'rice', quantity: 200 }, { id: 'egg', quantity: 320 }]);
  expect(revised.orders[0].revisions[0]).toMatchObject({ due: original.due, portions: 6 });
  expect(workspace.orders[0]).toBe(original);
});
