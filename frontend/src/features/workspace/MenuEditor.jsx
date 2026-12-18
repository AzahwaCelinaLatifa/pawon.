import { uploadPhoto } from '../../services/cloud.js';
import { readMenuPhoto } from './menuPhoto.js';
import { useRef, useState } from 'react';
import { units, unitOf, finishRecipe } from './product.js';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import { quantityInStockUnit } from './calculations.js';

const categories = ['Makanan pokok','Lauk','Sayur','Pelengkap','Sambal','Buah','Kerupuk','Minuman','Lainnya'];
const newPart = category => ({key:crypto.randomUUID(),category,name:''});

// Konten mulai dari kiri dan memakai lebar penuh, seperti halaman lain
const alignLeft = `
article.menu-editor { grid-column: 1 / -1; justify-self: stretch; width: 100%; max-width: none !important; margin-inline: 0 !important; }
article.menu-editor > h1, article.menu-editor > form { margin-inline: 0 !important; max-width: none !important; text-align: left; }
`;

export function MenuEditor() {
  const navigate = useNavigate();
  const [params]=useSearchParams();
  const {data,isError}=useWorkspace();
  const copied=data?.menus.find(m=>m.id===params.get('salin'));
  const [single,setSingle] = useState(params.has('lengkapi')||copied?.kind==='single');
  const [chosenUnit,setChosenUnit]=useState(copied?.unit||'');
  const [parts,setParts] = useState(() => copied?.components?.length ? copied.components.map(c=>({...c,key:crypto.randomUUID()})):categories.slice(0,4).map(newPart));
  const [fileName,setFileName] = useState('');
  const shown = single ? parts.slice(0,1) : parts;
  function editPart(key,change) {
    setParts(items=>items.map(item=>item.key === key ? {...item,...change} : item));
  }
  const businessId = useSession(state => state.profile?.businessId);
  const finance = useSession(state => state.profile.permissions.includes('finance'));
  const [uploading,setUploading] = useState(false);
  const draft = useRef(null);

  const update = useWorkspaceUpdate();
  const [lines, setLines] = useState(()=>copied?.ingredients.map((_,i)=>'copy'+i)||[]);
  const [error, setError] = useState('');
  if (isError) return <p role="alert">Menu belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat menu…</p>;

  const original=data.menus.find(m=>m.estimated && m.id===params.get('lengkapi'));
  if (original && !finance) return <p role="alert">Perlu izin keuangan untuk melengkapi produk estimasi.</p>;
  const unit=chosenUnit||unitOf(original,data.setup);
  const needsLimit=unit!==unitOf(null,data.setup);
  const copyFor=line=>line.startsWith('copy')?copied.ingredients[Number(line.slice(4))]:null;
  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const ingredients = lines.map((line) => {
      const id = fields.get(line + '-ingredient');
      const unit = data.ingredients.find((item) => item.id === id)?.unit;
      const quantity = quantityInStockUnit(Number(fields.get(line + '-quantity')), fields.get(line + '-unit'), unit);
      return { id, quantity, yieldPercent: Number(fields.get(line + '-yield')) };
    });
    const name = fields.get('name').trim();
    if (!name || !ingredients.length || ingredients.some(({ id, quantity }) => !id || !Number.isFinite(quantity) || quantity <= 0)) {
      setError('Periksa nama menu, takaran, dan satuan bahan.');
      return;
    }
    setError('');
    // Keep the uploaded object if the API response is lost or the revision changes.
    const file = form.elements.namedItem('photo').files[0];
    const prior = draft.current;
    const retry = prior && prior.businessId === businessId && prior.file === file;
    const id = original?.id || (retry ? prior.id : crypto.randomUUID());
    let photo;
    setUploading(true);
    try { photo = retry ? prior.photo : await uploadPhoto(businessId,id,await readMenuPhoto(file)); }
    catch (error) { setError(error.message || 'Foto tidak dapat dibuka.'); return; }
    finally { setUploading(false); }
    const menu = {
      id, name, unit:fields.get('productUnit')||unit, dayLimit:Number(fields.get('dayLimit'))||undefined, kind:single ? 'single' : 'package', variation:fields.get('variation').trim(),
      components:shown.filter(p=>p.name.trim()).map(p=>({category:p.category,name:p.name.trim()})),
      price: Number(fields.get('price')), ingredients, photo,
      batchSize: Number(fields.get('batchSize')), wholeBatch: fields.has('wholeBatch'), bufferPercent: Number(fields.get('buffer')),
    };
    const content = JSON.stringify(menu);
    const requestId = retry && prior.content === content ? prior.requestId : crypto.randomUUID();
    draft.current = {businessId,file,id,photo,content,requestId};
    update.command(original?'completeMenu':'create', { table:'menus', row:menu }, (workspace) => original?finishRecipe(workspace,menu):({ ...workspace, menus: [...workspace.menus, menu] }), {
      requestId,
      onSuccess: () => { draft.current = null; navigate('/usaha/menu',{replace:true}); },
    });
  }

  return <article className="menu-editor">
    <style>{alignLeft}</style>
    <h1>Susun menu</h1>
    <form onSubmit={save}>
      <section className="menu-entry">
        <label>Nama<input name="name" aria-label="Nama menu" placeholder="Nasi box ayam" maxLength={120} required defaultValue={original?.name||(copied&&copied.name+' (salinan)')||(!data.menus.length ? data.setup.firstMenu ?? '' : '')} /></label>
        <label className="form-field">Satuan produk<select name="productUnit" value={unit} onChange={e=>setChosenUnit(e.target.value)} disabled={!!original}>{units.map(u=><option key={u}>{u}</option>)}</select></label>
        <label className="form-field">Kapasitas produk per hari<input name="dayLimit" required={needsLimit} defaultValue={copied?.dayLimit} type="number" min="1" placeholder="Wajib jika satuan berbeda" /></label>
        <div className="menu-kind">
          Jenis menu
          <div>{['Paket makanan','Menu satuan'].map((label,i)=><button type="button" key={label} aria-pressed={single === Boolean(i)} onClick={()=>setSingle(Boolean(i))}>{label}</button>)}</div>
        </div>
        <section className="menu-parts">
          <h2>Komponen menu</h2>
          <p>Isi komponen sesuai kebutuhan. Menu satuan cukup satu komponen.</p>
          {shown.map((part,i)=><div key={part.key} className="menu-part">
            <select aria-label={'Kategori ' + (i+1)} value={part.category} onChange={e=>editPart(part.key,{category:e.target.value})}>
              {categories.map(c=><option key={c}>{c}</option>)}
            </select>
            <input aria-label={'Komponen ' + (i+1)} placeholder={['Nasi','Ayam kecap','Sayur','Tempe'][i] ?? 'Nama komponen'}
              value={part.name} maxLength={100} onChange={e=>editPart(part.key,{name:e.target.value})} />
            {!single && parts.length>1 && <button type="button" aria-label={'Hapus komponen ' + (i+1)} onClick={()=>setParts(parts.filter(p=>p.key!==part.key))}>×</button>}
          </div>)}
          {!single && parts.length < 30 && <button className="add-part" type="button" onClick={()=>setParts([...parts,newPart('Lainnya')])}>+ Tambah komponen</button>}
          <p>Misalnya sambal, buah, atau kerupuk.</p>
        </section>
        <label>Variasi<input name="variation" defaultValue={copied?.variation} placeholder="Setengah nasi, ganti lauk" maxLength={300} /></label>
        {finance && <label>Harga<input name="price" aria-label={'Harga per '+unit+' (Rp)'} type="number" min="0" placeholder="Rp15.000" defaultValue={original?.price??copied?.price} required /></label>}
        <section className="workspace-form menu-recipe">
          <h2>Bahan dan takaran</h2>
          {!data.ingredients.length && <Link className="action action--soft" to="/usaha/stok">Tambahkan bahan di persediaan</Link>}
          <label className="form-field">Hasil per sekali produksi<input name="batchSize" type="number" min="1" defaultValue={copied?.batchSize??1} required /><span className="form-hint">Jumlah produk yang dihasilkan dalam satu kali proses.</span></label>
          <label><input type="checkbox" name="wholeBatch" defaultChecked={copied?.wholeBatch} /> Jika jumlah tidak pas, buat satu proses penuh</label>
          <label className="form-field">Cadangan bahan (%)<input name="buffer" type="number" min="0" max="100" step="any" defaultValue={copied?.bufferPercent??0} required /><span className="form-hint">Tambahan untuk bahan susut atau berlebih, misalnya 5%.</span></label>
          {lines.map((line) => <fieldset className="workspace-card" key={line}>
            <legend>Bahan resep</legend>
            <label className="form-field">Bahan<select name={line + '-ingredient'} defaultValue={copyFor(line)?.id} required><option value="">Pilih bahan</option>{data.ingredients.map(({ id, name, unit }) => <option value={id} key={id}>{name} ({unit})</option>)}</select></label>
            <label className="form-field">Takaran per {unit}<input name={line + '-quantity'} defaultValue={copyFor(line)?.quantity} type="number" min="0.001" step="any" placeholder="Contoh: 75" required /></label>
            <label className="form-field">Satuan takaran<select name={line + '-unit'}><option value="">Satuan stok</option><option value="kg">kg</option><option value="l">liter</option></select></label>
            <label className="form-field">Bahan yang siap dipakai (%)<input name={line + '-yield'} type="number" min="0.01" max="100" step="any" defaultValue={copyFor(line)?.yieldPercent??100} required /><span className="form-hint">Isi 100% jika semua bahan bisa dipakai.</span></label>
            <button type="button" className="action action--outline" onClick={() => setLines(lines.filter((item) => item !== line))}>Hapus baris bahan</button>
          </fieldset>)}
          <button type="button" className="action action--outline" onClick={() => setLines([...lines, crypto.randomUUID()])}>Tambah bahan</button>
        </section>
      </section>
      <aside>
        <div className="menu-guide"><h2>Informasi menu</h2><p>Periksa nama, harga, dan rincian menu sebelum menyimpan.</p></div>
        <label className="menu-upload">Foto menu (opsional)
          <span><b>{fileName || 'Unggah foto'}</b>JPG, PNG atau WEBP</span>
          <input type="file" aria-label="Foto menu" name="photo" accept="image/jpeg,image/png,image/webp" onChange={e=>setFileName(e.target.files[0]?.name ?? '')} />
        </label>
        {(error || update.isError) && <p role="alert" className="form-error">{error || (update.error?.status ? update.error.message : 'Status penyimpanan belum pasti. Coba simpan lagi setelah koneksi pulih.')}</p>}
        <button type="submit" className="bank-primary" disabled={uploading || update.isPending}>Simpan menu</button>
      </aside>
    </form>
  </article>;
}