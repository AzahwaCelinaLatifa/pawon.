import { minutesBetween,productionWindow } from './productionWindow.js';
import { calculateIngredients,capacityForDay,rupiah } from './calculations.js';
import { cashForOrder,priceAdvice,totalCosts } from './economics.js';
import { orderRecipe } from './orderRecipe.js';
import { netPaid } from './invoices.js';

const names = value=>(value||'').split(',').map(x=>x.trim().replace(/\s+/g,' ').toLowerCase()).filter(Boolean);
const money = amount=>Number.isFinite(amount)?rupiah(amount):'belum diketahui';
const amount = n=>Number(n.toFixed(3));
const minutes = n=>Number.isFinite(n)?n+' menit':'belum diisi';

export function evaluateOrder(workspace,order,plan={}) {
  const indicators=[];
  function check(label,source,detail,action,missing,block,warning) {
    let state='ok';
    if (warning) state='warning';
    if (block) state='blocked';
    if (missing) state='missing';
    indicators.push({label,source,detail,action,state,message:missing||block||warning||'Cukup'});
  }
  const {setup}=workspace;
  const menu=workspace.menus.find(m=>m.id===order.menuId);
  const valid=Number.isSafeInteger(order.portions)&&order.portions>0;
  const ingredients=menu&&valid?calculateIngredients(orderRecipe(menu,order),workspace.ingredients,order.portions):null;
  const rows=ingredients?.rows??[];
  const shortages=rows.filter(row=>row.missing>0);
  const date=plan.start?.slice(0,10)||order.due;
  const capacity=capacityForDay(workspace,date,order);
  const {unit,remaining}=capacity;
  const produced=menu?.wholeBatch?Math.ceil(order.portions/menu.batchSize)*menu.batchSize:order.portions;
  const unknownStock=!rows.length||rows.some(r=>!Number.isFinite(r.stock));
  const insufficient=!Number.isFinite(ingredients?.total)||unknownStock;
  check('Bahan','Resep v'+(menu?.recipeVersion??1)+' dan stok bebas',
    rows.map(r=>r.name+' · perlu '+amount(r.required)+' '+(r.unit??'')+', bebas '+(r.stock??'—')).join(' · '),
    shortages.length?'Tambah stok atau kurangi jumlah pesanan sebelum konfirmasi.':'Lengkapi resep dan data stok sebelum konfirmasi.',
    (!valid?'Isi jumlah produk.':unknownStock?'Lengkapi resep dan stok bahan.':''),
    shortages.map(r=>r.name+' kurang '+amount(r.missing)+' '+r.unit+'.').join(' '));

  const busy=workspace.orders.filter(o=>o.status==='Dikonfirmasi'&&o.id!==order.id&&o.reservation?.start<plan.end&&o.reservation.end>plan.start);
  const tools=new Set(names(plan.equipment));
  const collision=busy.find(o=>names(o.reservation.equipment).some(t=>tools.has(t)));
  const staff=busy.find(o=>o.reservation.assignee===plan.assignee);
  const s=plan.schedule;
  const scheduleValid=s&&[s.units,s.minutesPerBatch,s.portionsPerBatch].every(n=>Number.isSafeInteger(n)&&n>0)
    &&[s.packing,s.transit,s.buffer].every(n=>Number.isSafeInteger(n)&&n>=0);
  const window=valid&&scheduleValid?productionWindow(produced,s):null;
  check('Peralatan','Alat dan hasil per proses',window?
    plan.equipment+' · '+s.portionsPerBatch+' '+unit+'/alat · '+window.batch+' batch, '+window.cooking+' menit.':'Kapasitas atau durasi alat belum diisi.',
    'Gunakan alat yang tersedia atau pindahkan jadwal.',
    (!window||!tools.size)&&'Isi unit alat, kapasitas dan durasi batch.',
    tools.size!==s?.units?'Jumlah alat tidak cocok dengan nama alat.':collision&&'Alat sudah terjadwal untuk '+collision.name+'.');
  const assigned=plan.assignee&&(!workspace.team||workspace.team.some(m=>m.name===plan.assignee));
  check('Pelaksana','Anggota aktif dan jadwal', (plan.assignee||'Belum dipilih')+' · satu pelaksana diperlukan.',
    'Pilih pelaksana yang bebas pada jam produksi.',!assigned&&'Pilih tenaga yang aktif.',staff&&'Tenaga sudah terjadwal untuk '+staff.name+'.');

  const slot=minutesBetween(plan.start,plan.end);
  const gap=minutesBetween(plan.end,plan.deadline);
  const needed=window&&window.cooking+s.packing;
  const trip=window&&s.transit+s.buffer;
  const start=plan.start?.slice(11,16),end=plan.end?.slice(11,16);
  const out=setup.opens && setup.closes && (setup.opens<setup.closes ?
    start<setup.opens || end>setup.closes || date!==plan.end?.slice(0,10) :
    (start<setup.opens&&start>=setup.closes)||slot>minutesBetween(plan.start,date+'T'+setup.closes)+(start>=setup.opens?1440:0));
  let conflict='';
  if (slot<=0||gap<0||plan.deadline?.slice(0,10)!==order.due) conflict='Jadwal produksi dan tenggat belum sesuai.';
  else if (out) conflict='Produksi di luar jam kerja dapur.';
  else if (window&&slot<needed) conflict='Slot produksi kurang '+(needed-slot)+' menit.';
  else if (window&&gap<trip) conflict='Perjalanan dan cadangan kurang '+(trip-gap)+' menit.';
  else if (plan.expires&&(Date.parse(plan.expires+':00+07:00')<=Date.now()||plan.expires>plan.start)) conflict='Periksa masa berlaku penawaran.';
  check('Waktu produksi','Jadwal WIB dan batas penyerahan',
    'Produksi dan kemas perlu '+minutes(needed)+' dari waktu yang tersedia '+minutes(slot)+'. Penyerahan perlu '+minutes(trip)+' dari waktu '+minutes(gap)+'.',
    'Ubah jam mulai atau sepakati tenggat baru.',(!window||!order.due||![slot,gap].every(Number.isFinite))&&'Lengkapi durasi, jadwal dan tenggat.',conflict);
  check('Beban pesanan','Pesanan terkonfirmasi dan cadangan harian',
    date+' · '+capacity.committed+' terjadwal, '+capacity.reserved+' cadangan, '+(remaining??'—')+' '+unit+' bebas. Perlu '+(produced||'—')+'.',
    'Kurangi jumlah atau cari hari lain.',(remaining==null||!valid)&&'Lengkapi kapasitas harian produk.',
    remaining<produced&&'Kapasitas kurang '+(produced-remaining)+' '+unit+'.');
  const knownExtra=Number.isSafeInteger(plan.extra)&&plan.extra>=0&&(!plan.costs||totalCosts(plan.costs)===plan.extra);
  const revenue=valid&&Number.isFinite(menu?.price)?menu.price*order.portions:null;
  const cost=insufficient||!knownExtra?null:ingredients.total+plan.extra;
  const capital=cashForOrder(workspace,order,plan,rows,revenue);
  check('Modal kerja','Kas awal, pembayaran, utang dan alokasi',
    'Saldo '+money(capital.balance)+' · dialokasikan '+money(capital.allocated)+' · bebas '+money(capital.free)+' · belanja '+money(capital.shopping)+' · perlu '+money(capital.needed)+'.',
    'Catat hanya uang yang sudah diterima. Periksa utang dan uang muka.',
    (capital.free==null||!knownExtra||insufficient)&&'Lengkapi kas, bahan dan biaya tambahan.',
    capital.short>0&&'Modal bebas kurang '+money(capital.short)+'.');
  const price=cost==null?null:priceAdvice(cost/order.portions,menu?.pricing?.target??setup.margin??0,menu?.pricing?.rounding??500,menu.price);
  const profit=cost!=null&&revenue!=null?revenue-cost:null;
  const margin=price?.margin;
  check('Biaya dan harga jual','Harga menu, resep dan biaya tambahan',
    'Biaya '+money(cost)+' · harga '+money(menu?.price)+'/'+unit+' · balik modal '+money(price?.cost)+'/'+unit+'.',
    'Hitung ulang harga jual dan periksa pembayaran.',
    (cost==null||!Number.isSafeInteger(revenue)||revenue<=0)&&'Lengkapi biaya produksi dan harga jual.',
    order.id&&netPaid(workspace,order)>revenue&&'DP melebihi harga baru. Periksa refund terlebih dahulu.');
  check('Keuntungan','Nilai penawaran dikurangi biaya produksi',
    'Pendapatan '+money(revenue)+' · laba '+money(profit)+' · laba dari harga jual '+(margin==null?'—':margin.toFixed(1)+'%')+'.',
    'Periksa harga dan rincian biaya sebelum menawarkan.',
    (profit==null||!revenue)&&'Laba belum dapat dipastikan.',profit<=0&&'Harga belum menghasilkan laba.',
    margin<(menu?.pricing?.target??setup.margin)&&'Laba dari harga jual di bawah target '+(menu?.pricing?.target??setup.margin)+'%.');
  const reasons=indicators.filter(i=>['missing','blocked'].includes(i.state)).map(i=>i.message);
  let status=indicators.some(i=>i.state==='warning')?'Perlu penyesuaian':'Siap diterima';
  if (reasons.length) status='Tidak direkomendasikan';
  if (indicators.some(i=>i.state==='missing')) status='Data belum lengkap';
  return {status,reasons,indicators,ingredients,capital,cashRequired:capital.needed,capacity,cost,revenue,profit,price,window,produced};
}
