import { z } from 'zod';
import { ApiError } from './identity.js';
import { evaluateOrder, recordOffer, confirmOffers, cancelReservation, reopenConfirmedOrder } from '../../frontend/src/features/workspace/orderReview.js';
import { reviseDraft } from '../../frontend/src/features/workspace/orderRecipe.js';
import { addPayment, refundPayment, allocatePayment, netPaid } from '../../frontend/src/features/workspace/invoices.js';
import { correctStock, receivePurchase, settlePurchase } from '../../frontend/src/features/workspace/purchases.js';
import { recordRecipeVersion } from '../../frontend/src/features/workspace/recipeVersions.js';
import { recordProduction } from '../../frontend/src/features/workspace/production.js';
import { advanceFulfillment } from '../../frontend/src/features/workspace/fulfillment.js';

import {applySetup,finishRecipe,units,handovers,businessTypes} from '../../frontend/src/features/workspace/product.js';
import {costNames,closeCosts} from '../../frontend/src/features/workspace/economics.js';

const name = z.string().trim().min(1).max(240);
const id = z.string().regex(/^[a-z0-9-]{1,100}$/i);
const due = z.iso.date();
const positive = z.int().positive();
const money = z.int().nonnegative();
const empty = z.literal('');
const time = z.iso.time({ precision: -1 });
const dateTime = z.iso.datetime({ local: true, precision: -1 }).refine(value => value.length === 16);
const costs=z.object(Object.fromEntries(Object.keys(costNames).map(key=>[key,money])));
const schedule=z.object({ units:positive, portionsPerBatch:positive, minutesPerBatch:positive,
  packing:money, transit:money, buffer:money });
const plan = z.object({
  start: dateTime, end: dateTime, deadline: dateTime, expires: dateTime.or(empty).optional(),
  equipment: name, assignee: name, extra: money,
  schedule, costs:costs.optional(),
});
const recipe = { batchSize: positive, wholeBatch: z.boolean(), bufferPercent: z.number().min(0).max(100) };
const payment = z.object({ id, amount: positive, due, method: z.enum(['Tunai','Transfer','QRIS']) });
const permission = z.enum(['finance','tools','confirm','menu']);
const recordTypes = {
  customers: z.object({ id, name, subscription: z.enum(['Ya','Tidak']) }),
  orders: z.object({ id, name, customerId: id, menuId: id, handover:z.enum(handovers).optional(), due, portions: positive, kind: z.enum(['Khusus','Harian']).default('Khusus') }),
  ingredients: z.object({ id, name, stock: z.number().nonnegative(), price: z.number().nonnegative(), unit: z.enum(['g','ml','buah']) }),
  tasks: z.object({ id, name, due, assignee: name }),
  issues: z.object({ id, name }),
  payments: z.object({ id, name, due, expenseFor:id.optional(), amount: positive, type: z.enum(['Pemasukan','Pengeluaran']) }),
  purchases: z.object({ id, ingredientId: id, quantity: z.number().positive(), price: z.number().nonnegative(), terms: z.enum(['credit','cash']) }),
  menus: z.object({ id, name, price: money, ...recipe, unit:z.enum(units).optional(), dayLimit:positive.optional(),
    kind: z.enum(['package','single']).optional(),
    variation: z.string().trim().max(300).optional(),
    components: z.array(z.object({ category:z.string().trim().min(1).max(60), name:z.string().trim().min(1).max(100) })).max(30).optional(),
    photo: z.string().max(1200000).regex(/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/).or(z.string().regex(/^[a-f0-9-]{36}\/[a-f0-9-]{36}\.webp$/)).nullish(),
    ingredients: z.array(z.object({ id, quantity: z.number().positive(), yieldPercent: z.number().positive().max(100) })).min(1) }),
};

export function requirePermission(actor, permission) {
  if (!actor.permissions.includes(permission)) throw new ApiError(403, 'Akses tidak diizinkan.');
}

function find(rows, identifier) {
  const row = rows.find(item => item.id === identifier);
  if (!row) throw new ApiError(404, 'Data tidak ditemukan di usaha ini.');
  return row;
}

function requireAssignee(data, assignee) {
  if (!data.team.some(item => item.name === assignee)) throw new ApiError(422, 'Pilih anggota aktif.');
}

