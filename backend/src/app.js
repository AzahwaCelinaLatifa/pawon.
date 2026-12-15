import { createHash, randomUUID, randomBytes } from 'node:crypto';
import express from 'express';
import { audit, limiter, observe, transport, countEvent } from './security.js';
import { mountMedia } from './media.js';
import { authorize } from './policy.js';
import { z } from 'zod';
import { ApiError } from './identity.js';
import { checkCurrentMigration, schemaVersion } from './database.js';
import { execute, requirePermission, simulate } from './operations.js';
import { financialSummary } from '../../frontend/src/features/workspace/financialSummary.js';

const hash = value => createHash('sha256').update(value).digest('hex');
const roleTitles = { owner:'Pemilik', worker:'Pekerja', admin:'Admin' };

function profile(member, data) {
  const permissions = {
    owner:['orders','kitchen','menu','tools','finance','team','settings','confirm'],
    admin:['orders','kitchen',...(data.adminPermissions || []).filter(key=>['finance','tools','confirm','menu'].includes(key))],
    worker:[],
  };
  return { name:member.name, role:member.role, label:roleTitles[member.role], permissions:permissions[member.role] };
}

function initial(name) {
  return {
    setup:{ name, mode:'team', dashboardMode:'simple', orderType:'Harian dan acara', workers:1, equipment:'',
      opens:'06:00', closes:'14:00', cash:0, portions:null, dailyReserve:0, dailyCutoff:'' },
    deliveries:[], adminPermissions:[],
  };
}

async function workspace(query, id, userId, lock = false) {
  // Acquire the revision lock before loading dependent rows under READ COMMITTED.
  if (lock) await query('SELECT id FROM "Business" WHERE id=$1 FOR UPDATE',[id]);
  const [row] = await query('SELECT id,revision,public.pawon_read(id,data) AS data FROM "Business" WHERE id=$1 AND EXISTS (SELECT 1 FROM "Member" WHERE "businessId"=$1 AND "userId"=$2 AND active)',[id,userId]);
  const [member] = await query('SELECT name,role FROM "Member" WHERE "businessId"=$1 AND "userId"=$2 AND active', [id,userId]);
  if (!row || !member) throw new ApiError(403,'Ruang usaha tidak tersedia.');
  row.actor = profile(member,row.data);
  row.userId = userId;
  row.data.team = await query('SELECT "userId" AS id, name, role FROM "Member" WHERE "businessId"=$1 AND active ORDER BY (role=\'owner\') DESC,name',[id]);
  return row;
}

function present(row) {
  const { id, revision, actor } = row;
  const data = structuredClone(row.data);
  data.readAlerts = { [actor.role]:data.readAlerts?.[row.userId] || [] };
  data.textSize = { [actor.role]:data.textSize?.[row.userId] || 'normal' };
  if (!actor.permissions.includes('finance')) {
    delete data.setup.cash;
    delete data.setup.margin;
    data.payments = [];
    data.menus = data.menus.map(({price,routine,pricing,estimatedCost,...menu}) => menu);
    data.ingredients = data.ingredients.map(({price,...ingredient}) => ingredient);
    data.movements = data.movements.map(({cost,price,...movement}) => movement);
    data.purchases = data.purchases.map(({price,...item}) => item);
    for (const order of data.orders) {
      delete order.invoice;
      delete order.offer;
      delete order.actual;
      if (order.production) order.production.batches=order.production.batches.map(({prices,...batch})=>batch);
      if (order.reservation) order.reservation = { assignee:order.reservation.assignee, start:order.reservation.start, deadline:order.reservation.deadline, end:order.reservation.end,equipment:order.reservation.equipment,materials:order.reservation.materials.map(({id,required})=>({id,required})) };
    }
  }
  if (actor.role === 'worker') {
    data.deliveries = [];
    delete data.adminPermissions;
    data.tasks = data.tasks.filter(t => t.assignee === actor.name);
    data.issues = data.issues.filter(t => t.author === actor.name);
    data.orders = data.orders.filter(o => o.reservation?.assignee === actor.name)
      .map(({id,name,menuId,unit,portions,status,due,reservation,production,fulfillment}) =>
        ({id,name,menuId,unit,portions,status,due,reservation,production,fulfillment:fulfillment && {stage:fulfillment.stage}}));
    const ingredients = new Set(data.orders.flatMap(o => o.reservation.materials.map(m => m.id)));
    data.customers = [];
    data.ingredients = data.ingredients.filter(i => ingredients.has(i.id)).map(({id,name,unit}) => ({id,name,unit}));
    data.purchases = [];
    data.movements = [];
    data.team = [];
    const assigned = new Set(row.data.orders.filter(o=>o.reservation?.assignee===actor.name).map(o=>o.menuId));
    data.menus = data.menus.filter(menu=>assigned.has(menu.id)).map(({id,name,unit,ingredients,batchSize,instructions,equipmentTime})=>
      ({id,name,unit,ingredients,batchSize,instructions,equipmentTime}));
    data.dailyMenus = {};
  }
  return { id,revision,profile:actor,data };
}

