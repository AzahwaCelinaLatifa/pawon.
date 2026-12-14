import { dateInJakarta } from '../../services/workspace.js';

export function netPaid(workspace, order) {
  return (workspace.payments ?? []).filter((payment) => payment.orderId === order.id)
    .reduce((sum, payment) => sum + (payment.type === 'Pemasukan' ? payment.amount : payment.kind === 'Refund' ? -payment.amount : 0), 0);
}

export function balanceDue(workspace, order) {
  return order.invoice - netPaid(workspace, order);
}

export function depositLimit(workspace, order) {
  const menu = workspace.menus.find(item => item.id === order.menuId);
  const total = order.offer?.revenue ?? menu?.price * order.portions;
  return Number.isSafeInteger(total) && total > 0 ? total : 0;
}

function sameEntry(workspace, orderId, entry) {
  const saved = workspace.payments.find(item => item.id === entry.id);
  if (!saved) return false;
  if (saved.orderId !== orderId || Object.keys(entry).some(key => entry[key] !== saved[key]))
    throw new Error('ID pembayaran sudah dipakai untuk transaksi lain.');
  return true;
}

export function addPayment(workspace, orderId, payment) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (sameEntry(workspace, orderId, payment)) return workspace;
  if (order && ['Draf', 'Ditawarkan'].includes(order.status)) {
    if (payment.kind !== 'DP' || !payment.due || payment.due > dateInJakarta())
      throw new Error('Sebelum konfirmasi, catat hanya DP yang sudah diterima.');
    const payerId = order.payerId || order.customerId;
    if (!workspace.customers.some(customer => customer.id === payerId)) throw new Error('Penanggung tagihan belum tersedia.');
    if (!Number.isSafeInteger(payment.amount) || payment.amount <= 0 || payment.amount > depositLimit(workspace, order) - netPaid(workspace, order))
      throw new Error('Periksa harga menu dan sisa nominal DP.');
    const deposit = { ...payment, orderId, payerId, advance:true, name:'DP · ' + order.name, type:'Pemasukan' };
    return { ...workspace, payments:[...workspace.payments, deposit] };
  }
  if (order?.status !== 'Dikonfirmasi' || !Number.isSafeInteger(order.invoice)) throw new Error('Tagihan belum tersedia.');
  if (!Number.isSafeInteger(payment.amount) || payment.amount <= 0 || payment.amount > balanceDue(workspace, order)) throw new Error('Nominal harus positif dan tidak melebihi sisa tagihan.');
  if (payment.kind === 'Pelunasan' && payment.amount !== balanceDue(workspace, order)) throw new Error('Pelunasan harus sesuai sisa tagihan.');
  const row = { ...payment, orderId, name: payment.kind + ' · ' + order.name, type: 'Pemasukan' };
  return { ...workspace, payments: [...workspace.payments, row] };
}


export function refundPayment(workspace, orderId, refund) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (!['Draf','Ditawarkan','Dikonfirmasi'].includes(order?.status) || !refund.reason?.trim()) throw new Error('Pilih pesanan aktif dan isi alasan refund.');
  if (sameEntry(workspace, orderId, { ...refund, kind:'Refund' })) return workspace;
  if (order.status !== 'Dikonfirmasi' && refund.due > dateInJakarta()) throw new Error('Catat hanya refund yang sudah diberikan.');
  const paid = netPaid(workspace, order);
  if (!Number.isSafeInteger(refund.amount) || refund.amount <= 0 || refund.amount > paid) throw new Error('Refund melebihi pembayaran bersih atau nominal tidak valid.');
  return { ...workspace, payments: [...workspace.payments, { ...refund, orderId, kind: 'Refund', type: 'Pengeluaran', name: 'Refund · ' + order.name }] };
}

export function invoiceGroups(workspace) {
  const groups = new Map();
  for (const order of workspace.orders) {
    if (order.status !== 'Dikonfirmasi' || !Number.isSafeInteger(order.invoice)) continue;
    const id = order.payerId || order.customerId;
    if (!id) continue;
    const orders = groups.get(id) ?? [];
    orders.push(order);
    groups.set(id, orders);
  }
  return groups;
}

export function allocatePayment(workspace, payerId, payment) {
  if (workspace.payments.some((row) => row.allocationId === payment.id)) return workspace;
  const allocations = previewAllocation(workspace, payerId, payment.amount);
  let next = workspace;
  for (const { order, amount } of allocations) {
    next = addPayment(next, order.id, { ...payment, id: payment.id + '-' + order.id, allocationId: payment.id, amount, kind: 'Alokasi pembayaran' });
  }
  return next;
}

export function previewAllocation(workspace, payerId, amount) {
  const open = [...(invoiceGroups(workspace).get(payerId) ?? [])]
    .sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id))
    .map((order) => ({ order, remaining: balanceDue(workspace, order) }))
    .filter(({ remaining }) => remaining > 0);
  const outstanding = open.reduce((sum, row) => sum + row.remaining, 0);
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > outstanding) throw new Error('Nominal melebihi total saldo terbuka atau tidak valid.');
  let unassigned = amount;
  const allocations = [];
  for (const { order, remaining } of open) {
    if (!unassigned) break;
    const allocated = Math.min(unassigned, remaining);
    allocations.push({ order, amount: allocated });
    unassigned -= allocated;
  }
  return allocations;
}
