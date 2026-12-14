import { expect, it } from 'vitest';
import { acceptDemoInvite, findDemoInvite } from './demoInvites.js';

it('memvalidasi masa berlaku dan hanya menerima undangan demo sekali', () => {
  const workspace = { demoInvitations: [{ id: 'i', token: 'token', role: 'worker', expiresAt: 100 }] };
  expect(() => findDemoInvite(workspace, 'token', 100)).toThrow(/kedaluwarsa/);
  const next = acceptDemoInvite(workspace, 'token', 50);
  expect(() => acceptDemoInvite(next, 'token', 70)).toThrow(/dipakai/);
  expect(workspace.demoInvitations[0].acceptedAt).toBeUndefined();
});
