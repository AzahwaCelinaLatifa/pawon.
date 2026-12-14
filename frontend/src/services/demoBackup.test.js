import { expect, it } from 'vitest';
import { decodeBackup, encodeBackup } from './demoBackup.js';

it('memulihkan data contoh dan menghapus tautan undangan dari cadangan', () => {
  const data = {
    setup: { name: 'Dapur', portions: 150, cash: 10000 },
    customers: [], ingredients: [], menus: [], orders: [], tasks: [], movements: [],
    deliveries: [], payments: [], issues: [], team: [], demoInvitations: [{ token: 'demo' }],
  };
  expect(decodeBackup(encodeBackup(data))).toEqual({ ...data, demoInvitations: [] });
  expect(() => decodeBackup('{"format":"pawon-demo","version":2}')).toThrow(/cadangan/);
  expect(() => decodeBackup(encodeBackup({ ...data, customers: [{ id: 'one' }, { id: 'one' }] }))).toThrow(/ganda/);
});
