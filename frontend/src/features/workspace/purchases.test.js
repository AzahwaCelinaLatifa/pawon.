import { expect, it } from 'vitest';
import { correctStock, receivePurchase, settlePurchase } from './purchases.js';

it('menghitung biaya rata-rata 3 kg dan 5 kg tanpa menerima pembelian dua kali', () => {
  const workspace = { ingredients: [{ id: 'ayam', stock: 3, price: 35000 }], purchases: [{ id: 'p', ingredientId: 'ayam', quantity: 5, price: 42000 }] };
  const next = receivePurchase(workspace, 'p');
  expect(next.ingredients[0]).toMatchObject({ stock: 8, price: 39375 });
  expect(workspace.ingredients[0].stock).toBe(3);
  expect(receivePurchase(next, 'p')).toBe(next);
});

it.each(['credit', 'cash'])('mencatat pengeluaran sekali sesuai waktu pembayaran %s', (terms) => {
  const data = { ingredients: [{ id: 'ayam', name: 'Ayam', stock: 0, price: 0 }], payments: [],
    purchases: [{ id: 'p', ingredientId: 'ayam', quantity: 6, price: 38000, terms }] };
  const received = receivePurchase(data, 'p');
  expect(received.payments.length).toBe(terms === 'cash' ? 1 : 0);
  const paid = settlePurchase(received, 'p');
  expect(paid.payments[0].amount).toBe(228000);
  expect(settlePurchase(paid, 'p')).toBe(paid);
  expect(paid.movements).toHaveLength(1);
});

it('mengoreksi fisik tanpa melepaskan reservasi dan menolak koreksi kedaluwarsa', () => {
  const data = { ingredients: [{ id: 'ayam', stock: 6 }], movements: [],
    orders: [{ id: 'o', status: 'Dikonfirmasi', reservation: { materials: [{ id: 'ayam', required: 4 }] } }] };
  const next = correctStock(data, 'ayam', 10, 9, 'Selisih timbang', 'Rina');
  expect(next.ingredients[0].stock).toBe(5);
  expect(next.movements[0]).toMatchObject({ before: 10, after: 9, actor: 'Rina' });
  expect(() => correctStock(next, 'ayam', 10, 8, 'Hitung ulang', 'Rina')).toThrow(/berubah/);
  expect(() => correctStock(next, 'ayam', 9, 3, 'Hitung ulang', 'Rina')).toThrow(/alokasi/);
});