async function change(query,row,user,body) {
  const { operation,payload,revision,requestId } = z.object({ operation:z.string().min(1).max(50),
    payload:z.record(z.string(),z.unknown()), revision:z.int().nonnegative(), requestId:z.uuid() }).parse(body);
  authorize(row.actor,operation,payload);
  const digest = hash(JSON.stringify([operation,payload]));
  const [duplicate] = await query('SELECT digest FROM "Change" WHERE "businessId"=$1 AND "userId"=$2 AND "requestId"=$3',[row.id,user.id,requestId]);
  if (duplicate) {
    if (duplicate.digest !== digest) throw new ApiError(409,'Nomor permintaan sudah dipakai.');
    return present(row);
  }
  if (row.revision !== revision) throw new ApiError(409,'Data berubah. Periksa kembali sebelum menyimpan.');
  if (operation === 'mode') {
    requirePermission(row.actor,'settings');
    const mode = z.enum(['team','solo']).parse(payload.mode);
    if (mode === 'solo') {
      if (payload.reviewed !== true) throw new ApiError(422,'Tinjau perpindahan tugas dahulu.');
      const active = row.data.orders.filter(o => o.status === 'Dikonfirmasi' && o.reservation && o.fulfillment?.stage !== 'Diserahkan');
      for (let i=0;i<active.length;i++) {
        const a = active[i].reservation;
        if (active.slice(i+1).some(order => a.start < order.reservation.end && a.end > order.reservation.start))
          throw new ApiError(409,'Jadwal produksi bertumpang tindih. Atur ulang sebelum beralih.');
      }
      for (const task of row.data.tasks) if (!['Selesai','Dibatalkan'].includes(task.status)) task.assignee = row.actor.name;
      for (const order of active) order.reservation.assignee = row.actor.name;
      for (const order of row.data.orders) if (order.status === 'Ditawarkan' && order.offer?.plan.assignee !== row.actor.name)
        throw new ApiError(409,'Tinjau penawaran milik anggota lain terlebih dahulu.');
      await query('UPDATE "Member" SET active=false WHERE "businessId"=$1 AND role<>$2 RETURNING name',[row.id,'owner']);
      await query('DELETE FROM "Invite" WHERE "businessId"=$1 RETURNING role',[row.id]);
      row.data.team = row.data.team.filter(member => member.role === 'owner');
      row.data.setup.workers = 1;
      row.data.adminPermissions = [];
    }
    row.data.setup.mode = mode;
  } else if (operation === 'memberRole') {
    requirePermission(row.actor,'team');
    const role = z.enum(['worker','admin']).parse(payload.role);
    const target = row.data.team.find(m=>m.id===payload.userId && m.role!=='owner');
    if (!target) throw new ApiError(403,'Anggota tidak tersedia.');
    await query('UPDATE "Member" SET role=$3 WHERE "businessId"=$1 AND "userId"=$2 AND active AND role<>$4 RETURNING role',
      [row.id,target.id,role,'owner']);
    target.role = role;
  } else if (operation === 'deactivate') {
    requirePermission(row.actor,'team');
    const target = row.data.team.find(m => m.id === payload.userId && m.role !== 'owner');
    if (!target || row.data.tasks.some(t => t.assignee === target.name && !['Selesai','Dibatalkan'].includes(t.status)))
      throw new ApiError(409,'Periksa tugas aktif anggota ini.');
    await query('UPDATE "Member" SET active=false WHERE "businessId"=$1 AND "userId"=$2 RETURNING name',[row.id,target.id]);
    row.data.team = row.data.team.filter(item => item.id !== target.id);
  } else {
    if ((operation === 'completeMenu' || (operation === 'create' && payload.table === 'menus')) && payload.row?.photo && !String(payload.row.photo).startsWith('data:')) {
      requirePermission(row.actor,'kitchen');
      const menuId = z.uuid().parse(payload.row.id);
      const name = String(payload.row.photo).split('/')[1];
      if (!name || payload.row.photo !== row.id+'/'+name) throw new ApiError(422,'Lokasi foto tidak valid.');
      const [file] = await query("SELECT object_id FROM pawon_private.media WHERE business=$1 AND object_id=$2 AND author=$3 AND resource=$4 AND kind='menu' AND removed IS NULL",[row.id,name,user.id,menuId]);
      if (!file) throw new ApiError(422,'Foto belum diunggah.');
    }
    try { row.data = execute(row.data,{...row.actor,userId:user.id},operation,payload); }
    catch (error) {
      if (error instanceof ApiError || error instanceof z.ZodError) throw error;
      throw new ApiError(422,error instanceof TypeError ? 'Data operasi belum lengkap.' : operation==='confirm' && !row.actor.permissions.includes('finance') ? 'Pesanan belum dapat dikonfirmasi. Hubungi pemilik.' : error.message);
    }
  }
  if (['permissions','deactivate','memberRole','mode','confirm','stock','actual','completeMenu','routine','pay','refund','allocate','settle'].includes(operation))
    await audit(query,row.id,user.id,operation);
  const { team, ...saved } = row.data;
  row.revision++;
  await query('UPDATE "Business" SET name=$2, data=public.pawon_store(id,$3::jsonb,revision+1,$4,$5), revision=revision+1 WHERE id=$1 RETURNING revision',
    [row.id,saved.setup.name,JSON.stringify(saved),user.id,operation]);
  await query('INSERT INTO "Change" ("businessId","userId","requestId",revision,operation,digest) VALUES($1,$2,$3,$4,$5,$6) RETURNING revision',
    [row.id,user.id,requestId,row.revision,operation,digest]);
  return present(row);
}

