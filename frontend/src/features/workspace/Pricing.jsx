import { useSession } from '../../stores/session.js';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CostInputs } from './CheckPanel.jsx';
import { calculateIngredients,rupiah } from './calculations.js';
import { costNames,priceAdvice,totalCosts } from './economics.js';
import { unitOf } from './product.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

function Calculator({data,menu,start,count}) {
  const canEditMenu=useSession(s=>s.profile.permissions.includes('menu'));
  const update=useWorkspaceUpdate();
  const [manual,setManual]=useState(start||'');
  const [costs,setCosts]=useState(menu?.pricing?.costs||Object.fromEntries(Object.keys(costNames).map(k=>[k,0])));
  const [target,setTarget]=useState(menu?.pricing?.target??data.setup.margin??20);
  const [rounding,setRounding]=useState(menu?.pricing?.rounding??500);
  const [choice,setChoice]=useState(null);
  const [quantity,setQuantity]=useState(count||1);
  const unit=unitOf(menu,data.setup);
  const recipe=menu&&Number.isSafeInteger(quantity)&&quantity>0?calculateIngredients(menu,data.ingredients,quantity):null;
  const base=manual===''?recipe?.unitCost??menu?.estimatedCost:Number(manual);
  const valid=Number.isFinite(base)&&base>=0&&target!==''&&quantity>0&&Number.isInteger(quantity)&&Object.values(costs).every(v=>Number.isSafeInteger(v)&&v>=0);
  const result=valid?priceAdvice(base+totalCosts(costs),Number(target),rounding,choice==null?null:Number(choice)):null;
  function save() {
    const pricing={costs,target:Number(target),rounding};
    const price=result.chosen;
    update.command('price',{id:menu.id,price,pricing},current=>({...current,menus:current.menus.map(m=>m.id===menu.id?{...m,price,pricing}:m)}));
  }
  return <div className="check-layout" onChange={()=>update.reset()}>
    <div className="workspace-form workspace-card">
      <h2>Biaya per {unit}</h2>
      <label className="form-field">Jumlah {unit}<input type="number" min="1" value={quantity||''} onChange={e=>{setQuantity(Number(e.target.value));if(start&&manual===start)setManual('');}}/></label>
      <label className="form-field">Biaya produksi per {unit} (Rp)<input type="number" min="0" value={manual} onChange={e=>setManual(e.target.value)} placeholder={base==null?'Masukkan biaya dasar':String(Math.ceil(base))}/></label>
      <small>{manual!==''?'Menggunakan biaya yang Anda masukkan.':!menu?'Gunakan biaya per produk.':menu.estimated?'Perkiraan awal dari profil produk.':'Biaya bahan dihitung dari resep dan jumlah produk.'} Tambahkan hanya biaya yang belum masuk.</small>
      <details open={data.setup.dashboardMode==='full'||totalCosts(costs)>0}><summary>Biaya tambahan · {rupiah(totalCosts(costs))}</summary>
        <CostInputs values={costs} change={(k,v)=>setCosts({...costs,[k]:v})}/>
      </details>
      <div className="check-fields">
        <label className="form-field">Target laba dari harga jual (%)<input type="number" min="0" max="99.99" step="any" value={target} onChange={e=>setTarget(e.target.value)}/></label>
        <label className="form-field">Pembulatan<select value={rounding} onChange={e=>setRounding(Number(e.target.value))}>{[1,100,500,1000,5000].map(n=><option key={n} value={n}>{rupiah(n)}</option>)}</select></label>
      </div>
      <button className="action action--outline" onClick={()=>setChoice(null)}>Hitung ulang</button>
    </div>
    <div className="check-results">{result?<><section className="price-hero" aria-live="polite">
      <span>Saran harga jual</span><h2>{rupiah(result.suggested)} per {unit}</h2>
      <p>Harga balik modal {rupiah(Math.ceil(result.cost))} · minimum sesuai target {rupiah(result.minimum)}</p>
    </section>
    <section className="workspace-form workspace-card">
      <label className="form-field">Harga pilihan (Rp)<input type="number" value={choice??result.suggested} min="1" onChange={e=>setChoice(e.target.value)}/></label>
      <p>Estimasi laba {rupiah(result.profit)} per {unit} · total {rupiah(result.profit*quantity)}</p>
      <p>Laba dari harga jual {result.margin?.toFixed(1)??'—'}% · kenaikan dari biaya {result.markup?.toFixed(1)??'—'}%</p>
      {result.chosen<result.minimum&&<p role="alert">Harga pilihan di bawah target. Naikkan setidaknya {rupiah(result.minimum-result.chosen)}.</p>}
      {menu&&canEditMenu&&<><p>Harga saat ini {rupiah(menu.price)}. Tagihan lama tetap. Periksa ulang penawaran terbuka.</p>
        <button className="action action--primary" onClick={save} disabled={update.isPending||!Number.isSafeInteger(result.chosen)||result.chosen<1}>Simpan harga menu</button></>}
      {update.isSuccess&&<p role="status">Harga menu disimpan.</p>}
      {update.error&&<p role="alert">{update.error.message}</p>}
    </section></>:<p className="check-note">Isi biaya dan jumlah. Target laba dari harga jual harus 0 sampai kurang dari 100%.</p>}</div>
  </div>;
}
export function Pricing({data}) {
  const [params]=useSearchParams();
  const [id,setId]=useState(params.get('menu')||data.menus[0]?.id||'');
  return <><h1 className="tool-heading">Saran harga jual</h1>
    <label className="workspace-form form-field">Produk<select value={id} onChange={e=>setId(e.target.value)}>
      <option value="">Hitung tanpa menu</option>{data.menus.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <Calculator key={id} count={id===params.get('menu')?Number(params.get('jumlah')):1} data={data} menu={data.menus.find(m=>m.id===id)} start={id===params.get('menu')?params.get('cost'):null}/>
  </>;
}
