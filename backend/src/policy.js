import { ApiError } from './identity.js';

// The application API only accepts explicitly declared actions.
const actions = Object.freeze({
  profile:'settings',setup:'settings',mode:'settings',permissions:'team',memberRole:'team',deactivate:'team',
  daily:'kitchen',stock:'kitchen',receive:'kitchen',recipe:'kitchen',fulfillment:'kitchen',
  confirm:'confirm',revise:'orders',orderStatus:'orders',
  settle:'finance',price:'finance',offer:'finance',cancel:'finance',reopen:'finance',
  pay:'finance',refund:'finance',allocate:'finance',
  task:'assigned',production:'assigned',read:'self',textSize:'self',
});
const collections=Object.freeze({
  customers:'orders',orders:'orders',ingredients:'kitchen',menus:'kitchen',tasks:'kitchen',
  purchases:'kitchen',issues:'self',payments:'finance',
});

export function authorize(actor,operation,payload) {
  const table=operation==='create' ? collections : actions;
  const key=operation==='create' ? payload.table : operation;
  const permission=typeof key==='string' && Object.hasOwn(table,key) ? table[key] : null;
  if (!permission || !['owner','admin','worker'].includes(actor.role)) throw new ApiError(403,'Akses tidak diizinkan.');
  if (permission==='self' || permission==='assigned') return;
  if (!actor.permissions.includes(permission)) throw new ApiError(403,'Akses tidak diizinkan.');
}
