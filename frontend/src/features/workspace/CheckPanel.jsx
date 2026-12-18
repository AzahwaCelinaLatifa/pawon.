import { useRef,useState } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router';
import { AlertTriangle, CheckCircle2, CircleHelp, CalendarClock, ClipboardCheck, FlaskConical, CalendarRange } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { businessApi } from '../../services/businessApi.js';
import { useSession } from '../../stores/session.js';
import { dateInJakarta } from '../../services/workspace.js';
import { rupiah } from './calculations.js';
import { evaluateOrder } from './decision.js';
import { costNames,totalCosts } from './economics.js';
import { routinePlan,alternatives } from './planning.js';
import { recordOffer } from './orderReview.js';
import { reviseDraft } from './orderRecipe.js';
import { unitOf } from './product.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import './assistant.css';

const money=n=>Number.isFinite(n)?rupiah(n):'Belum lengkap';
const icons={ok:CheckCircle2,blocked:AlertTriangle,warning:CalendarClock,missing:CircleHelp};

export function QuickCheck({data,order,finance}) {
  if (!order.menuId||!order.due||!order.portions) return null;
  const menu=data.menus.find(m=>m.id===order.menuId);
  if (!menu) return null;
  const check=evaluateOrder(data,order,routinePlan(data,order));
  const visible=check.indicators.slice(0,finance?8:5);
  const issue=visible.find(i=>i.state==='blocked')||visible.find(i=>i.state==='missing');
  return <div className="check-note" role="status">
    <b>{finance?check.status:'Pemeriksaan dapur'}</b>
    {finance&&<p>Nilai pesanan {money(check.revenue)}{check.profit!=null?' · estimasi laba '+money(check.profit):''}</p>}
    {finance&&menu.estimated&&<p>Estimasi awal berdasarkan biaya produk · laba {money(check.revenue-order.portions*menu.estimatedCost)}</p>}
    <p>    {issue?.message||(!finance?'Minta pengelola memeriksa biaya sebelum membuat penawaran.':'Periksa jadwal dan biaya sebelum mengirim penawaran.')}</p>
  </div>;
}

export function CostInputs({values,change}) {
  return <div className="check-fields">{Object.entries(costNames).map(([k,label])=>
    <label className="form-field" key={k}>{label} (Rp)<input type="number" min="0" value={values[k]??''} required onChange={e=>change(k,e.target.value===''?null:Number(e.target.value))}/></label>)}</div>;
}

function Result({result,finance}) {
  const {capacity,indicators,capital}=result;
  const visible=indicators.slice(0,finance?8:5);
  const first=visible.find(i=>i.state==='blocked')||visible.find(i=>i.state!=='ok');
  const Icon=icons[first?.state||'ok'];
  const total=capacity.committed+capacity.reserved+(result.produced||0);
  return <>
    <section className="check-note" data-state={first?.state||'ok'} aria-live="polite">
      <b><Icon size={20} aria-hidden="true"/>{finance?result.status:'Pemeriksaan dapur'}</b>
      <h2>{first?.message||'Jumlah dan jadwal masih cukup'}</h2>
      <p>{first?.action||'Periksa hasil ini sebelum menyepakati pesanan.'}</p>
      {!finance&&<p>Minta pengelola keuangan memeriksa modal dan laba.</p>}
    </section>
    {capacity.capacity!=null&&<section className="capacity-band"><h2>Jika pesanan diterima</h2>
      <div aria-hidden="true">{[capacity.committed+capacity.reserved,Math.min(capacity.remaining,result.produced||0),Math.max(0,total-capacity.capacity),Math.max(0,capacity.capacity-total)].map((v,i)=><i key={i} style={{flexGrow:v}} />)}</div>
      <p>Terpakai {capacity.committed} · cadangan {capacity.reserved} · bebas {capacity.remaining} {capacity.unit}</p>
      <b>Jumlah pesanan dan kapasitas {total} / {capacity.capacity} {capacity.unit}</b>
      {capacity.mixed&&<p>Dihitung setara jumlah produk ini untuk satu hari kerja.</p>}
      {result.window&&<p>{result.window.batch} proses · {result.window.cooking} menit produksi · {result.window.prep} menit sampai penyerahan</p>}
    </section>}
    {finance&&<div className="check-money">
      <p>Biaya {money(result.cost)} · Nilai penawaran {money(result.revenue)}</p>
      <b>Perkiraan laba {money(result.profit)}</b>
      <p>Kas yang bisa dipakai {money(capital.free)} · perlu {result.cost==null?'data biaya':money(capital.needed)}</p>
      {capital.short>0&&result.cost!=null&&<p>Kas kurang {money(capital.short)} · usulan tambahan DP {money(capital.deposit)}. Saldo berubah setelah pembayaran dicatat.</p>}
    </div>}
    <section className="workspace-card check-list"><h2>Yang diperiksa · {visible.length}</h2>
      {visible.map(i=>{
        const Mark=icons[i.state];
        return <details key={i.label} data-state={i.state}><summary><Mark size={18} aria-hidden="true"/><span>{i.label}</span><b>{i.message}</b></summary>
          <p>{i.detail}</p><p>{i.action}</p>          <small>Data dari · {i.source}</small></details>;
      })}
    </section>
  </>;
}

