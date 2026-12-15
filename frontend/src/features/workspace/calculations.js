import { unitOf } from './product.js';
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

export function capacityForDay(workspace, date, candidate = null, now = new Date()) {
  const {setup,menus=[]}=workspace;
  const menuFor = order=>menus.find(menu=>menu.id===order?.menuId);
  const unit=unitOf(menuFor(candidate),setup);
  const dayLimit=menu=>menu?.dayLimit || (unitOf(menu,setup)===unitOf(null,setup) ? setup.portions : null);
  const capacity=dayLimit(menuFor(candidate));
  const orders = workspace.orders.filter(order=>(order.reservation?.start?.slice(0,10)??order.due)===date && order.status==='Dikonfirmasi');
  // Satu hari kerja dibagi menurut kapasitas masing-masing produk.
  const load = order=>(order.reservation?.produced??order.portions)/(dayLimit(menuFor(order))||0);
  const used = orders.reduce((sum,order)=>sum+load(order),0);
  const daily = orders.filter(order=>order.kind==='Harian').reduce((sum,order)=>sum+load(order),0);
  const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(now);
  const localTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
  const cutoff = workspace.setup.dailyCutoff;
  const beforeCutoff = date > localDate || (date === localDate && (!cutoff || localTime < cutoff));
  const target=(setup.dailyReserve||0)/(setup.portions||1);
  const held=beforeCutoff?Math.max(0,target-daily-(candidate?.kind==='Harian'?load(candidate):0)):0;
  const valid=capacity>0 && Number.isFinite(used);
  const committed=valid?Math.ceil(used*capacity-1e-9):0;
  const reserved=valid?Math.max(0,Math.ceil((used+held)*capacity-1e-9)-committed):0;
  const mixed=menus.some(menu=>unitOf(menu,setup)!==unit || dayLimit(menu)!==capacity);
  return {capacity:valid?capacity:null,unit,committed,reserved,mixed,remaining:valid?Math.max(0,capacity-committed-reserved):null};
}
