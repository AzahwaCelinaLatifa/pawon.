import { expect, it } from 'vitest';
import { minutesBetween, productionWindow } from './productionWindow.js';

it('menghitung batch paralel serta durasi kemas, jalan dan buffer', () => {
  const result = productionWindow(100, { units: 2, portionsPerBatch: 30, minutesPerBatch: 40, packing: 30, transit: 30, buffer: 15 });
  expect(result).toEqual({ batch: 4, cooking: 80, prep: 155 });
  expect(minutesBetween('2027-01-02T10:15', '2027-01-02T11:30')).toBe(75);
});
