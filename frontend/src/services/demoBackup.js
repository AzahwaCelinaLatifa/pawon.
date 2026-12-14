import { z } from 'zod';

const row = z.looseObject({ id: z.string().min(1) });
const tables = ['customers', 'ingredients', 'menus', 'orders', 'tasks', 'movements', 'deliveries', 'payments', 'issues', 'team'];
const workspace = z.looseObject({
  setup: z.looseObject({ name: z.string().min(1), portions: z.number().positive().nullable(), cash: z.number().nonnegative().nullable() }),
  ...Object.fromEntries(tables.map((table) => [table, z.array(row)])),
  ingredients: z.array(row.extend({ name: z.string(), unit: z.string(), stock: z.number().nonnegative(), price: z.number().nonnegative().nullable() })),
  menus: z.array(row.extend({ name: z.string(), price: z.number().nonnegative(), ingredients: z.array(z.looseObject({ id: z.string(), quantity: z.number().positive() })) })),
  orders: z.array(row.extend({ name: z.string(), menuId: z.string(), portions: z.number().int().positive(), due: z.iso.date(), status: z.enum(['Draf', 'Ditawarkan', 'Dikonfirmasi', 'Dibatalkan']) })),
  tasks: z.array(row.extend({ name: z.string(), due: z.iso.date(), assignee: z.string(), status: z.string() })),
  payments: z.array(row.extend({ due: z.iso.date(), amount: z.number().nonnegative(), type: z.enum(['Pemasukan', 'Pengeluaran']) })),
});
const envelope = z.object({ format: z.literal('pawon-demo'), version: z.literal(1), workspace });

export function encodeBackup(data) {
  const { demoInvitations: expiredInvitations, ...snapshot } = data;
  if (expiredInvitations) snapshot.demoInvitations = [];
  return JSON.stringify({ format: 'pawon-demo', version: 1, workspace: snapshot }, null, 2);
}

export function decodeBackup(text) {
  let parsed;
  try { parsed = envelope.parse(JSON.parse(text)); } catch { throw new Error('Berkas cadangan PAWON tidak valid atau versinya berbeda.'); }
  for (const table of tables) {
    const rows = parsed.workspace[table];
    if (new Set(rows.map(({ id }) => id)).size !== rows.length) throw new Error('Berkas memuat ID data yang ganda.');
  }
  return { ...parsed.workspace, demoInvitations: [] };
}
