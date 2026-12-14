const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
export const rupiah = (amount) => currency.format(amount);

export function quantityInStockUnit(quantity, enteredUnit, stockUnit) {
  if (!enteredUnit || enteredUnit === stockUnit) return quantity;
  if ((enteredUnit === 'kg' && stockUnit === 'g') || (enteredUnit === 'l' && stockUnit === 'ml')) return quantity * 1000;
  return null;
}

export function scaleRecipe(menu, portions) {
  const batch = menu.batchSize || 1;
  const produced = menu.wholeBatch ? Math.ceil(portions / batch) * batch : portions;
  return menu.ingredients.map((line) => ({
    id: line.id,
    quantity: line.quantity * produced * (1 + (menu.bufferPercent ?? 0) / 100) / ((line.yieldPercent ?? 100) / 100),
  }));
}

export function calculateIngredients(menu, ingredients, portions) {
  const aggregate = new Map();
  for (const line of scaleRecipe(menu, portions)) {
    aggregate.set(line.id, (aggregate.get(line.id) ?? 0) + line.quantity);
  }
  const rows = [...aggregate].map(([id, required]) => {
    const ingredient = ingredients.find((item) => item.id === id);
    if (!ingredient) return { id, name: 'Bahan belum tercatat', required, stock: null, missing: null, cost: null };
    return { ...ingredient, required, missing: Math.max(required - ingredient.stock, 0), cost: ingredient.price == null ? null : required * ingredient.price };
  });
  const complete = rows.length > 0 && rows.every(({ cost }) => cost !== null);
  const total = complete ? rows.reduce((sum, { cost }) => sum + cost, 0) : null;
  return { rows, total, unitCost: total == null ? null : total / portions };
}

export function recommendPrice(cost, percent) {
  if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(percent) || percent < 0 || percent >= 100) return null;
  return Math.ceil(cost / (1 - percent / 100) / 500) * 500;
}

export function capacityForDay(workspace, date, candidate = null, now = new Date()) {
  const capacity = workspace.setup.portions;
  const orders = workspace.orders.filter((order) => (order.reservation?.start?.slice(0, 10) ?? order.due) === date && order.status === 'Dikonfirmasi');
  const committed = orders.reduce((sum, order) => sum + order.portions, 0);
  const daily = orders.filter((order) => order.kind === 'Harian').reduce((sum, order) => sum + order.portions, 0);
  const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(now);
  const localTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
  const cutoff = workspace.setup.dailyCutoff;
  const beforeCutoff = date > localDate || (date === localDate && (!cutoff || localTime < cutoff));
  const target = workspace.setup.dailyReserve ?? 0;
  const reserved = beforeCutoff ? Math.max(target - daily - (candidate?.kind === 'Harian' ? candidate.portions : 0), 0) : 0;
  return { capacity, committed, reserved, remaining: capacity == null ? null : Math.max(capacity - committed - reserved, 0) };
}

