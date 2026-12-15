import { calculateIngredients,rupiah } from './calculations.js';
import { totalCosts,workingCapital } from './economics.js';
import { balanceDue } from './invoices.js';
import { evaluateOrder } from './decision.js';
import { routinePlan } from './planning.js';

export function dailyActions(data,profile,today) {
  const items=[];
  const can=key=>profile.permissions.includes(key);
  function add(id,title,detail,url,rank,due) {
    const priority=due&&due<=today?Math.max(rank-1,0):rank;
    items.push({id,title,detail,url:'/usaha/'+url,priority,due,urgent:['Segera','Penting','Berikutnya'][priority]});
  }
  if (can('orders')) for(const order of data.orders) {
    if (['Draf','Ditawarkan'].includes(order.status)) {
      const plan=order.offer?.plan||routinePlan(data,order);
      const check=evaluateOrder(data,order,plan);
      const issues=check.indicators.slice(0,can('finance')?8:5);
      const risk=issues.find(i=>i.label==='Beban pesanan'&&i.state==='blocked')||issues.find(i=>i.state==='blocked')||issues.find(i=>i.state!=='ok');
      const next=order.offer?'Tinjau persetujuan pelanggan':'Periksa draf pesanan';
      add(order.id,order.name,risk?.message||next,can('tools')&&can('finance')?'kelayakan?pesanan='+order.id:'pesanan?pilih='+order.id,risk?1:2,order.due);
    }
    if(order.status!=='Dikonfirmasi') continue;
    if(order.fulfillment?.openIssue) add('issue-'+order.id,order.name,'Ada kendala penyerahan.','pengiriman',0,order.due);
    else if(order.fulfillment?.stage!=='Diserahkan'&&data.tasks.some(t=>t.orderId===order.id&&t.status==='Selesai'))
      add('pack-'+order.id,order.name,'Produksi selesai. Periksa kemasan dan penyerahan.','pengiriman',1,order.due);
    if(can('finance')&&balanceDue(data,order)>0&&order.due<=today)
      add('due-'+order.id,'Tagihan '+order.name,'Sisa '+rupiah(balanceDue(data,order)),'keuangan#invoice-list',1,order.due);
    if(can('finance')&&order.fulfillment?.stage==='Diserahkan'&&!order.actual)
      add('actual-'+order.id,'Periksa laba '+order.name,'Lengkapi biaya aktual setelah penyerahan.','analisis?tanggal='+order.due,2,order.due);
  }
  if(can('kitchen')) {
    for(const i of data.ingredients) if (i.stock<=0) add('stock-'+i.id,i.name,'Stok bebas habis. Periksa kebutuhan belanja.','belanja',1);
    for(const m of data.menus) {
      if(m.estimated) add('recipe-'+m.id,m.name,'Produk masih memakai perkiraan biaya. Lengkapi resep.',can('finance')?'menu/baru?lengkapi='+m.id:'menu',1);
      if(!can('finance')||m.estimated) continue;
      const cost=calculateIngredients(m,data.ingredients,m.batchSize||1).unitCost;
      const target=m.pricing?.target??data.setup.margin;
      if(cost!=null&&m.price>0&&target!=null) {
        const margin=100*(1-(cost+totalCosts(m.pricing?.costs))/m.price);
        if(margin<target) add('price-'+m.id,'Cek harga '+m.name,'Margin dari biaya tercatat '+margin.toFixed(1)+'% · target '+target+'%.','harga?menu='+m.id,1);
      }
    }
  }
  if(can('finance')) {
    const cash=workingCapital(data,today);
    if(cash.free<0) add('modal','Modal belum cukup','Kekurangan '+rupiah(-cash.free)+' untuk kewajiban usaha.','keuangan',0);
  }
  if(can('settings')&&!data.menus.length) add('awal','Siapkan produk pertama','Tentukan satuan, harga, dan kapasitas awal.','onboarding',1);
  for(const task of data.tasks) {
    if(['Selesai','Dibatalkan'].includes(task.status)||task.due>today||(!can('kitchen')&&task.assignee!==profile.name)) continue;
    add('task-'+task.id,task.name,task.status+' · '+task.assignee,'tugas',1,task.due);
  }
  return items.sort((a,b)=>a.priority-b.priority||(a.due||'9999').localeCompare(b.due||'9999'));
}
