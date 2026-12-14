export function balanceDue(workspace, order) {
  const paid = workspace.payments.filter((payment) => payment.orderId === order.id)
    .reduce((sum, payment) => sum + (payment.type === 'Pemasukan' ? payment.amount : payment.kind === 'Refund' ? -payment.amount : 0), 0);
  return order.invoice - paid;
}

export function addPayment(workspace, orderId, payment) {
  const order = workspace.orders.find((item) => item.id === orderId && item.status === 'Dikonfirmasi');
  if (!order || !Number.isSafeInteger(order.invoice)) throw new Error('Tagihan belum tersedia.');
  if (workspace.payments.some((item) => item.id === payment.id)) return workspace;
  if (!Number.isSafeInteger(payment.amount) || payment.amount <= 0 || payment.amount > balanceDue(workspace, order)) throw new Error('Nominal harus positif dan tidak melebihi sisa tagihan.');
  const row = { ...payment, orderId, name: payment.kind + ' · ' + order.name, type: 'Pemasukan' };
  return { ...workspace, payments: [...workspace.payments, row] };
}


export function refundPayment(workspace, orderId, refund) {
  const order = workspace.orders.find((item) => item.id === orderId && item.status === 'Dikonfirmasi');
  if (!order || !refund.reason?.trim()) throw new Error('Isi alasan refund untuk pesanan terkonfirmasi.');
  if (workspace.payments.some((item) => item.id === refund.id)) return workspace;
  const paid = order.invoice - balanceDue(workspace, order);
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
  const open = [...(invoiceGroups(workspace).get(payerId) ?? [])]
    .sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id))
    .map((order) => ({ order, remaining: balanceDue(workspace, order) }))
    .filter(({ remaining }) => remaining > 0);
  const outstanding = open.reduce((sum, row) => sum + row.remaining, 0);
  if (!Number.isSafeInteger(payment.amount) || payment.amount <= 0 || payment.amount > outstanding) throw new Error('Nominal melebihi total saldo terbuka atau tidak valid.');
  let unassigned = payment.amount;
  let next = workspace;
  for (const { order, remaining } of open) {
    if (!unassigned) break;
    const amount = Math.min(unassigned, remaining);
    next = addPayment(next, order.id, { ...payment, id: payment.id + '-' + order.id, allocationId: payment.id, amount, kind: 'Alokasi pembayaran' });
    unassigned -= amount;
  }
  return next;
}
