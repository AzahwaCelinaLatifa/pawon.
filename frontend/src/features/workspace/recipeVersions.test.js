import { it, expect } from 'vitest';
import { recordRecipeVersion } from './recipeVersions.js';

it('menyimpan takaran lama sebelum menerapkan versi resep baru', () => {
  const data = { menus: [{ id: 'm', ingredients: [{ id: 'b', quantity: 10 }] }] };
  const changes = { quantities: [15], batchSize: 2, wholeBatch: true, bufferPercent: 5 };
  const next = recordRecipeVersion(data, 'm', 1, changes);
  expect(next.menus[0].recipeHistory[0].ingredients[0].quantity).toBe(10);
  expect(next.menus[0].ingredients[0].quantity).toBe(15);
  expect(() => recordRecipeVersion(next, 'm', 1, changes)).toThrow(/berubah/);
});

it('memisahkan langkah memasak dan waktu tiap versi', () => {
  const data = {menus:[{id:'menu',ingredients:[{id:'rice',quantity:80}],instructions:'Kukus',equipmentTime:'25 menit'}]};
  const changes = {quantities:[90],batchSize:10,wholeBatch:false,bufferPercent:0,instructions:'Cuci\nKukus',equipmentTime:'30 menit'};
  const next = recordRecipeVersion(data,'menu',1,changes);
  expect(next.menus[0]).toMatchObject({instructions:'Cuci\nKukus',equipmentTime:'30 menit'});
  expect(next.menus[0].recipeHistory[0]).toMatchObject({instructions:'Kukus',equipmentTime:'25 menit'});
});
