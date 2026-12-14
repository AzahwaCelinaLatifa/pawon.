import { minutesBetween, productionWindow } from './productionWindow.js';
import { orderRecipe } from './orderRecipe.js';
import { balanceDue, netPaid } from './invoices.js';
import { calculateIngredients, capacityForDay } from './calculations.js';

export function evaluateOrder(workspace, order, plan) {
  const reasons = [];
  const menu = workspace.menus.find((item) => item.id === order.menuId);
  const ingredients = menu && calculateIngredients(orderRecipe(menu, order), workspace.ingredients, order.portions);
  if (ingredients?.total == null) reasons.push('Lengkapi resep dan biaya bahan.');
  for (const row of ingredients?.rows ?? []) {
    if (row.missing > 0) reasons.push(row.name + ' kurang ' + row.missing + ' ' + row.unit + '.');
  }
  const { remaining } = capacityForDay(workspace, plan.start?.slice(0, 10) || order.due, order);
  if (remaining == null || remaining < order.portions) reasons.push('Kapasitas porsi pada tanggal ini belum mencukupi.');
  const cost = ingredients?.total == null ? null : ingredients.total + plan.extra;
  const committed = workspace.orders.filter((item) => item.status === 'Dikonfirmasi');
  const reserved = committed.reduce((total, item) => total + (item.reservation?.cashRequired ?? item.reservation?.cost ?? 0), 0);
  const cashMovement = (workspace.payments ?? []).reduce((sum, row) => sum + (row.type === 'Pemasukan' ? row.amount : -row.amount), 0);
  const cashRequired = plan.extra + (ingredients?.rows ?? []).reduce((sum, row) => sum + (row.missing ?? 0) * (row.price ?? 0), 0);
  if (!Number.isFinite(plan.extra) || plan.extra < 0) reasons.push('Lengkapi biaya tenaga, kemasan, overhead dan pengiriman.');
  if (workspace.setup.cash == null || cashRequired > workspace.setup.cash + cashMovement - reserved) reasons.push('Modal bebas belum mencukupi.');
  const revenue = menu?.price * order.portions;
  if (netPaid(workspace, order) > revenue) reasons.push('DP melebihi harga baru. Periksa refund terlebih dahulu.');
  if (!Number.isFinite(revenue) || revenue <= 0 || cost >= revenue) reasons.push('Periksa kembali harga jual dan biaya produksi.');
  if (!plan.start || !plan.end || !plan.deadline || plan.end <= plan.start || plan.deadline < plan.end || plan.deadline.slice(0, 10) !== order.due) reasons.push('Jadwal produksi dan tenggat pengiriman belum sesuai.');
  const startTime = plan.start?.slice(11, 16);
  const endTime = plan.end?.slice(11, 16);
  if (workspace.setup.opens && workspace.setup.closes && workspace.setup.opens < workspace.setup.closes &&
      (startTime < workspace.setup.opens || endTime > workspace.setup.closes || plan.start?.slice(0, 10) !== plan.end?.slice(0, 10))) {
    reasons.push('Jadwal produksi berada di luar jam kerja dapur.');
  }
  const expiry = plan.expires ? Date.parse(plan.expires + ':00+07:00') : null;
  if (expiry !== null && (!Number.isFinite(expiry) || expiry <= Date.now())) reasons.push('Masa berlaku penawaran sudah berakhir.');
  if (plan.expires && plan.start && plan.expires > plan.start) reasons.push('Masa berlaku harus berakhir sebelum produksi dimulai.');
  if (!plan.assignee || !plan.equipment?.trim()) reasons.push('Pilih tenaga dan isi unit alat yang akan dipakai.');
  const equipment = (value) => (value ?? '').split(',').map((unit) => unit.trim().toLocaleLowerCase('id-ID')).filter(Boolean);
  const units = new Set(equipment(plan.equipment));
  let window = null;
  if (plan.schedule) {
    const { units: count, minutesPerBatch, portionsPerBatch, packing, transit, buffer } = plan.schedule;
    const valid = [count, minutesPerBatch, portionsPerBatch].every((value) => Number.isInteger(value) && value > 0)
      && [packing, transit, buffer].every((value) => Number.isInteger(value) && value >= 0);
    if (!valid || units.size !== count) reasons.push('Masukkan durasi dan nama tiap alat paralel, dipisahkan koma.');
    else {
      window = productionWindow(order.portions, plan.schedule);
      if (minutesBetween(plan.start, plan.end) < window.cooking + packing) reasons.push('Slot produksi terlalu pendek untuk memasak dan mengemas.');
      if (minutesBetween(plan.end, plan.deadline) < transit + buffer) reasons.push('Waktu perjalanan dan buffer melewati tenggat.');
    }
  }
  for (const item of committed) {
    const other = item.reservation;
    if (other && other.start < plan.end && other.end > plan.start && (other.assignee === plan.assignee || equipment(other.equipment).some((unit) => units.has(unit)))) {
      reasons.push('Tenaga atau unit alat sudah terjadwal untuk ' + item.name + '.');
    }
  }
  return { reasons, ingredients, cost, revenue, cashRequired, window };
}

export function recordOffer(workspace, orderId, plan, confirm) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (!order || order.status !== (confirm ? 'Ditawarkan' : 'Draf')) throw new Error('Status pesanan berubah. Muat ulang pesanan.');
  const checkedPlan = confirm ? order.offer.plan : plan;
  const result = evaluateOrder(workspace, order, checkedPlan);
  if (result.reasons.length) throw new Error(result.reasons.join(' '));
  const materials = result.ingredients.rows.map(({ id, required }) => ({ id, required })).sort((a, b) => a.id.localeCompare(b.id));
  const changedRecipe = order.offer?.materials && JSON.stringify(order.offer.materials) !== JSON.stringify(materials);
  if (confirm && (order.offer.revenue !== result.revenue || order.offer.cost !== result.cost || changedRecipe)) throw new Error('Harga atau biaya berubah. Buat penawaran baru.');
  const offer = { plan: checkedPlan, revenue: result.revenue, cost: result.cost, materials };
  const changes = confirm ? { status: 'Dikonfirmasi', reservation: { ...checkedPlan, cost: result.cost, cashRequired: result.cashRequired, materials }, invoice: result.revenue } : { status: 'Ditawarkan', offer };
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
    kind: original.kind,
    payerId: original.payerId,
    notes: original.notes,
    variations: original.variations,
    status: 'Draf',
  };
  return { ...released, orders: [...released.orders, draft] };
}

