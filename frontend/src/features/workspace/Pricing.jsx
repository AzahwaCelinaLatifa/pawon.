import { useSession } from '../../stores/session.js';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CostInputs } from './CheckPanel.jsx';
import { calculateIngredients,rupiah } from './calculations.js';
import { costNames,priceAdvice,totalCosts } from './economics.js';
import { unitOf } from './product.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

const styles = `
.pricing-page { grid-column: 1 / -1; width: 100%; justify-self: start; margin: 0; container-type: inline-size; display: grid; gap: 16px; align-content: start; }
.pricing-page .tool-heading { margin: 0; }
.pricing-page .workspace-form { max-width: none; width: 100%; margin: 0; }
.pricing-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.pricing-main, .pricing-side { display: grid; gap: 16px; min-width: 0; align-content: start; }
.pricing-page h2 { margin: 0; }
.pricing-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; align-items: end; }
.pricing-note { margin: 0; padding: 10px 12px; border-radius: 10px; background: #eef3e7; font-size: 14px; line-height: 1.45; color: var(--muted); }
.pricing-page .price-hero h2 { font-size: clamp(30px, 7cqi, 42px); line-height: 1.15; margin-block: 4px 12px; }
.pricing-page .price-hero h2 small { font-size: 16px; font-weight: 600; }
.price-limits { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 0; padding-top: 12px; border-top: 1px solid rgba(255,255,255,.22); }
.price-limits dt { font-size: 13px; opacity: .8; }
.price-limits dd { margin: 2px 0 0; font-weight: 800; }
.price-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 0; }
.price-stats div { padding: 10px 12px; border: 1px solid var(--edge); border-radius: 12px; }
.price-stats dt { font-size: 13px; color: var(--muted); }
.price-stats dd { margin: 2px 0 0; font-size: 17px; font-weight: 800; overflow-wrap: anywhere; }
@container (min-width: 720px) {
  .pricing-grid { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 20px; }
  .pricing-side { position: sticky; top: 16px; }
}
`;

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
  return <div className="pricing-grid" onChange={()=>update.reset()}>
    <div className="pricing-main">
      <div className="workspace-form workspace-card">
        <h2>Biaya per {unit}</h2>
        <div className="pricing-fields">
          <label className="form-field">Jumlah {unit}<input type="number" min="1" value={quantity||''} onChange={e=>{setQuantity(Number(e.target.value));if(start&&manual===start)setManual('');}}/></label>
          <label className="form-field">Biaya produksi per {unit} (Rp)<input type="number" min="0" value={manual} onChange={e=>setManual(e.target.value)} placeholder={base==null?'Masukkan biaya dasar':String(Math.ceil(base))}/></label>
        </div>
        <p className="pricing-note">{manual!==''?'Menggunakan biaya yang Anda masukkan.':!menu?'Gunakan biaya per produk.':menu.estimated?'Perkiraan awal dari profil produk.':'Biaya bahan dihitung dari resep dan jumlah produk.'} Tambahkan hanya biaya yang belum masuk.</p>
        <details open={data.setup.dashboardMode==='full'||totalCosts(costs)>0}><summary>Biaya tambahan · {rupiah(totalCosts(costs))}</summary>
  <CostInputs values={costs} change={(k,v)=>setCosts({...costs,[k]:v})}/>
</details>
{totalCosts(costs)===0&&<p role="alert">Biaya tambahan masih Rp 0. Cek biaya lainnya.</p>}
        <div className="pricing-fields">
          <label className="form-field">Target laba dari harga jual (%)<input type="number" min="0" max="99.99" step="any" value={target} onChange={e=>setTarget(e.target.value)}/></label>
          <label className="form-field">Pembulatan<select value={rounding} onChange={e=>setRounding(Number(e.target.value))}>{[1,100,500,1000,5000].map(n=><option key={n} value={n}>{rupiah(n)}</option>)}</select></label>
        </div>
        <button
  type="button"
  className="action action--outline"
  onClick={() => {
    setChoice(null);
    update.reset();
  }}
>
  <span>Hitung ulang</span>
</button>
      </div>
    </div>
    <div className="pricing-side">{result?<>
      <section className="price-hero" aria-live="polite">
        <span>Saran harga jual</span>
        <h2>{rupiah(result.suggested)} <small>per {unit}</small></h2>
        <dl className="price-limits">
          <div><dt>Harga balik modal</dt><dd>{rupiah(Math.ceil(result.cost))}</dd></div>
          <div><dt>Minimum sesuai target</dt><dd>{rupiah(result.minimum)}</dd></div>
        </dl>
      </section>
      <section className="workspace-form workspace-card">
        <label className="form-field">Harga pilihan (Rp)<input type="number" value={choice??result.suggested} min="1" onChange={e=>setChoice(e.target.value)}/></label>
        <dl className="price-stats">
          <div><dt>Laba per {unit}</dt><dd>{rupiah(result.profit)}</dd></div>
          <div><dt>Total laba</dt><dd>{rupiah(result.profit*quantity)}</dd></div>
          <div><dt>Laba dari harga jual</dt><dd>{result.margin?.toFixed(1)??'—'}%</dd></div>
          <div><dt>Kenaikan dari biaya</dt><dd>{result.markup?.toFixed(1)??'—'}%</dd></div>
        </dl>
        {result.chosen<result.minimum&&<p role="alert">Harga pilihan di bawah target. Naikkan setidaknya {rupiah(result.minimum-result.chosen)}.</p>}
        {menu&&canEditMenu&&<>
          <p className="pricing-note">Harga saat ini {rupiah(menu.price)}. Tagihan lama tetap. Periksa ulang penawaran terbuka.</p>
          <button type="button" className="action action--primary" onClick={save} disabled={update.isPending||!Number.isSafeInteger(result.chosen)||result.chosen<1}>Simpan harga menu</button>
        </>}
        {update.isSuccess&&<p role="status">Harga menu disimpan.</p>}
        {update.error&&<p role="alert">{update.error.message}</p>}
      </section>
    </>:<p className="check-note">Isi biaya dan jumlah. Target laba dari harga jual harus 0 sampai kurang dari 100%.</p>}</div>
  </div>;
}

export function Pricing({data}) {
  const [params]=useSearchParams();
  const [id,setId]=useState(params.get('menu')||data.menus[0]?.id||'');
  const picker=<label className="workspace-form form-field">Produk<select value={id} onChange={e=>setId(e.target.value)}>
    <option value="">Hitung tanpa menu</option>{data.menus.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>;
  return <div className="pricing-page">
    <style>{styles}</style>
    <h1 className="tool-heading">Saran harga jual</h1>
    <div className="workspace-card">{picker}</div>
    <Calculator key={id} count={id===params.get('menu')?Number(params.get('jumlah')):1} data={data} menu={data.menus.find(m=>m.id===id)} start={id===params.get('menu')?params.get('cost'):null}/>
  </div>;
}