function createRecord(data, actor, table, input) {
  if (!Object.hasOwn(recordTypes,table)) throw new ApiError(400, 'Jenis data tidak dikenal.');
  if (table !== 'issues') requirePermission(actor, { customers:'orders', orders:'orders', payments:'finance' }[table] || 'kitchen');
  const row = recordTypes[table].parse(input);
  if (table === 'menus' && row.kind === 'single' && row.components?.length > 1) throw new ApiError(422,'Menu satuan hanya dapat memiliki satu komponen.');
  if (table === 'menus' && row.price > 0) requirePermission(actor,'finance');
  if (table === 'menus' && row.photo?.startsWith('data:')) throw new ApiError(422,'Unggah foto melalui layanan berkas.');
  const rows = data[table] || [];
  if (rows.some(item => item.id === row.id)) throw new ApiError(409, 'ID sudah digunakan.');
  if (table === 'orders') {
    find(data.customers,row.customerId);
    find(data.menus,row.menuId);
    row.status = 'Draf';
  }
  if (table === 'payments' && row.expenseFor) {
    const order=find(data.orders,row.expenseFor);
    if (row.type!=='Pengeluaran'||order.status!=='Dikonfirmasi') throw new ApiError(422,'Pilih pesanan terkonfirmasi untuk biaya ini.');
  }
  if (table === 'tasks') {
    requireAssignee(data,row.assignee);
    row.status = 'Belum dimulai';
  }
  if (table === 'purchases') {
    find(data.ingredients,row.ingredientId);
    if (row.terms === 'cash') requirePermission(actor,'finance');
    row.received = false;
  }
  if (table === 'menus') for (const item of row.ingredients) find(data.ingredients,item.id);
  return { ...data, [table]: [...rows, { ...row, author: actor.name }] };
}

export function simulate(data, actor, payload) {
  requirePermission(actor,'finance');
  const checked = plan.parse(payload.plan);
  requireAssignee(data,checked.assignee);
  return evaluateOrder(data,find(data.orders,id.parse(payload.id)),checked);
}

