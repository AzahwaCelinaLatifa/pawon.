export const units = ['porsi','kotak','buah','loyang','batch','toples','gram','pack','bungkus','botol','gelas','paket'];
export const handovers = ['Antar','Ambil sendiri','Sajikan'];
export const businessTypes = ['Katering','Nasi kotak','Snack box','Kue rumahan','Bakery','Prasmanan','Makanan satuan','Frozen food','Minuman','Lainnya'];
export const unitOf = (menu, setup) => menu?.unit || setup?.unit || 'porsi';
export const orderUnit = (data, order) => order.unit || unitOf(data.menus.find(m=>m.id===order.menuId),data.setup);

export function applySetup(data, input) {
  const { starter, ...fields } = input;
  const setup = { ...data.setup, ...fields, updatedAt:new Date().toISOString() };
  if (data.setup.unit && data.setup.unit !== setup.unit && data.menus.length)
    throw new Error('Satuan kapasitas awal sudah digunakan. Atur kapasitas per produk di menu.');
  const menus = data.menus.map(menu=>({ ...menu,unit:unitOf(menu,data.setup) }));
  if (starter) {
    if (menus.length || !setup.firstMenu) throw new Error('Periksa nama produk pertama atau buka daftar menu.');
    menus.push({ id:starter.id, name:setup.firstMenu, price:starter.price, unit:setup.unit, estimated:true,
      estimatedCost:starter.cost, updatedAt:setup.updatedAt, batchSize:1, wholeBatch:false, bufferPercent:0, ingredients:[], kind:'single' });
  }
  return { ...data,setup,menus };
}

export function finishRecipe(data, row) {
  const original = data.menus.find(menu=>menu.id===row.id);
  if (!original?.estimated || !row.ingredients.length) throw new Error('Periksa kembali produk dan bahan.');
  return { ...data, menus:data.menus.map(menu=>menu!==original ? menu : {
    ...original,...row,unit:original.unit,estimated:false,recipeVersion:2,updatedAt:new Date().toISOString(),
  }) };
}

export function setupLevel(data, menu) {
  if (!menu?.ingredients.length || !menu.ingredients.every(line=>data.ingredients.some(i=>i.id===line.id && Number.isFinite(i.price)))) return 'Mulai cepat';
  if (menu.routine && data.setup.cash != null && data.setup.margin != null && data.setup.portions && data.setup.opens && data.setup.closes) return 'Pengelolaan lengkap';
  return 'Operasional terstruktur';
}