export function createApi(db,identity,{storage=null,limits={}}={}) {
  const app = express();
  app.disable('x-powered-by');
  transport(app);
  app.use('/api',observe,limiter(limits.global ?? 180));
  app.get('/api/health', async (req,res) => {
    try {
      await db.run(async q => {
        await checkCurrentMigration(q);
        await q('SELECT 1 FROM "CustomerOrder" LIMIT 1');
      });
    } catch {
      throw new ApiError(503,'Database atau migrasi belum siap.');
    }
    res.json({status:'ok',schema:schemaVersion,database:db.provider});
  });

  app.use('/api', async (req,res,next) => {
    res.set('Cache-Control','no-store');
    req.user = await identity(req.get('authorization'));
    next();
  });
  const inviteLimit = limiter(limits.invites ?? 10,true);
  app.use(['/api/invites','/api/businesses/:id/invites'],inviteLimit);
  app.post('/api/businesses',limiter(limits.businesses ?? 8,true));
  mountMedia(app,db,workspace,storage,limiter(limits.media ?? 40,true));
  app.use(express.json({ limit:'256kb' }));
  app.get('/api/businesses', async (req,res) => {
    const list = await db.run(q => q('SELECT b.id,b.name,m.role,m.name AS member FROM "Business" b JOIN "Member" m ON b.id=m."businessId" WHERE m."userId"=$1 AND m.active ORDER BY b.name',[req.user.id]));
    res.json(list);
  });
  app.post('/api/businesses', async (req,res) => {
    const name = z.string().trim().min(1).max(120).parse(req.body.name);
    const id = randomUUID();
    const result = await db.run(async q => {
      await q('INSERT INTO "Business" (id,name,data) VALUES ($1,$2,$3::jsonb) RETURNING id',[id,name,JSON.stringify(initial(name))]);
      await q('INSERT INTO "Member" ("businessId","userId",name,role) VALUES ($1,$2,$3,$4) RETURNING name',[id,req.user.id,req.user.name,'owner']);
      await audit(q,id,req.user.id,'business.created');
      return present(await workspace(q,id,req.user.id));
    });
    res.status(201).json(result);
  });
  app.get('/api/businesses/:id', async (req,res) => res.json(await db.run(async q => present(await workspace(q,req.params.id,req.user.id)))));
  app.post('/api/businesses/:id/commands', async (req,res) => {
    const result = await db.run(async q => change(q,await workspace(q,req.params.id,req.user.id,true),req.user,req.body));
    if (['permissions','memberRole','deactivate','mode'].includes(req.body.operation)) countEvent('permission_change',1);
    res.json(result);
  });
  app.post('/api/businesses/:id/simulate', async (req,res) => {
    const result = await db.run(async q => {
      const row = await workspace(q,req.params.id,req.user.id);
      const payload = z.object({
        id:z.string(),plan:z.record(z.string(),z.unknown()),
        scenarios:z.array(z.object({label:z.string().trim().min(1).max(100),changes:z.record(z.string(),z.unknown())})).max(8).default([]),
      }).parse(req.body);
      const result = simulate(row.data,row.actor,payload);
      const runId = randomUUID();
      await q('INSERT INTO "FeasibilityRun" ("businessId",id,"orderId",revision,"actorId",input,result,at) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,NOW()) RETURNING id',
        [row.id,runId,payload.id,row.revision,req.user.id,JSON.stringify(payload.plan),JSON.stringify(result)]);
      const alternatives = [];
      for (const option of payload.scenarios) {
        const alternative = simulate(row.data,row.actor,{id:payload.id,plan:{...payload.plan,...option.changes}});
        const id = randomUUID();
        await q('INSERT INTO "Scenario" ("businessId",id,"runId",label,changes,result) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb) RETURNING id',
          [row.id,id,runId,option.label,JSON.stringify(option.changes),JSON.stringify(alternative)]);
        alternatives.push({id,label:option.label,result:alternative});
      }
      return { ...result,runId,revision:row.revision,alternatives };
    });
    res.json(result);
  });
  app.get('/api/businesses/:id/orders/:orderId/history', async (req,res) => {
    const result = await db.run(async q => {
      const row = await workspace(q,req.params.id,req.user.id);
      requirePermission(row.actor,'orders');
      const orderId = req.params.orderId;
      if (!row.data.orders.some(o => o.id === orderId)) throw new ApiError(404,'Pesanan tidak tersedia.');
      const args = [row.id,orderId];
      const events = await q('SELECT e.revision,e.at,e.status,e.action,m.name AS actor FROM "OrderEvent" e LEFT JOIN "Member" m ON m."businessId"=e."businessId" AND m."userId"=e."actorId" WHERE e."businessId"=$1 AND e."orderId"=$2 ORDER BY e.revision',args);
      if (!row.actor.permissions.includes('finance')) return {events};
      const decisions = await q('SELECT action,reason,revision,at FROM "Decision" WHERE "businessId"=$1 AND "orderId"=$2 ORDER BY revision',args);
      const runs = await q(`SELECT f.id,f.revision,f.at,f.input,f.result,
        COALESCE((SELECT jsonb_agg(jsonb_build_object('label',s.label,'changes',s.changes,'result',s.result))
          FROM "Scenario" s WHERE s."businessId"=f."businessId" AND s."runId"=f.id),'[]'::jsonb) AS scenarios
        FROM "FeasibilityRun" f WHERE f."businessId"=$1 AND f."orderId"=$2 ORDER BY f.at DESC LIMIT 20`,args);
      return {events,decisions,runs};
    });
    res.json(result);
  });
  app.get('/api/businesses/:id/reports', async (req,res) => {
    const row = await db.run(q => workspace(q,req.params.id,req.user.id));
    requirePermission(row.actor,'finance');
    const {from,to} = z.object({from:z.iso.date(),to:z.iso.date()}).parse(req.query);
    if (from>to) throw new ApiError(422,'Periksa rentang tanggal.');
    res.json(financialSummary(row.data,from,to));
  });
  app.get('/api/businesses/:id/invites', async (req,res) => {
    const list = await db.run(async q => {
      const row = await workspace(q,req.params.id,req.user.id);
      requirePermission(row.actor,'team');
      return q('SELECT email,role,expires FROM "Invite" WHERE "businessId"=$1 AND expires>NOW() ORDER BY expires',[row.id]);
    });
    res.json(list);
  });
  app.post('/api/businesses/:id/invites/revoke', async (req,res) => {
    const email = z.email().parse(req.body.email).toLowerCase();
    await db.run(async q => {
      const row = await workspace(q,req.params.id,req.user.id,true);
      requirePermission(row.actor,'team');
      await q('DELETE FROM "Invite" WHERE "businessId"=$1 AND email=$2 RETURNING role',[row.id,email]);
      await audit(q,row.id,req.user.id,'invite.revoked');
    });
    res.json({revoked:true});
  });
  app.post('/api/businesses/:id/invites', async (req,res) => {
    const email = z.email().parse(req.body.email).toLowerCase();
    if (email === req.user.email) throw new ApiError(422,'Gunakan email anggota lain.');
    const role = z.enum(['worker','admin']).parse(req.body.role);
    const token = randomBytes(32).toString('hex');
    await db.run(async q => {
      const row = await workspace(q,req.params.id,req.user.id,true);
      requirePermission(row.actor,'team');
      if (row.data.setup.mode !== 'team') throw new ApiError(409,'Aktifkan mode Tim terlebih dahulu.');
      await q('DELETE FROM "Invite" WHERE "businessId"=$1 AND email=$2 RETURNING role',[row.id,email]);
      await audit(q,row.id,req.user.id,'invite.created');
      await q('INSERT INTO "Invite" (digest,"businessId",email,role,expires) VALUES ($1,$2,$3,$4,NOW()+INTERVAL \'24 hours\') RETURNING role',[hash(token),row.id,email,role]);
    });
    res.status(201).json({token});
  });
  app.post('/api/invites/accept', async (req,res) => {
    const digest = hash(z.string().length(64).parse(req.body.token));
    const result = await db.run(async q => {
      const [invite] = await q('SELECT "businessId" FROM "Invite" WHERE digest=$1 AND email=$2',[digest,req.user.email]);
      if (!invite) throw new ApiError(403,'Undangan tidak tersedia untuk akun ini.');
      const id = invite.businessId;
      const [business] = await q('SELECT data FROM "Business" WHERE id=$1 FOR UPDATE',[id]);
      if (business.data.setup.mode !== 'team') throw new ApiError(409,'Mode Tim belum aktif.');
      const [valid] = await q('DELETE FROM "Invite" WHERE digest=$1 AND "businessId"=$2 AND email=$3 AND expires>clock_timestamp() RETURNING role',[digest,id,req.user.email]);
      if (!valid) throw new ApiError(409,'Undangan sudah kedaluwarsa atau digunakan.');
      const [member] = await q('INSERT INTO "Member" ("businessId","userId",name,role) VALUES ($1,$2,$3,$4) ON CONFLICT ("businessId","userId") DO UPDATE SET active=true,role=EXCLUDED.role WHERE NOT "Member".active RETURNING name',[id,req.user.id,req.user.name,valid.role]);
      if (!member) throw new ApiError(409,'Akun sudah menjadi anggota.');
      await audit(q,id,req.user.id,'invite.accepted');
      await q('UPDATE "Business" SET revision=revision+1 WHERE id=$1 RETURNING revision',[id]);
      return present(await workspace(q,id,req.user.id));
    });
    res.json(result);
  });
  app.use((error,req,res,next) => {
    if (res.headersSent) return next(error);
    if (error instanceof ApiError) return res.status(error.status).json({message:error.message});
    if (error instanceof z.ZodError || error.type === 'entity.parse.failed') return res.status(400).json({message:'Periksa format isian.'});
    if (error.status === 413) return res.status(413).json({message:'Ukuran data terlalu besar.'});
    if ((error.meta?.code || error.code)==='23P01') return res.status(409).json({message:'Jadwal alat atau anggota bertumpang tindih.'});
    if (['23514','23503','23502','22003','22007','22P02'].includes(error.meta?.code || error.code))
      return res.status(422).json({message:'Periksa isian dan keterkaitan data dalam usaha ini.'});
    if (error.code === '23505' || error.meta?.code === '23505') return res.status(409).json({message:'Data sudah digunakan.'});
    console.error('PAWON API: operasi gagal');
    res.status(500).json({message:'Operasi belum tersimpan. Periksa koneksi database.'});
  });
  return app;
}
