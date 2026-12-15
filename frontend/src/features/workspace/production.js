export function recordProduction(data, taskId, actor, result) {
  const task = data.tasks.find((row) => row.id === taskId);
  const order = data.orders.find((row) => row.id === task?.orderId);
  if (task?.status !== 'Sedang dikerjakan' || order?.status !== 'Dikonfirmasi') throw new Error('Periksa status produksi terbaru.');
  if (!actor.permissions.includes('kitchen') && task.assignee !== actor.name) throw new Error('Tugas ini milik anggota lain.');
  const previous = order.production ?? { portions: 0, batches: [] };
  if (result.sequence !== previous.batches.length) throw new Error('Hasil batch berubah.');
  const portions = previous.portions + result.portions;
  if (!Number.isSafeInteger(result.portions) || result.portions < 0 || (portions !== order.portions && !result.reason.trim())) throw new Error('Periksa hasil dan alasan selisih.');
  const materials = order.reservation.materials;
  const at = new Date().toISOString();
  const movements = [];
  const ingredients = data.ingredients.map((item) => {
    const material = materials.find((row) => row.id === item.id);
    if (!material) return item;
    const used = result.used[item.id];
    const allocated = previous.batches.length ? 0 : material.required;
    if (!Number.isFinite(used) || used < 0 || used > item.stock + allocated) throw new Error('Periksa pemakaian ' + item.name + '.');
    movements.push({ id: crypto.randomUUID(), orderId: order.id, ingredientId: item.id, name: 'Pemakaian produksi', quantity: used, at });
    return { ...item, stock: item.stock + allocated - used };
  });
  if (movements.length !== materials.length) throw new Error('Bahan produksi belum tersedia.');
  const prices=Object.fromEntries(data.ingredients.filter(i=>materials.some(m=>m.id===i.id)).map(i=>[i.id,i.price]));
  const batch = { prices, checklist:result.checklist, portions: result.portions, reason: result.reason.trim(), used: result.used, actor: actor.name, at };
  return { ...data, ingredients, movements: [...data.movements, ...movements],
    orders: data.orders.map((row) => row.id === order.id ? { ...row, production: { portions, batches: [...previous.batches, batch] } } : row),
    tasks: data.tasks.map((row) => row.id === task.id && portions >= order.portions ? { ...row, status: 'Selesai' } : row) };
}
