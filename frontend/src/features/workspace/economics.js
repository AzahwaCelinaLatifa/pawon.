import { dateInJakarta } from '../../services/workspace.js';
import { netPaid } from './invoices.js';

export const costNames = {
  packaging:'Kemasan', labor:'Tenaga kerja', overhead:'Operasional', equipmentCost:'Alokasi alat', delivery:'Penyerahan',
};
export const totalCosts = costs => Object.keys(costNames).reduce((total,key)=>total+(costs?.[key] ?? 0),0);

export function priceAdvice(cost, target, rounding=500, price=null) {
  if (![cost,target,rounding].every(Number.isFinite) || cost < 0 || target<0 || target>=100 || rounding<1) return null;
  const minimum = Math.ceil(cost*100/(100-target));
  const suggested = Math.ceil(minimum/rounding)*rounding;
  const chosen = price ?? suggested;
  return { cost,minimum,suggested,chosen,profit:chosen-cost,
    margin:chosen>0 ? (chosen-cost)*100/chosen : null, markup:cost>0 ? (chosen-cost)*100/cost : null };
}

// Sejumlah biaya (misalnya penyusutan alat) tidak memerlukan kas hari ini.
export function workingCapital(data, today=dateInJakarta()) {
  const payments=data.payments ?? [];
  let balance = data.setup.cash;
  let commitments=0;
  for (const payment of payments) {
    if (payment.due && payment.due>today) {
      if (payment.type==='Pengeluaran') commitments+=payment.amount;
    } else if (balance!=null) balance+=payment.type==='Pemasukan'?payment.amount:-payment.amount;
  }
  const credit = (data.purchases??[]).filter(p=>p.received&&!p.paid&&p.terms==='credit')
    .reduce((sum,p)=>sum+Math.round(p.quantity*p.price),0);
  let reserved=0;
  for (const order of data.orders) {
    if (order.status!=='Dikonfirmasi') continue;
    const plan = order.reservation;
    const budget = order.actual ? totalCosts(order.actual.costs)-order.actual.costs.equipmentCost : plan?.cashRequired ?? plan?.extra ?? 0;
    const paid = payments.filter(p=>p.expenseFor===order.id).reduce((sum,p)=>sum+p.amount,0);
    reserved+=Math.max(0,budget-paid);
  }
  const allocated = reserved + credit + commitments;
  return {balance, reserved, credit, commitments, allocated, free:balance==null?null:balance-allocated};
}

export function cashForOrder(data,order,plan,rows,revenue) {
  const capital = workingCapital(data);
  const shopping = Math.ceil(rows.reduce((sum,line)=>sum+(line.missing??0)*(line.price??0),0));
  const extra = plan.extra ?? 0;
  const needed = shopping+extra-(plan.costs?.equipmentCost??0);
  const short = capital.free==null ? null : Math.ceil(Math.max(0,needed-capital.free));
  const maxDeposit = Math.max(0,revenue-(order.id?netPaid(data,order):0));
  return {...capital,shopping,needed,short,deposit:short==null?null:Math.min(short,maxDeposit)};
}

export function closeCosts(data,id,costs) {
  const order=data.orders.find(o=>o.id===id);
  if (!order || order.status!=='Dikonfirmasi' || order.fulfillment?.stage!=='Diserahkan')
    throw new Error('Selesaikan penyerahan sebelum menutup biaya.');
  if (Object.keys(costNames).some(key=>!Number.isSafeInteger(costs[key]) || costs[key]<0)) throw new Error('Periksa biaya aktual.');
  const actual={costs,at:new Date().toISOString()};
  return {...data,orders:data.orders.map(o=>o===order?{...o,actual}:o)};
}

export function variance(order) {
  const plan=order.reservation;
  if (plan?.cost==null || order.invoice==null) return null;
  const batches=order.production?.batches??[];
  const lines=plan.materials??[];
  const estimated=order.invoice-plan.cost;
  const actual=order.actual?.costs;
  const complete=batches.length>0 && lines.length>0 && lines.every(line=>line.price!=null &&
    batches.every(b=>Number.isFinite(b.prices?.[line.id]) && Number.isFinite(b.used[line.id])));
  const changes=[];
  let materials=0;
  if (complete) for (const line of lines) {
    let used=0, paid=0;
    for (const batch of batches) {
      used+=batch.used[line.id];
      paid+=batch.used[line.id]*batch.prices[line.id];
    }
    materials+=paid;
    const label=line.name||line.id;
    changes.push({label:'Pemakaian '+label+' ('+line.required+' → '+used+' '+line.unit+')',delta:(used-line.required)*line.price});
    changes.push({label:'Harga '+label,delta:paid-used*line.price});
  }
  if (actual && plan.costs) for(const [key,label] of Object.entries(costNames))
    changes.push({label,delta:actual[key]-plan.costs[key]});
  else if (actual) changes.push({label:'Total biaya selain bahan',delta:totalCosts(actual)-plan.extra});
  const final=Boolean(complete && actual && order.fulfillment?.stage==='Diserahkan');
  const profit=final?order.invoice-materials-totalCosts(actual):null;
  return {estimated,profit,changes:changes.filter(c=>Math.abs(c.delta)>=0.5),final,delta:final?profit-estimated:null};
}
