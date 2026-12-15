import { netPaid } from './invoices.js';

export function orderRecipe(menu, order) {
  const variations = order.variations ?? {};
  return {
    ...menu,
    ingredients: menu.ingredients.flatMap((line, index) => {
      const selection = variations[index] ?? 'normal';
      if (selection === 'none') return [];
      if (selection === 'half') return [{ ...line, quantity: line.quantity / 2 }];
      if (selection.startsWith('replace:')) return [{ ...line, id: selection.slice(8) }];
      return [line];
    }),
  };
}

export function reviseDraft(workspace, orderId, revision) {
  const order = workspace.orders.find(({ id }) => id === orderId);
  if (order?.status !== 'Draf') throw new Error('Kembalikan penawaran ke draf sebelum mengubahnya.');
  const menu = workspace.menus.find(({ id }) => id === order.menuId);
  if (!menu || !Number.isInteger(revision.portions) || revision.portions <= 0 || !revision.due) throw new Error('Isi tanggal dan jumlah produk yang valid.');
  if (revision.payerId && !workspace.customers.some(({ id }) => id === revision.payerId)) throw new Error('Pilih penanggung tagihan yang tersedia.');
  const paid = netPaid(workspace, order);
  if (paid > 0 && ((revision.payerId || order.customerId) !== (order.payerId || order.customerId) || paid > menu.price * revision.portions))
    throw new Error('Periksa DP dan refund sebelum mengubah penanggung atau jumlah produk.');
  for (const [index, selection] of Object.entries(revision.variations)) {
    const original = workspace.ingredients.find(({ id }) => id === menu.ingredients[index]?.id);
    if (!original) throw new Error('Resep berubah. Buka ulang formulir revisi.');
    if (['normal', 'half', 'none'].includes(selection)) continue;
    const replacement = workspace.ingredients.find(({ id }) => 'replace:' + id === selection);
    if (!replacement || replacement.unit !== original.unit) throw new Error('Pengganti harus memakai satuan stok yang sama.');
  }
  return {
    ...workspace,
    orders: workspace.orders.map((item) => item.id !== orderId ? item : {
      ...item, ...revision,
      revisions: [...(item.revisions ?? []), {
        at: new Date().toISOString(), portions: item.portions, due: item.due,
        payerId: item.payerId, notes: item.notes, variations: item.variations,
      }],
    }),
  };
}
