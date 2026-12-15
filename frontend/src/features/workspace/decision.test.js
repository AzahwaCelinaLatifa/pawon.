import { expect,it } from 'vitest';
import {evaluateOrder,recordOffer,cancelReservation} from './orderReview.js';
import {alternatives} from './planning.js';
import {workingCapital,priceAdvice,variance} from './economics.js';
import {dailyActions} from './dailyActions.js';
import {capacityForDay} from './calculations.js';

const order={id:'a',name:'Kue',menuId:'m',portions:6,due:'2027-01-04',status:'Draf'};
const data={setup:{mode:'solo',unit:'loyang',cash:10000,portions:12,margin:20},team:[{name:'Ani',role:'owner'}],payments:[],tasks:[],orders:[order],
  ingredients:[{id:'x',name:'Cokelat',unit:'g',price:100,stock:700}],menus:[{id:'m',price:20000,wholeBatch:true,batchSize:2,unit:'loyang',
  ingredients:[{id:'x',quantity:100}]}]};
const plan={start:order.due+'T07:00',end:order.due+'T08:30',deadline:order.due+'T09:00',equipment:'Oven A',assignee:'Ani',extra:6000,
  schedule:{units:1,portionsPerBatch:2,minutesPerBatch:25,packing:10,transit:10,buffer:5}};
it('8 indikator meloloskan pesanan rutin, menahan data kritis dan jadwal pendek',()=>{
  const r=evaluateOrder(data,order,plan);
  expect(r.status).toBe('Siap diterima');
  expect(r.indicators).toHaveLength(8);
  expect(r.window.cooking).toBe(75);
  expect(evaluateOrder(data,order,{...plan,schedule:null}).status).toBe('Data belum lengkap');
  expect(evaluateOrder(data,order,{...plan,end:order.due+'T08:00'}).status).toBe('Tidak direkomendasikan');
  expect(evaluateOrder({...data,menus:[{...data.menus[0],ingredients:[]}]},order,plan).status).toBe('Data belum lengkap');
});
it('rekomendasi jumlah dan belanja dihitung ulang tanpa menyentuh data',()=>{
  const snapshot=structuredClone(data);
  const big={...order,portions:15};
  const result=evaluateOrder(data,big,plan);
  expect(result.produced).toBe(16);
  expect(result.capital.shopping).toBe(90000);
  const choices=alternatives(data,big,plan,result);
  expect(choices[0].order.portions).toBe(6);
  expect(choices[0].result.status).toBe('Siap diterima');
  const bought=choices.find(c=>c.kind==='buy').result;
  expect(bought.indicators[0].state).toBe('ok');
  expect(bought.status).toBe('Tidak direkomendasikan');
  expect(bought.capital.short).toBe(result.capital.short);
  expect(data).toEqual(snapshot);
});
it('uang muka yang belum masuk, utang, dana bebas dan penyusutan dibedakan',()=>{
  const d={...data,payments:[{type:'Pemasukan',amount:10000,orderId:'a',due:'2099-01-01'}],purchases:[{terms:'credit',received:true,paid:false,quantity:2,price:4000}]};
  const p={...plan,costs:{packaging:4000,equipmentCost:2000}};
  const check=evaluateOrder(d,order,p);
  expect(check.capital).toMatchObject({free:2000,short:2000,deposit:2000,needed:4000});
  expect(alternatives(d,order,p,check).find(item=>item.kind==='deposit').result.status).toBe('Siap diterima');
  expect(workingCapital(d).balance).toBe(10000);
});
it('rugi menghalangi pesanan dan margin rendah tetap peringatan',()=>{
  const priced=price=>evaluateOrder({...data,menus:[{...data.menus[0],price}]},order,plan);
  expect(priced(10000).status).toBe('Tidak direkomendasikan');
  expect(priced(12000).status).toBe('Perlu penyesuaian');
  expect(priceAdvice(10000,20,500,12500)).toMatchObject({minimum:12500,margin:20,markup:25});
});
it('harga, pemakaian dan kemasan dijelaskan terpisah dari penerimaan',()=>{
  const o={invoice:120000,reservation:{cost:65000,extra:5000,costs:{packaging:5000,labor:0,delivery:0,overhead:0,equipmentCost:0},
    materials:[{id:'x',price:100,required:600,unit:'g'}]},production:{batches:[{used:{x:650},prices:{x:110}}]},fulfillment:{stage:'Diserahkan'}};
  expect(variance(o).final).toBe(false);
  const report=variance({...o,actual:{costs:{...o.reservation.costs,packaging:7000}}});
  expect(report.profit).toBe(41500);
  expect(report.delta).toBe(-13500);
  expect(report.changes.map(c=>c.delta)).toEqual([5000,6500,2000]);
});
it('batal melepaskan alokasi dan mempertahankan pengeluaran',()=>{
  const booked=recordOffer(recordOffer(data,'a',plan,false),'a',null,true);
  const spent={...booked,payments:[{type:'Pengeluaran',expenseFor:'a',amount:3000}]};
  expect(workingCapital(spent).free).toBe(4000);
  const canceled=cancelReservation(spent,'a','Batal');
  expect(workingCapital(canceled).free).toBe(7000);
  expect(canceled.ingredients).toEqual(data.ingredients);
});
it('produk campuran memakai bagian hari dan saran mengikuti peran',()=>{
  const mixed={...data,menus:[...data.menus,{id:'b',unit:'buah',dayLimit:100}],orders:[{...order,status:'Dikonfirmasi'}]};
  expect(capacityForDay(mixed,order.due,{menuId:'b'})).toMatchObject({mixed:true,remaining:50,unit:'buah'});
  expect(dailyActions(data,{permissions:[],name:'Pekerja'},order.due)).toEqual([]);
  const actions=dailyActions(data,{permissions:['orders','kitchen']},order.due);
  expect(actions.length).toBeGreaterThan(0);
  expect(JSON.stringify(actions)).not.toContain('Rp');
});

it('bentrok alat bisa dipindahkan ke hari berikut tanpa mengubah pesanan asal',()=>{
  const busy={...order,id:'b',status:'Dikonfirmasi',reservation:{...plan,produced:6}};
  const workspace={...data,setup:{...data.setup,cash:20000},orders:[order,busy]};
  const check=evaluateOrder(workspace,order,plan);
  expect(check.indicators[1].state).toBe('blocked');
  const choice=alternatives(workspace,order,plan,check).find(item=>item.label.startsWith('Pindah ke'));
  expect(choice.result.status).toBe('Siap diterima');
  expect(choice.order.due).toBe('2027-01-05');
  expect(workspace.orders[0].due).toBe('2027-01-04');
});

it('saran harga menghitung ulang laba dan tidak mengubah harga katalog',()=>{
  const workspace={...data,menus:[{...data.menus[0],price:10000}]};
  const check=evaluateOrder(workspace,order,plan);
  const choice=alternatives(workspace,order,plan,check).find(item=>item.kind==='price');
  expect(choice.result.profit).toBe(18000);
  expect(choice.result.status).toBe('Siap diterima');
  expect(workspace.menus[0].price).toBe(10000);
});
