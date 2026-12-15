import { evaluateOrder } from './decision.js';
import { totalCosts } from './economics.js';
import { productionWindow } from './productionWindow.js';
import { unitOf } from './product.js';

export function shiftTime(time, minutes) {
  const timestamp=Date.parse(time+':00Z');
  if (!Number.isFinite(timestamp)||!Number.isFinite(minutes)||Math.abs(minutes)>525600) return '';
  return new Date(timestamp+minutes*60000).toISOString().slice(0,16);
}

export function routinePlan(data,order) {
  const menu=data.menus.find(m=>m.id===order.menuId);
  const rule=menu?.routine;
  const assignee=data.setup.mode==='solo'?data.team.find(m=>['owner','Pemilik'].includes(m.role))?.name:rule?.assignee;
  const start=order.due+'T'+(rule?.start||data.setup.opens||'');
  const base={start,assignee:assignee||'',equipment:rule?.equipment||'',extra:null};
  if (!rule || !(order.portions>0)) return base;
  const schedule=rule.schedule;
  const output=menu.wholeBatch?Math.ceil(order.portions/menu.batchSize)*menu.batchSize:order.portions;
  const {cooking}=productionWindow(output,schedule);
  const end=rule.end?order.due+'T'+rule.end:shiftTime(start,cooking+schedule.packing);
  const deadline=rule.deadline?order.due+'T'+rule.deadline:shiftTime(end,schedule.transit+schedule.buffer);
  const ratio=order.portions/(rule.quantity||order.portions);
  const costs=rule.costs&&Object.fromEntries(Object.entries(rule.costs).map(([k,v])=>[k,Math.ceil(v*ratio)]));
  return {...base,end,deadline,schedule,costs,extra:costs?totalCosts(costs):Math.ceil(rule.extra*ratio)};
}

export function alternatives(data,order,plan,result) {
  const list=[];
  const menu=data.menus.find(m=>m.id===order.menuId);
  if (!menu || !order.portions) return list;
  const {capacity,ingredients,capital,price,window}=result;
  function add(label,change={},nextPlan=plan,scenario=data,kind='plan') {
    const next={...order,...change};
    list.push({label,order:next,plan:nextPlan,kind,result:evaluateOrder(scenario,next,nextPlan)});
  }
  const shortages=ingredients?.rows.filter(r=>r.missing>0)??[];
  let max=capacity.remaining??order.portions;
  for (const row of shortages) max=Math.min(max,Math.floor(row.stock*result.produced/row.required));
  if (menu.wholeBatch) max=Math.floor(max/menu.batchSize)*menu.batchSize;
  if (max>0&&max<order.portions) add('Kurangi menjadi '+max+' '+unitOf(menu,data.setup),{portions:max});
  if (result.indicators.slice(1,5).some(i=>i.state==='blocked')&&plan.start&&plan.deadline) {
    for(let day=1;day<=14;day++) {
      const times=Object.fromEntries(['start','end','deadline'].map(key=>[key,shiftTime(plan[key],day*1440)]));
      const due=times.deadline.slice(0,10);
      const check=evaluateOrder(data,{...order,due},{...plan,...times});
      if (check.indicators.slice(1,5).every(i=>i.state==='ok')) {
        add('Pindah ke '+due,{due},{...plan,...times});
        break;
      }
    }
    const other=data.team.find(m=>m.name!==plan.assignee && !data.orders.some(o=>o.status==='Dikonfirmasi' && o.reservation?.assignee===m.name&&o.reservation.start<plan.end&&o.reservation.end>plan.start));
    if (other&&data.setup.mode==='team'&&result.indicators[2].state==='blocked') add('Tugaskan '+other.name,{}, {...plan,assignee:other.name});
    if (window && result.indicators[3].state==='blocked') {
      const end=shiftTime(plan.start,window.cooking+plan.schedule.packing);
      const deadline=shiftTime(plan.start,window.prep);
      if (deadline && deadline>plan.deadline) add('Serahkan pukul '+deadline.slice(11),{due:deadline.slice(0,10)},{...plan,end,deadline});
    }
  }
  if (shortages.length && ingredients.total!=null) {
    const missing=new Map(shortages.map(r=>[r.id,r.missing]));
    add('Jika belanja diterima · bayar tunai',{},plan,{...data,ingredients:data.ingredients.map(i=>({...i,stock:i.stock+(missing.get(i.id)??0)})),
      payments:[...(data.payments??[]),{type:'Pengeluaran',amount:capital.shopping}]},'buy');
  }
  if (capital.deposit>0) add('Jika tambahan DP diterima',{},plan,{...data,
    payments:[...(data.payments??[]),{type:'Pemasukan',orderId:order.id,amount:capital.deposit}]},'deposit');
  if(price&&price.suggested>menu.price) add('Jika harga mengikuti saran',{},plan,{...data,
    menus:data.menus.map(m=>m===menu?{...m,price:price.suggested}:m)},'price');
  return list;
}
