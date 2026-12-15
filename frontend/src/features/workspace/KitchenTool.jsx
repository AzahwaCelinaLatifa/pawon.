import { useState } from 'react';
import { Link } from 'react-router';
import { useSession } from '../../stores/session.js';
import { dateInJakarta } from '../../services/workspace.js';
import { DecisionTool } from './CheckPanel.jsx';
import { Pricing } from './Pricing.jsx';
import { calculateIngredients,capacityForDay,rupiah } from './calculations.js';
import { unitOf } from './product.js';
import { useWorkspace } from './useWorkspace.js';

function ToolForm({data,type}) {
  const profile=useSession(s=>s.profile);
  const [date,setDate]=useState(dateInJakarta());
  const [id,setId]=useState(data.menus[0]?.id||'');
  const [required,setRequired]=useState(1);
  const [show,setShow]=useState(false);
  const menu=data.menus.find(m=>m.id===id);
  const unit=unitOf(menu,data.setup);
  const capacity=capacityForDay(data,date,{menuId:id,portions:required});
  const result=menu&&show?calculateIngredients(menu,data.ingredients,required):null;
  const {rows,total:materialCost}=result||{};
  const percent=capacity.capacity?Math.min(100,Math.round(100*(capacity.committed+capacity.reserved)/capacity.capacity)):0;
  return <>
    <h1 className="tool-heading">{type==='capacity'?'Cek kapasitas dapur':'Hitung kebutuhan bahan'}</h1>
    <form className="workspace-card workspace-form tool-form" hidden={type==='calculator'&&show} onSubmit={e=>{e.preventDefault();setShow(true);}}>
      <label className="form-field">Menu<select value={id} required onChange={e=>setId(e.target.value)}>{data.menus.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      {type==='capacity'&&<label className="form-field">Tanggal produksi<input type="date" value={date} required onChange={e=>setDate(e.target.value)}/></label>}
      <label className="form-field">Jumlah {unit}<input type="number" min="1" required value={required||''} onChange={e=>setRequired(Number(e.target.value))}/></label>
      {type==='calculator'&&<button className="action action--primary">Hitung bahan</button>}
    </form>
    {type==='capacity'&&<section className="workspace-card capacity-overview">
      {capacity.capacity?<div>
        <span className="home-ring" style={{'--used':percent+'%'}}><b>{percent}%</b></span>
        <div><h2>{capacity.remaining} {unit} tersisa</h2><p>Terpakai {capacity.committed} · cadangan {capacity.reserved} · kapasitas {capacity.capacity} {unit}</p>
        {capacity.mixed&&<p>Setara kapasitas {menu?.name}.</p>}
        {required>capacity.remaining&&<p>Kapasitas kurang {required-capacity.remaining} {unit}.</p>}</div>
      </div>:<p>Kapasitas belum diketahui.</p>}
      <p>{data.setup.equipment} · {data.setup.workers} orang · {data.setup.opens}–{data.setup.closes} WIB</p>
      <Link to="/usaha/jadwal">Lihat jadwal produksi</Link>
      <Link className="action action--primary" to={'/usaha/simulasi?'+new URLSearchParams({menu:id,tanggal:date,jumlah:required})}>Coba di simulasi</Link>
    </section>}
    {!menu&&<Link to="/usaha/menu">Buka daftar menu</Link>}
    {result&&<>
      <button className="action edit-calculation" onClick={()=>setShow(false)}>Ubah menu dan jumlah</button>
      <section className="workspace-card tool-result" aria-live="polite">
        <p>{menu.name} · {required} {unit}</p>
          {rows?.length ? <ul className="workspace-list material-totals">{rows.map((row) =>
            <li key={row.id} className={row.missing > 0 ? 'material-short' : undefined}>
              <strong>{row.name}</strong>
              <span>{row.required} {row.unit} diperlukan
                <small>{row.stock == null ? 'Stok belum diketahui' : row.stock + ' ' + row.unit + ' tersedia'}
                  {row.missing > 0 && ' · kurang ' + row.missing + ' ' + row.unit}</small>
              </span>
            </li>)}</ul> : <p>Resep belum tersedia.</p>}
          <div className="tool-total">Biaya bahan <strong>{!profile.permissions.includes('finance')?'Khusus pengelola keuangan':materialCost == null ? 'belum lengkap' : rupiah(materialCost)}</strong>
            {profile.permissions.includes('finance')&&result.unitCost != null && type === 'calculator' && <p>{rupiah(result.unitCost)} per {unit}</p>}
          </div>


      </section>
      <aside className="workspace-card calculation-links">
        {profile.permissions.includes('finance')&&result.unitCost!=null&&<Link className="action action--primary" to={'/usaha/harga?'+new URLSearchParams({menu:id,cost:Math.ceil(result.unitCost),jumlah:required})}>Lanjut ke saran harga jual</Link>}
        <Link className="action action--outline" to="/usaha/belanja">Lihat daftar belanja</Link>
      </aside>
    </>}
  </>;
}

export function KitchenTool({ type }) {
  const workspace = useWorkspace();
  if (workspace.isError) return <p role="alert">Data usaha belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!workspace.data) return <p role="status">Memuat…</p>;
  if(type==='pricing') return <Pricing data={workspace.data}/>;
  if(['decision','scenarios'].includes(type)) return <DecisionTool key={type} type={type} data={workspace.data}/>;
  return <ToolForm key={type} type={type} data={workspace.data} />;
}