export function execute(data, actor, action, input) {
  if (action === 'create') {
    const next=createRecord(data,actor,input.table,input.row);
    if(input.table==='purchases'&&input.receiveNow===true)return receivePurchase(next,input.row.id);
    return next;
  }
  if (action === 'profile') {
    requirePermission(actor,'settings');
    const fields = z.object({ name:name.max(120),owner:name.max(100),opens:time,closes:time }).parse(input);
    if (fields.opens === fields.closes) throw new ApiError(422,'Periksa jam kerja.');
    return { ...data,setup:{...data.setup,...fields} };
  }
  if (action === 'setup') {
    requirePermission(actor,'settings');
    const setup = z.object({ name, owner:name.max(100).optional(), mode: z.enum(['team','solo']), dashboardMode:z.enum(['simple','full']),
      orderType:name, firstMenu:name.or(empty).optional(), opens:time, closes:time, workers:positive, equipment:z.string().max(500),
      businessType:z.enum(businessTypes).optional(),unit:z.enum(units).optional(),handover:z.enum(handovers).optional(),
      catalog:z.enum(['fixed','daily']).optional(),margin:z.number().min(0).lt(100).nullish(),
      starter:z.object({id:z.uuid(),price:positive,cost:money}).optional(),
      portions:positive, cash:money.nullable(), dailyReserve:money, dailyCutoff:time.or(empty) }).parse(input);
    if (setup.dailyReserve > setup.portions || setup.opens === setup.closes) throw new ApiError(422,'Periksa kapasitas dan jam kerja.');
    if (setup.mode === 'solo' && data.team.length > 1) throw new ApiError(409,'Nonaktifkan anggota tim sebelum beralih ke mode Mandiri.');
    return applySetup(data,{...setup,owner:data.setup.owner});
  }
  if (action==='completeMenu') {
    requirePermission(actor,'kitchen');
    requirePermission(actor,'finance');
    const row=recordTypes.menus.parse(input.row);
    if (row.photo?.startsWith('data:')) throw new ApiError(422,'Unggah foto melalui layanan berkas.');
    if(row.kind==='single'&&row.components?.length>1) throw new ApiError(422,'Periksa komponen menu satuan.');
    for (const line of row.ingredients) find(data.ingredients,line.id);
    return finishRecipe(data,row);
  }
  if (action === 'permissions') {
    requirePermission(actor,'team');
    return { ...data, adminPermissions:[...new Set(z.array(permission).max(permission.options.length).parse(input.permissions))] };
  }
  if (action === 'read') {
    const ids = z.array(id).parse(input.ids);
    const read = new Set([...(data.readAlerts?.[actor.userId] || []),...ids]);
    return { ...data, readAlerts:{ ...data.readAlerts,[actor.userId]:[...read] } };
  }
  if (action === 'textSize') return { ...data,textSize:{ ...data.textSize,[actor.userId]:z.enum(['small','normal','large']).parse(input.size) } };
  if (action === 'daily') {
    requirePermission(actor,'kitchen');
    const items = z.array(z.object({id,name,menuId:id.optional()})).parse(input.items);
    for (const item of items) if (item.menuId) find(data.menus,item.menuId);
    return { ...data,dailyMenus:{ ...data.dailyMenus,[due.parse(input.date)]:items } };
  }
  if (action === 'confirm') {
    requirePermission(actor,'confirm');
    const ids = z.array(id).min(1).max(100).parse(input.ids);
    if (new Set(ids).size !== ids.length) throw new ApiError(422,'Pesanan tidak boleh dipilih dua kali.');
    if (input.approved !== true) throw new ApiError(422,'Persetujuan pelanggan diperlukan.');
    for (const key of ids) requireAssignee(data,find(data.orders,key).offer?.plan.assignee);
    return confirmOffers(data,ids);
  }
  const key = id.parse(input.id);
  if (action === 'revise') {
    requirePermission(actor,'orders');
    return reviseDraft(data,key,z.object({ portions:positive, due, payerId:id.or(empty), notes:z.string().max(5000),
      variations:z.record(z.string().regex(/^\d+$/),name) }).parse(input.revision));
  }
  if (action === 'orderStatus') {
    requirePermission(actor,'orders');
    const order = find(data.orders,key);
    const draft = input.status === 'Draf' && order.status === 'Ditawarkan';
    if (input.status === 'Dibatalkan' && netPaid(data,order) > 0) throw new ApiError(422,'Selesaikan refund DP sebelum membatalkan pesanan.');
    if (!draft && !(order.status === 'Draf' && input.status === 'Dibatalkan')) throw new ApiError(409,'Status pesanan berubah.');
    return { ...data, orders:data.orders.map(item => item.id === key ? { ...item,status:input.status,offer:null } : item) };
  }
  if (action === 'task') {
    const task = find(data.tasks,key);
    if (actor.role === 'worker' && task.assignee !== actor.name) throw new ApiError(403,'Tugas milik anggota lain.');
    const allowed = task.status === 'Belum dimulai' ? 'Sedang dikerjakan' : task.status === 'Sedang dikerjakan' && !task.orderId ? 'Selesai' : null;
    if (!allowed || allowed !== input.status) throw new ApiError(409,'Urutan tugas tidak sesuai.');
    return { ...data, tasks:data.tasks.map(item => item.id === key ? { ...item,status:allowed } : item) };
  }
  if (action === 'production') return recordProduction(data,key,actor,z.object({sequence:money,portions:money,reason:z.string(),
    checklist:z.array(z.enum(['Jumlah sesuai','Kemasan utuh','Label sesuai'])).max(3).optional(), used:z.record(id,z.number().nonnegative())}).parse(input.result));
  if (action === 'fulfillment') return advanceFulfillment(data,key,actor,z.object({
    action:z.enum(['pack','issue','resolve','receive','depart']), packed:positive.optional(), destination:name.or(empty).optional(),
    method:z.enum(handovers).optional(), recipient:name.optional(), detail:name.optional(), followUp:name.optional(),
    resolution:name.optional(), entries:z.array(z.object({ id,name,quantity:positive,checked:z.boolean(),notes:z.string() })).optional(),
  }).parse(input.change));
  if (['recipe','stock','receive'].includes(action)) requirePermission(actor,'kitchen');
  else requirePermission(actor,'finance');
  switch(action) {
    case 'recipe': return recordRecipeVersion(data,key,positive.parse(input.version),z.object({
      ...recipe, quantities:z.array(z.number().positive()), instructions:z.string().trim().max(3000).optional(),
      equipmentTime:z.string().trim().max(200).optional(),
    }).parse(input.changes));
    case 'stock': return correctStock(data,key,z.number().nonnegative().parse(input.before),z.number().nonnegative().parse(input.actual),name.parse(input.reason),actor.name);
    case 'receive': {
      const row = find(data.purchases || [],key);
      if (row.terms === 'cash') requirePermission(actor,'finance');
      return receivePurchase(data,key);
    }
    case 'settle': return settlePurchase(data,key);
    case 'actual': return closeCosts(data,key,costs.parse(input.costs));
    case 'routine': {
      find(data.menus,key);
      const routine=z.object({schedule,assignee:name,equipment:name,extra:money,costs:costs.optional(),quantity:positive,start:time,end:time,deadline:time}).parse(input.routine);
      requireAssignee(data,routine.assignee);
      return {...data,menus:data.menus.map(m=>m.id===key?{...m,routine,updatedAt:new Date().toISOString()}:m)};
    }
    case 'price': {
      find(data.menus,key);
      return { ...data, menus:data.menus.map(menu => menu.id === key ? { ...menu,price:positive.parse(input.price), ...(input.pricing?{pricing:z.object({costs,target:z.number().min(0).lt(100),rounding:positive}).parse(input.pricing)}:{}),updatedAt:new Date().toISOString() } : menu) };
    }
    case 'offer': {
      const checked = plan.parse(input.plan);
      requireAssignee(data,checked.assignee);
      return recordOffer(data,key,checked,false);
    }
    case 'cancel': return cancelReservation(data,key,name.parse(input.reason));
    case 'reopen': {
      const revisionId = id.parse(input.revisionId);
      if (data.orders.some(o => o.id === revisionId)) throw new ApiError(409,'ID revisi sudah dipakai.');
      return reopenConfirmedOrder(data,key,name.parse(input.reason),revisionId);
    }
    case 'pay': return addPayment(data,key,payment.extend({kind:z.enum(['DP','Cicilan','Pelunasan'])}).parse(input.payment));
    case 'refund': return refundPayment(data,key,z.object({id,amount:positive,due,reason:name}).parse(input.payment));
    case 'allocate': return allocatePayment(data,key,payment.parse(input.payment));
    default: throw new ApiError(400,'Operasi tidak dikenal.');
  }
}