function Compare({options,apply,finance,result,menu}) {
  if (!options.length) return result.status==='Tidak direkomendasikan'&&finance
    ? <p className="check-note">Tunda dulu. Ubah rencana atau tolak pesanan.</p> : null;
  return <section className="workspace-card check-list"><h2>Bandingkan pilihan</h2>
    <p>Simulasi tidak mengubah stok, kas, jadwal atau tagihan.</p>
    {options.map(option=>{
      const next=option.result;
      const changes={price:'/usaha/harga?menu='+menu.id,buy:'/usaha/belanja?tanggal='+option.order.due,deposit:'/usaha/keuangan#advance-list'};
      const visibleCount=finance?8:5;
      const resolved=result.indicators.slice(0,visibleCount).filter((i,index)=>i.state!=='ok'&&next.indicators[index].state==='ok');
      const issues=next.indicators.slice(0,visibleCount).filter(i=>i.state!=='ok');
      return <details key={option.label}><summary>{option.label}</summary>
        {resolved.length>0&&<p>Teratasi · {resolved.map(i=>i.label).join(', ')}</p>}
        <p>{option.order.portions} {next.capacity.unit} · {option.plan.start?.replace('T',' ')} → {option.plan.deadline?.replace('T',' ')}</p>
        <p>{next.capacity.remaining==null?'Kapasitas belum diketahui':next.capacity.remaining<next.produced?
          'Kapasitas kurang '+(next.produced-next.capacity.remaining)+' '+next.capacity.unit:
          'Sisa kapasitas '+(next.capacity.remaining-next.produced)+' '+next.capacity.unit}</p>
        {finance&&<>
          <p>Biaya {money(result.cost)} → {money(next.cost)}</p>
          <p>Laba {money(result.profit)} → {money(next.profit)}</p>
          <p>Kas yang bisa dipakai {money(result.capital.free)} → {money(next.capital.free)}</p>
          {option.kind==='price'&&<p>Harga uji {money(result.price.suggested)}</p>}
          {option.kind==='buy'&&<p>Belanja {money(result.capital.shopping)}. Pastikan bahan tiba sebelum produksi.</p>}
          {option.kind==='deposit'&&<p>DP tambahan {money(result.capital.deposit)}</p>}
          <b>{next.status}</b>
        </>}
        <p>{issues.map(i=>i.message).join(' ')||'Tidak ada kendala pada pemeriksaan ini.'}</p>
        {option.kind==='plan'?<button className="action action--soft" onClick={()=>apply(option)}>Coba pilihan ini</button>:
          <Link className="action action--soft" to={changes[option.kind]}>Buka pencatatan</Link>}
      </details>;
    })}
  </section>;
}

