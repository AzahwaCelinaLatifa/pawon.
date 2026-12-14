import { dateInJakarta } from '../../services/workspace.js';

export function reservedStock(workspace, ingredientId) {
  const finished = new Set((workspace.tasks ?? []).filter((task) => task.status === 'Selesai').map((task) => task.orderId));
  return (workspace.orders ?? []).filter((order) => order.status === 'Dikonfirmasi' && !order.production?.batches?.length && !finished.has(order.id))
    .flatMap((order) => order.reservation?.materials ?? [])
    .filter((material) => material.id === ingredientId)
    .reduce((sum, material) => sum + material.required, 0);
}

export function correctStock(workspace, id, expectedPhysical, actual, reason, actor) {
  const reserved = reservedStock(workspace, id);
  const item = workspace.ingredients.find((row) => row.id === id);
  if (!item || item.stock + reserved !== expectedPhysical) throw new Error('Stok berubah. Periksa jumlah terbaru.');
  if (!Number.isFinite(actual) || actual < reserved || !reason.trim()) throw new Error('Periksa stok aktual, alokasi pesanan dan alasan koreksi.');
  const movement = { id: crypto.randomUUID(), ingredientId: id, before: expectedPhysical, after: actual, name: 'Koreksi stok', reason: reason.trim(), actor, at: new Date().toISOString() };
  return { ...workspace, ingredients: workspace.ingredients.map((row) => row.id === id ? { ...row, stock: actual - reserved } : row), movements: [...workspace.movements, movement] };
}

export function settlePurchase(workspace, id) {
  const purchase = workspace.purchases.find((row) => row.id === id);
  if (!purchase?.received) throw new Error('Terima bahan terlebih dahulu.');
  if (purchase.paid) return workspace;
  const item = workspace.ingredients.find((row) => row.id === purchase.ingredientId);
  const payment = { id: 'purchase-' + id, purchaseId: id, name: 'Pembelian ' + item.name, due: dateInJakarta(), amount: Math.round(purchase.quantity * purchase.price), type: 'Pengeluaran' };
  return { ...workspace, purchases: workspace.purchases.map((row) => row.id === id ? { ...row, paid: true } : row), payments: [...(workspace.payments ?? []), payment] };
}

export function receivePurchase(workspace, purchaseId) {
  const purchase = (workspace.purchases ?? []).find(({ id }) => id === purchaseId);
  if (!purchase) throw new Error('Pembelian tidak ditemukan.');
  if (purchase.received) return workspace;
  const item = workspace.ingredients.find(({ id }) => id === purchase.ingredientId);
  if (!item || !Number.isFinite(purchase.quantity) || purchase.quantity <= 0 || !Number.isFinite(purchase.price) || purchase.price < 0) throw new Error('Periksa data bahan dan pembelian.');
  const stock = item.stock + purchase.quantity;
  const physical = item.stock + reservedStock(workspace, item.id);
  const price = physical > 0 && item.price == null ? null : (physical * (item.price ?? 0) + purchase.quantity * purchase.price) / (physical + purchase.quantity);
  const received = {
    ...workspace,
    ingredients: workspace.ingredients.map((ingredient) => ingredient.id === item.id ? { ...item, stock, price } : ingredient),
    purchases: workspace.purchases.map((row) => row.id === purchaseId ? { ...row, received: true } : row),
    movements: [...(workspace.movements ?? []), { id: 'receive-' + purchaseId, name: 'Penerimaan bahan', ingredientId: item.id, before: physical, after: physical + purchase.quantity, at: new Date().toISOString() }],
  };
  return purchase.terms === 'cash' ? settlePurchase(received, purchaseId) : received;
}

