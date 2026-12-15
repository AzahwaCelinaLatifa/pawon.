import { evaluateOrder } from './decision.js';
import { balanceDue } from './invoices.js';
export { evaluateOrder };

export function recordOffer(workspace, orderId, plan, confirm) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (!order || order.status !== (confirm ? 'Ditawarkan' : 'Draf')) throw new Error('Status pesanan berubah. Muat ulang pesanan.');
  const checkedPlan = confirm ? order.offer.plan : plan;
  const result = evaluateOrder(workspace, order, checkedPlan);
  if (result.reasons.length) throw new Error(result.reasons.join(' '));
  const menu = workspace.menus.find(item=>item.id===order.menuId);
  const materials = result.ingredients.rows.map(({ id, required, name, unit, price }) => ({ id, required, name, unit, price })).sort((a, b) => a.id.localeCompare(b.id));
  const changedRecipe = order.offer?.materials && (order.offer.recipeVersion !== (menu.recipeVersion??1) || order.offer.materials.length !== materials.length || materials.some((m,i)=>m.id!==order.offer.materials[i].id || m.required!==order.offer.materials[i].required || m.price!==order.offer.materials[i].price));
  if (confirm && (order.offer.revenue !== result.revenue || order.offer.cost !== result.cost || changedRecipe)) throw new Error('Harga atau biaya berubah. Buat penawaran baru.');
  const offer = { recipeVersion:menu.recipeVersion??1, plan: checkedPlan, revenue: result.revenue, cost: result.cost, materials };
  const changes = confirm ? { status: 'Dikonfirmasi', unit:result.capacity.unit, reservation: { ...checkedPlan, produced:result.produced, cost: result.cost, cashRequired: result.cashRequired, materials }, invoice: result.revenue } : { status: 'Ditawarkan', offer };
  const next = { ...workspace, orders: workspace.orders.map((item) => item.id === orderId ? { ...item, ...changes } : item) };
  if (!confirm) return next;
  const requirements = new Map(result.ingredients.rows.map((row) => [row.id, row.required]));
  next.ingredients = workspace.ingredients.map((item) => ({ ...item, stock: item.stock - (requirements.get(item.id) ?? 0) }));
  next.tasks = [...workspace.tasks, { id: 'production-' + order.id, orderId, name: 'Produksi ' + order.name, assignee: checkedPlan.assignee, due: checkedPlan.start.slice(0, 10), status: 'Belum dimulai' }];
  return next;
}


export function cancelReservation(workspace, orderId, reason) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (order?.status !== 'Dikonfirmasi' || !order.reservation?.materials) throw new Error('Reservasi tidak tersedia.');
  if (order.fulfillment?.stage) throw new Error('Pengemasan sudah dimulai. Periksa jumlah dan kondisi barang aktual.');
  if (!reason.trim()) throw new Error('Isi alasan pembatalan.');
  if (workspace.tasks.some((task) => task.orderId === orderId && task.status !== 'Belum dimulai')) throw new Error('Produksi sudah dimulai. Periksa penggunaan bahan aktual.');
  if (balanceDue(workspace, order) !== order.invoice) throw new Error('Periksa pembayaran pesanan sebelum membatalkan.');
  const materials = new Map(order.reservation.materials.map(({ id, required }) => [id, required]));
  return {
    ...workspace,
    orders: workspace.orders.map((item) => item.id === orderId ? { ...item, status: 'Dibatalkan', cancellation: { reason: reason.trim(), at: new Date().toISOString() } } : item),
    ingredients: workspace.ingredients.map((item) => ({ ...item, stock: item.stock + (materials.get(item.id) ?? 0) })),
    tasks: workspace.tasks.map((task) => task.orderId === orderId ? { ...task, status: 'Dibatalkan' } : task),
  };
}








export function confirmOffers(workspace, orderIds) {
  if (!orderIds.length || new Set(orderIds).size !== orderIds.length) throw new Error('Pilih penawaran yang berbeda.');
  return orderIds.reduce((next, id) => {
    try { return recordOffer(next, id, null, true); } catch (error) {
      const order = workspace.orders.find((item) => item.id === id);
      throw new Error((order?.name ?? 'Pesanan') + ' · ' + error.message);
    }
  }, workspace);
}

export function reopenConfirmedOrder(workspace, orderId, reason, revisionId) {
  const released = cancelReservation(workspace, orderId, reason);
  const original = workspace.orders.find(({ id }) => id === orderId);
  const draft = {
    id: revisionId,
    previousOrderId: orderId,
    name: original.name + ' · Revisi',
    customerId: original.customerId,
    menuId: original.menuId,
    portions: original.portions,
    due: original.due,
    kind: original.kind, handover: original.handover,
    payerId: original.payerId,
    notes: original.notes,
    variations: original.variations,
    status: 'Draf',
  };
  return { ...released, orders: [...released.orders, draft] };
}

