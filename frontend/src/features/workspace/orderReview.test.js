import { describe, expect, it } from 'vitest';
import { recordOffer, cancelReservation, confirmOffers, reopenConfirmedOrder } from './orderReview.js';
import { addPayment, balanceDue, refundPayment } from './invoices.js';

const draft = { id: 'one', name: 'Acara', due: '2027-01-02', menuId: 'm', portions: 10, status: 'Draf' };
const workspace = {
  setup: { cash: 10000, portions: 50 }, menus: [{ id: 'm', price: 1000, ingredients: [{ id: 'b', quantity: 1 }] }],
  ingredients: [{ id: 'b', name: 'Beras', stock: 30, price: 100 }], tasks: [], payments: [], orders: [draft],
};
const plan={schedule:{units:1,portionsPerBatch:40,minutesPerBatch:30,packing:5,transit:5,buffer:0}, start: '2027-01-02T07:00', end: '2027-01-02T08:00', deadline: '2027-01-02T09:00', assignee: 'Sari', equipment: 'Kompor 1', extra: 500 };

describe('Penawaran dan tagihan', () => {
  it('menunda reservasi hingga persetujuan dan menolak konfirmasi ganda', () => {
    const offered = recordOffer(workspace, 'one', plan, false);
    expect(offered.ingredients).toEqual(workspace.ingredients);
    const confirmed = recordOffer(offered, 'one', plan, true);
    expect(confirmed.ingredients[0].stock).toBe(20);
    expect(confirmed.tasks).toHaveLength(1);
    expect(confirmed.orders[0].invoice).toBe(10000);
    expect(() => recordOffer(confirmed, 'one', plan, true)).toThrow();
  });
  it('memeriksa kembali stok saat konfirmasi', () => {
    const offered = recordOffer(workspace, 'one', plan, false);
    expect(() => recordOffer({ ...offered, ingredients: [{ ...workspace.ingredients[0], stock: 1 }] }, 'one', plan, true)).toThrow(/kurang/);
  });
  it('menolak bentrokan tenaga atau alat', () => {
    const confirmed = recordOffer(recordOffer(workspace, 'one', plan, false), 'one', plan, true);
    const next = { ...confirmed, orders: [...confirmed.orders, { ...draft, id: 'two' }] };
    expect(() => recordOffer(next, 'two', plan, false)).toThrow(/terjadwal/);
  });
  it('menghitung DP sekali dan menolak pembayaran berlebih', () => {
    const confirmed = recordOffer(recordOffer(workspace, 'one', plan, false), 'one', plan, true);
    const payment = { id: 'dp', amount: 4000, kind: 'DP' };
    const paid = addPayment(confirmed, 'one', payment);
    expect(addPayment(paid, 'one', payment)).toBe(paid);
    expect(balanceDue(paid, paid.orders[0])).toBe(6000);
    expect(() => addPayment(paid, 'one', { ...payment, id: 'two', amount: 6001 })).toThrow();
  });
});


it('mengembalikan bahan dan menjaga histori pesanan saat dibatalkan sebelum produksi', () => {
  const confirmed = recordOffer(recordOffer(workspace, 'one', plan, false), 'one', plan, true);
  const cancelled = cancelReservation(confirmed, 'one', 'Acara ditunda');
  expect(cancelled.ingredients).toEqual(workspace.ingredients);
  expect(cancelled.tasks[0].status).toBe('Dibatalkan');
  expect(cancelled.orders[0].cancellation.reason).toBe('Acara ditunda');
  expect(() => cancelReservation(cancelled, 'one', 'Ulang')).toThrow();
});


it('mempertahankan riwayat DP dan refund hingga pesanan dibatalkan', () => {
  const confirmed = recordOffer(recordOffer(workspace, 'one', plan, false), 'one', plan, true);
  const paid = addPayment(confirmed, 'one', { id: 'dp', amount: 4000, kind: 'DP' });
  expect(() => cancelReservation(paid, 'one', 'Acara ditunda')).toThrow(/pembayaran/);
  const refunded = refundPayment(paid, 'one', { id: 'refund', amount: 4000, reason: 'Acara ditunda' });
  expect(balanceDue(refunded, refunded.orders[0])).toBe(10000);
  expect(cancelReservation(refunded, 'one', 'Acara ditunda').payments).toHaveLength(2);
  expect(() => refundPayment(refunded, 'one', { id: 'refund2', amount: 1, reason: 'Ulang' })).toThrow();
});


it('membatalkan konfirmasi gabungan bila satu jadwal bentrok', () => {
  const second = { ...draft, id: 'two' };
  const initial = { ...workspace, orders: [draft, second] };
  const offered = recordOffer(recordOffer(initial, 'one', plan, false), 'two', plan, false);
  expect(() => confirmOffers(offered, ['one', 'two'])).toThrow(/terjadwal/);
  expect(offered.orders.map((order) => order.status)).toEqual(['Ditawarkan', 'Ditawarkan']);
  expect(offered.ingredients).toEqual(initial.ingredients);
});

it('menghubungkan draf revisi ke histori asli dan melepas reservasi', () => {
  const confirmed = recordOffer(recordOffer(workspace, 'one', plan, false), 'one', plan, true);
  const next = reopenConfirmedOrder(confirmed, 'one', 'Perubahan jadwal', 'rev');
  expect(next.orders[0].status).toBe('Dibatalkan');
  expect(next.orders[1]).toMatchObject({ id: 'rev', status: 'Draf', previousOrderId: 'one' });
  expect(next.ingredients).toEqual(workspace.ingredients);
});
