import { ApiError } from './identity.js';

// The application API only accepts explicitly declared actions.
const actions = Object.freeze({
  profile:'settings',setup:'settings',mode:'settings',permissions:'team',memberRole:'team',deactivate:'team',
  daily:'menu',stock:'kitchen',receive:'kitchen',recipe:'menu',fulfillment:'kitchen',
  confirm:'confirm',revise:'orders',orderStatus:'orders',
  completeMenu:'finance',routine:'finance',actual:'finance',settle:'finance',price:'finance',offer:'finance',cancel:'finance',reopen:'finance',
  pay:'finance',refund:'finance',allocate:'finance',
  task:'assigned',production:'assigned',read:'self',textSize:'self',
});
const collections=Object.freeze({
  customers:'orders',orders:'orders',ingredients:'kitchen',menus:'menu',tasks:'kitchen',
  purchases:'kitchen',issues:'self',payments:'finance',
});

export function authorize(actor,operation,payload) {
  const table=operation==='create' ? collections : actions;
  const key=operation==='create' ? payload.table : operation;
  const permission=typeof key==='string' && Object.hasOwn(table,key) ? table[key] : null;
  if (!permission || !['owner','admin','worker'].includes(actor.role)) throw new ApiError(403,'Akses tidak diizinkan.');
  if (permission==='self' || permission==='assigned') return;
  // Perubahan data menu berbiaya juga memerlukan izin keuangan.
  if (['price','routine','completeMenu'].includes(operation) && !actor.permissions.includes('menu')) {
    throw new ApiError(403,'Perlu izin mengelola menu.');
  }
  if (!actor.permissions.includes(permission)) throw new ApiError(403,'Akses tidak diizinkan.');
}
