export function recordRecipeVersion(workspace, menuId, expectedVersion, changes, now = new Date().toISOString()) {
  const menu = workspace.menus.find(({ id }) => id === menuId);
  if (!menu || (menu.recipeVersion ?? 1) !== expectedVersion) throw new Error('Resep sudah berubah. Muat ulang versi terbaru.');
  if (changes.quantities.length !== menu.ingredients.length || changes.quantities.some((value) => !Number.isFinite(value) || value <= 0)) throw new Error('Takaran tiap bahan harus lebih dari nol.');
  if (!Number.isSafeInteger(changes.batchSize) || changes.batchSize < 1 || changes.bufferPercent < 0 || changes.bufferPercent > 100) throw new Error('Periksa jumlah hasil produksi dan cadangan bahan.');
  const recipe = {
    recipeVersion: expectedVersion + 1,
    ingredients: menu.ingredients.map((item, index) => ({ ...item, quantity: changes.quantities[index] })),
    batchSize: changes.batchSize,
    wholeBatch: changes.wholeBatch,
    bufferPercent: changes.bufferPercent,
    instructions: changes.instructions ?? menu.instructions,
    equipmentTime: changes.equipmentTime ?? menu.equipmentTime,
    recipeHistory: [...(menu.recipeHistory ?? []), {
      version: expectedVersion, replacedAt: now, ingredients: menu.ingredients,
      instructions: menu.instructions, equipmentTime: menu.equipmentTime,
      batchSize: menu.batchSize, wholeBatch: menu.wholeBatch, bufferPercent: menu.bufferPercent,
    }],
  };
  return { ...workspace, menus: workspace.menus.map((item) => item.id === menuId ? { ...item, ...recipe } : item) };
}
