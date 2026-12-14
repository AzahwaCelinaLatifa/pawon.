import { expect, it } from 'vitest';
import { advanceFulfillment, deliveryGroups } from './fulfillment.js';

const workspace = { orders: [{ id: 'o', status: 'Dikonfirmasi', invoice: 10000, portions: 2, reservation: { assignee: 'Sari' } }], payments: [] };
const actor = { name: 'Sari', permissions: [] };
const pack = { action: 'pack', method: 'Ambil sendiri', packed: 2, destination: 'Dapur' };

it('mengelompokkan pengantaran berdasarkan tenggat dan tujuan', () => {
  const base = { portions: 2, due: '2026-12-15', fulfillment: { method: 'Antar', stage: 'Dikemas', destination: 'Gedung A' } };
  const groups = deliveryGroups([base, { ...base, fulfillment: { ...base.fulfillment, destination: 'gedung  A' } },
    { ...base, due: '2026-12-16' }, { ...base, fulfillment: { ...base.fulfillment, method: 'Ambil sendiri' } }]);
  expect(groups.map((group) => group.portions)).toEqual([4, 2]);
});

it('menahan serah terima sampai masalah diselesaikan dan menyimpan tindak lanjut', () => {
  const packed = advanceFulfillment(workspace, 'o', actor, { ...pack, method: 'Antar' });
  const departed = advanceFulfillment(packed, 'o', actor, { action: 'depart' });
  const issue = advanceFulfillment(departed, 'o', actor, { action: 'issue', detail: 'Satu kotak tertinggal', followUp: 'Hubungi pengantar' });
  expect(() => advanceFulfillment(issue, 'o', actor, { action: 'receive', recipient: 'Ratih' })).toThrow(/masalah/);
  const resolved = advanceFulfillment(issue, 'o', actor, { action: 'resolve', resolution: 'Kotak sudah tiba' });
  const done = advanceFulfillment(resolved, 'o', actor, { action: 'receive', recipient: 'Ratih' });
  expect(done.orders[0].fulfillment.history[3].resolution).toBe('Kotak sudah tiba');
});

it('mencatat pengambilan tanpa keberangkatan dan memisahkan status pembayaran', () => {
  const packed = advanceFulfillment(workspace, 'o', actor, pack);
  expect(() => advanceFulfillment(packed, 'o', actor, { action: 'depart' })).toThrow();
  const received = advanceFulfillment(packed, 'o', actor, { action: 'receive', recipient: 'Ratih' });
  expect(received.orders[0].fulfillment.stage).toBe('Diserahkan');
  expect(received.payments).toEqual([]);
  expect(received.orders[0].fulfillment.history).toHaveLength(2);
});

it('menolak jumlah kemasan kurang dan pekerja yang tidak ditugaskan', () => {
  expect(() => advanceFulfillment(workspace, 'o', actor, { ...pack, packed: 1 })).toThrow();
  expect(() => advanceFulfillment(workspace, 'o', { ...actor, name: 'Dewi' }, pack)).toThrow();
});

it('menahan pengemasan bila checklist penerima belum lengkap', () => {
  const entries = [{ name: 'Ratih', quantity: 2, checked: false }];
  expect(() => advanceFulfillment(workspace, 'o', actor, { ...pack, entries })).toThrow(/tercentang/);
  const packed = advanceFulfillment(workspace, 'o', actor, { ...pack, entries: [{ ...entries[0], checked: true }] });
  expect(packed.orders[0].fulfillment.entries[0].name).toBe('Ratih');
});