export function Planner({data,original,menu,standalone=false}) {
  const profile=useSession(s=>s.profile);
  const finance=profile.permissions.includes('finance');
  const canEditMenu=profile.permissions.includes('menu');
  const results=useRef(null);
  const offered=original.status==='Ditawarkan';
  const [approved,setApproved]=useState(false);
  const [selection,setSelection]=useState(null);
  const order=selection ? {...original,...selection} : original;
  function setOrder({portions,due}) { setSelection({portions,due}); }
  const [edited,setEdited]=useState(false);
  const [plan,setPlan]=useState(()=>original.offer?.plan||routinePlan(data,original));
  const [before,setBefore]=useState(null);
  const [verified,setVerified]=useState(null);
  const update=useWorkspaceUpdate();
  const simulation=useMutation({mutationFn:async input=>profile.businessId
    ? businessApi('/businesses/'+profile.businessId+'/simulate',{id:original.id,plan:input})
    : evaluateOrder(data,original,input)});
  const changed=order.due!==original.due||order.portions!==original.portions;
  // Pertahankan rincian jadwal setelah revisi sendiri. Perubahan dari luar memerlukan pemeriksaan baru.
  const source=[original.portions,original.due,original.revisions?.length].join('/');
  const [previousSource,setPreviousSource]=useState(source);
  if(source!==previousSource) {
    setPreviousSource(source);
    setSelection(null);
    setVerified(null);
    if(changed || !selection) {
      setEdited(false);
      setBefore(null);
      setPlan(original.offer?.plan||routinePlan(data,original));
    }
  }
  const editable=!offered||standalone;
  const preview=evaluateOrder(data,order,plan);
  const checked=verified?.plan===plan && verified.data===data && simulation.isSuccess && !changed && !standalone;
  const result=checked?simulation.data:preview;
  const options=editable?alternatives(data,order,plan,result).filter(o=>finance||o.kind==='plan'):[];
  const sched=plan.schedule||{units:1,packing:0,transit:0,buffer:0};
  function patch(fields) {setEdited(true);setPlan({...plan,...fields});setVerified(null);update.reset();}
  function revise() {
    const revision={portions:order.portions,due:order.due,payerId:original.payerId||'',notes:original.notes||'',variations:original.variations||{}};
    update.command('revise',{id:original.id,revision},current=>reviseDraft(current,original.id,revision));
  }
  function saveRoutine() {
    const routine={quantity:order.portions,equipment:plan.equipment,assignee:plan.assignee,extra:plan.extra,costs:plan.costs,
      schedule:sched,start:plan.start.slice(11),end:plan.end.slice(11),deadline:plan.deadline.slice(11)};
    update.command('routine',{id:menu.id,routine},current=>({...current,menus:current.menus.map(m=>m.id===menu.id?{...m,routine}:m)}));
  }
  function field(key,label,type='datetime-local',nested=false,min=0) {
    return <label key={key} className="form-field">{label}<input type={type} min={type==='number'?min:undefined} value={(nested?sched:plan)[key]??''}
      onChange={e=>{
        const value=type==='number'&&e.target.value!==''?Number(e.target.value):e.target.value;
        patch(nested?{schedule:{...sched,[key]:value}}:{[key]:value});
      }}/></label>;
  }
  const canCheck=!preview.indicators.some(i=>i.state==='missing') && order.portions>0;
  const unit=unitOf(menu,data.setup);
  const pending=simulation.isPending||update.isPending;
  const permitted=finance&&!standalone;
  const ready=result.reasons.length===0 && !changed;
  return <div className="check-layout">
    <div className="workspace-card workspace-form check-input">
      <h2>{menu.name}</h2>
      {editable?<>
        <div className="check-fields">
          <label className="form-field">Jumlah {unit}<input type="number" min="1" value={order.portions||''} onChange={e=>{
            const next={...order,portions:Number(e.target.value)};
            setVerified(null);setOrder(next);
            if(!edited&&menu.routine)setPlan(routinePlan(data,next));
          }}/></label>
          <label className="form-field">Tanggal penyerahan<input type="date" value={order.due} onChange={e=>{
            const due=e.target.value;
            setOrder({...order,due});
            patch(Object.fromEntries(['start','end','deadline'].map(k=>[k,plan[k]?due+plan[k].slice(10):''])));
          }}/></label>
        </div>
        {menu.estimated&&<div className="check-note">{finance&&<p>Estimasi laba awal {money((menu.price-menu.estimatedCost)*order.portions)}</p>}
          {finance&&canEditMenu&&<Link to={'/usaha/menu/baru?lengkapi='+menu.id}>Lengkapi resep produk</Link>}</div>}
        {menu.routine&&<p>Patokan · {plan.start?.slice(11)}–{plan.end?.slice(11)} WIB · {plan.equipment}{finance&&plan.extra!=null?' · tambahan '+money(plan.extra):''}</p>}
        <details className="check-options" open={!standalone||!menu.routine}>
        <summary>Jadwal, alat, dan biaya</summary>
        {field('start','Mulai produksi (WIB)')}
        {field('end','Selesai produksi (WIB)')}
        {field('deadline',order.handover==='Antar'||!order.handover?'Tenggat pengiriman (WIB)':'Tenggat penyerahan (WIB)')}
        {data.setup.mode==='solo'?<p>Pelaksana · {plan.assignee}</p>:<label className="form-field">Pelaksana<select value={plan.assignee} onChange={e=>patch({assignee:e.target.value})}>
          <option value="">Pilih pelaksana</option>{data.team.map(m=><option key={m.id}>{m.name}</option>)}
        </select></label>}
        {field('equipment','Unit alat','text')}
        <small>Pakai nama alat yang sama. Pisahkan dengan koma.</small>
        <details open={!menu.routine||data.setup.dashboardMode==='full'}><summary>Lama produksi dan penyerahan</summary>
          <div className="check-fields">
                {field('units','Jumlah alat yang dipakai bersamaan','number',true,1)}
                {field('portionsPerBatch','Hasil per alat ('+unit+')','number',true,1)}
                {field('minutesPerBatch','Menit per proses','number',true,1)}
            {field('packing','Menit pengemasan','number',true)}
            {field('transit','Menit perjalanan','number',true)}
            {field('buffer','Menit cadangan','number',true)}
          </div>
        </details>
        {finance&&<>
          <label><input type="checkbox" checked={Boolean(plan.costs)} onChange={e=>patch({costs:e.target.checked?{}:undefined,extra:null})}/> Rinci biaya selain bahan</label>
          {plan.costs?<CostInputs values={plan.costs} change={(k,v)=>{
            const costs={...plan.costs,[k]:v};
            patch({costs,extra:Object.keys(costNames).every(key=>Number.isFinite(costs[key]))?totalCosts(costs):null});
          }}/>:field('extra','Total biaya selain bahan (Rp)','number')}
          <small>Total untuk {order.portions} {unit}, bukan per {unit}. Periksa lagi kalau jumlah diubah. Biaya ini perlu dibayar tunai.</small>
          {!standalone&&field('expires','Penawaran berlaku sampai (WIB)')}
        </>}
        </details>
        {changed&&permitted&&<button className="action action--outline" disabled={pending||!order.due||!order.portions} onClick={revise}>Simpan perubahan draf</button>}
        <button className="action action--primary" disabled={pending||(permitted&&(!canCheck||changed))} onClick={()=>{
          if(permitted){setVerified({plan,data});simulation.mutate(plan);}
          else if(!before)setBefore(preview);
          results.current?.scrollIntoView({block:'start'});
        }}>Periksa kelayakan</button>
        {canEditMenu&&permitted&&canCheck&&!changed&&plan.start?.slice(0,10)===order.due&&<button className="action action--soft" disabled={pending||!ready} onClick={saveRoutine}>Simpan patokan untuk pesanan berikutnya</button>}
        {update.isSuccess&&<p role="status">Perubahan disimpan.</p>}
        {simulation.error&&<p role="alert">{simulation.error.message}</p>}
      </>:<>
        <p>{order.portions} {unit} · {plan.assignee} · {plan.equipment}</p>
        <p>{plan.start.replace('T',' ')} – {plan.end.replace('T',' ')} WIB</p>
        <p>Serahkan sebelum {plan.deadline.replace('T',' ')} WIB</p>
        {plan.expires&&<p>Berlaku sampai {plan.expires.replace('T',' ')} WIB</p>}
      </>}
    </div>
    <div className="check-results" ref={results}>
      {before&&<section className="check-note"><b>Perbandingan dengan simulasi awal</b>
        <p>{before.produced} → {result.produced} {unit} · {finance?before.status+' → '+result.status:'Periksa jadwal'}</p>
        {finance&&<p>Laba {money(before.profit)} → {money(result.profit)}</p>}
        <button className="action action--soft" onClick={()=>setBefore(null)}>Hapus pembanding</button>
      </section>}
      <Result result={result} finance={finance}/>
      <Compare options={options} result={result} finance={finance} menu={menu} apply={o=>{setBefore(preview);setOrder(o.order);patch(o.plan);}}/>
      {standalone&&<Link className="action action--primary" to={'/usaha/pesanan?'+new URLSearchParams({baru:1,menu:menu.id,jumlah:order.portions,tanggal:order.due})}>Lanjut ke draf pesanan</Link>}
      {permitted&&<div className="workspace-form">
        {offered&&profile.permissions.includes('confirm')&&<label><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/> Pelanggan sudah menyetujui penawaran ini</label>}
        {(offered?profile.permissions.includes('confirm'):checked)&&<button className="action action--primary" disabled={pending||!ready||(offered&&!approved)}
          onClick={()=>update.command(offered?'confirm':'offer',offered?{ids:[order.id],approved}:{id:order.id,plan},current=>recordOffer(current,order.id,plan,offered))}>
          {offered?'Konfirmasi dan reservasi':'Catat penawaran'}</button>}
        {offered&&<button className="action action--outline" disabled={pending} onClick={()=>update.command('orderStatus',{id:order.id,status:'Draf'},current=>({...current,orders:current.orders.map(o=>o.id===order.id?{...o,status:'Draf',offer:null}:o)}))}>Kembali ke draf</button>}
      </div>}
      {update.error&&<p role="alert">{update.error.message}</p>}
    </div>
  </div>;
}

const tabs=[
  ['/usaha/kelayakan','Cek pesanan',ClipboardCheck],
  ['/usaha/simulasi','Simulasi',FlaskConical],
  ['/usaha/kapasitas','Kapasitas harian',CalendarRange],
];

export function DecisionTool({data,type}) {
  const [params,setParams]=useSearchParams();
  const finance=useSession(s=>s.profile.permissions.includes('finance'));
  const canEditMenu=useSession(s=>s.profile.permissions.includes('menu'));
  const openOrders=data.orders.filter(o=>['Draf','Ditawarkan'].includes(o.status));
  const original=openOrders.find(o=>o.id===params.get('pesanan'));
  const menu=data.menus.find(m=>m.id===(original?.menuId||params.get('menu')))||data.menus[0];
  const order=original||{menuId:menu?.id,due:params.get('tanggal')||dateInJakarta(),portions:Number(params.get('jumlah'))||1,handover:data.setup.handover};
  const scenario=type==='scenarios';

  return <div className="dt">
    <header className="dt-header">
      <div>
        <h1 className="tool-heading">{scenario?'Simulasi alternatif':'Cek kemampuan dapur'}</h1>
        <p>{scenario?'Coba jumlah dan jadwal lain sebelum membuat pesanan.':'Periksa jadwal dan kapasitas sebelum menyanggupi pesanan.'}</p>
      </div>
      <nav className="dt-tabs" aria-label="Alat pemeriksaan">
        {tabs.map(([to,label,Icon])=><NavLink key={to} to={to}><Icon size={18} aria-hidden="true"/>{label}</NavLink>)}
      </nav>
    </header>

    <div className="dt-toolbar workspace-form">
      <label className="form-field">Pesanan untuk diperiksa
        <select value={original?.id||''} onChange={e=>setParams(e.target.value?{pesanan:e.target.value}:{})}>
          <option value="">Simulasi mandiri (tanpa pesanan)</option>
          {openOrders.map(o=><option key={o.id} value={o.id}>{o.name} · {o.due} · {o.status}</option>)}
        </select>
      </label>
      {!original&&data.menus.length>0&&<label className="form-field">Produk
        <select value={menu?.id||''} onChange={e=>setParams({menu:e.target.value})}>
          {data.menus.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </label>}
    </div>

    {menu
      ?<Planner key={[order.id,order.status,menu.id,JSON.stringify(order.variations||{}),JSON.stringify(order.offer),original?'':params.toString()].join('-')} data={data} original={order} menu={menu} standalone={!original||!finance}/>
      :<div className="dt-empty">
        <p>{canEditMenu?'Belum ada produk. Susun satu produk untuk mulai memeriksa.':'Belum ada produk. Minta pengelola menambahkan menu.'}</p>
        {canEditMenu&&<Link className="action action--primary" to="/usaha/menu/baru">Susun produk pertama</Link>}
      </div>}
  </div>;
}