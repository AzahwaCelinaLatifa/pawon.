import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { recordRecipeVersion } from './recipeVersions.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import kitchen from '../../assets/home-d-IconKitchen.svg';
import box from '../../assets/home-d-IconBox.svg';

const bank = '/usaha/menu/resep';
const pathFor = menu => bank + '/' + encodeURIComponent(menu.id);
const amount = (line, ingredients, servings = 1) => {
  const ingredient = ingredients.find(item => item.id === line.id);
  const unit = ingredient?.unit ?? '';
  const total = line.quantity * servings;
  const large = total >= 1000 && ['g','ml'].includes(unit);
  const quantity = (large ? total/1000 : total).toLocaleString('id-ID',{maximumFractionDigits:6});
  return {name:ingredient?.name ?? 'Bahan',value:quantity + ' ' + (large ? unit==='g' ? 'kg' : 'l' : unit)};
};

export function RecipeList({ data, finance }) {
  const [params,setParams] = useSearchParams();
  const {menuId,stage} = useParams();
  const term = params.get('cari') ?? '';
  const results = data.menus.filter(item => item.name.toLocaleLowerCase('id').includes(term.trim().toLocaleLowerCase('id')));
  const menu = menuId ? data.menus.find(item=>item.id===menuId) : results[0];
  if (menuId && !menu) return <p role="alert">Resep tidak ditemukan. <Link className="action action--outline" to={bank}>Kembali ke kumpulan resep</Link></p>;
  if (stage === 'versi') return <History menu={menu} ingredients={data.ingredients} />;
  if (stage === 'baru') return <VersionForm menu={menu} ingredients={data.ingredients} />;
  if (menuId) return <Detail menu={menu} ingredients={data.ingredients} finance={finance}/>;
  return <article className="menu-bank recipe-bank">
    <h1>Kumpulan resep</h1>
    <p>Gunakan takaran yang sama setiap kali memasak.</p>
    <div className="bank-columns">
      <section className="bank-card">
        <input type="search" className="bank-search" aria-label="Cari resep" placeholder="Cari resep" value={term}
          onChange={e=>setParams(e.target.value ? {cari:e.target.value} : {},{replace:true,preventScrollReset:true})} />
        {results.map((item,index)=>{
          const first = item.ingredients[0] && amount(item.ingredients[0],data.ingredients);
          return <Link key={item.id} className="recipe-row" to={pathFor(item)}>
            <img src={index ? box : kitchen} width="22" height="22" alt=""/>
            <span><b>{item.name}</b><span>{item.ingredients.length === 1 ? first.value + ' ' + first.name.toLocaleLowerCase('id') + ' per porsi' :
              (item.batchSize ?? 1) + ' porsi sekali masak · ' + (item.equipmentTime || item.ingredients.length + ' bahan')}</span></span>
            {index===0 && <i aria-hidden="true">›</i>}
          </Link>;
        })}
        {!menu && <p role="status">{term ? 'Resep tidak ditemukan.' : 'Belum ada resep.'}</p>}
      </section>
      <aside className="bank-card bank-actions">
        {menu ? <>
          <h2>Resep {menu.name}</h2>
          <p>Simpan perubahan takaran sebagai versi baru agar resep sebelumnya tetap tersedia.</p>
          <Link className="bank-primary" to={pathFor(menu)+'/baru'}>Buat versi resep</Link>
          <Link to={pathFor(menu)+'/versi'}>Lihat riwayat versi</Link>
        </> : <Link className="bank-primary" to="/usaha/menu/baru">Tambah menu</Link>}
      </aside>
    </div>
  </article>;
}

function Detail({menu,ingredients,finance}) {
  const count = menu.batchSize ?? 1;
  const steps = menu.instructions?.split('\n').filter(step=>step.trim()) || [];
  return <article className="menu-bank recipe-detail">
    <h1>{menu.name}</h1>
    <p>Resep versi {menu.recipeVersion ?? 1} · Hasil {count} porsi</p>
    <div className="bank-columns">
      <section className="bank-card">
        <h2>Takaran untuk {count} porsi</h2>
        <dl>{menu.ingredients.map((line,i)=>{
          const item = amount(line,ingredients,count);
          return <div key={i}><dt>{item.name}</dt><dd>{item.value}</dd></div>;
        })}</dl>
        {menu.variation && <p>Variasi · {menu.variation}</p>}
      </section>
      <section className="bank-card">
        <h2>Urutan kerja</h2>
        {steps.length ? <ol>{steps.map((step,i)=><li key={i}>{step}</li>)}</ol> :
          <p>Belum ada langkah memasak. Tambahkan saat menyusun versi baru.</p>}
        {menu.equipmentTime && <p>{menu.equipmentTime}</p>}
        <Link className="bank-primary" to={pathFor(menu)+'/versi'}>Lihat versi resep</Link>
      </section>
      {finance && <Link className="recipe-row" to="/usaha/harga"><span><b>Hitung biaya dan harga jual</b><span>Gunakan kalkulator usaha.</span></span><i>›</i></Link>}
    </div>
  </article>;
}

function History({menu,ingredients}) {
  return <article className="version-page">
    <h1>Versi resep {menu.name}</h1>
    <p>Pesanan lama tetap menggunakan takaran saat dikonfirmasi.</p>
    {[menu,...(menu.recipeHistory ?? []).slice().reverse()].map((recipe,index)=>{
      const count = recipe.batchSize ?? 1;
      const version = index ? recipe.version : menu.recipeVersion ?? 1;
      return <section key={version}>
        <h2>Versi {version} · {index ? new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'}).format(new Date(recipe.replacedAt)) + ' WIB' : 'Sedang digunakan'}</h2>
        <p>{count} porsi, {recipe.ingredients.map(line=>{
          const item = amount(line,ingredients,count);
          return item.value + ' ' + item.name.toLocaleLowerCase('id');
        }).join(', ')}.</p>
        {recipe.instructions && <p>{recipe.instructions}</p>}
        {recipe.equipmentTime && <p>{recipe.equipmentTime}</p>}
      </section>;
    })}
    <Link className="bank-primary" to={pathFor(menu)+'/baru'}>Susun versi baru</Link>
  </article>;
}

function VersionForm({menu,ingredients}) {
  const update = useWorkspaceUpdate();
  const navigate = useNavigate();
  const version = menu.recipeVersion ?? 1;
  function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const changes = {
      quantities: menu.ingredients.map((_,index)=>Number(fields.get('quantity-' + index))),
      batchSize:Number(fields.get('batchSize')),wholeBatch:fields.has('wholeBatch'),bufferPercent:Number(fields.get('buffer')),
      instructions:fields.get('instructions').trim(),equipmentTime:fields.get('equipmentTime').trim(),
    };
    update.command('recipe',{id:menu.id,version,changes},current=>recordRecipeVersion(current,menu.id,version,changes),
      {onSuccess:()=>navigate(pathFor(menu)+'/versi',{replace:true})});
  }
  return <article className="version-page version-edit">
    <h1>Susun resep</h1>
    <p>Perubahan berlaku untuk produksi berikutnya.</p>
    <form onSubmit={save} key={version}>
      <section>
        <div className="version-field">
          <b>Nama dan hasil</b>
          <label>{menu.name} · <input name="batchSize" aria-label="Porsi per batch" type="number" min="1" defaultValue={menu.batchSize ?? 1} required /> porsi</label>
        </div>
        <div className="version-field"><b>Bahan</b>
          {menu.ingredients.map((line,index)=>{
            const material = ingredients.find(item=>item.id===line.id);
            return <label key={index}>{material?.name} <input aria-label={'Takaran ' + material?.name} name={'quantity-'+index} type="number" min="0.001" step="any" defaultValue={line.quantity} required /> {material?.unit} per porsi</label>;
          })}
        </div>
        <label className="version-field"><b>Cara membuat</b><textarea rows="2" name="instructions" placeholder="Tulis satu langkah per baris" maxLength={3000} defaultValue={menu.instructions ?? ''}/></label>
        <label className="version-field"><b>Alat dan waktu</b><input name="equipmentTime" placeholder="1 kompor · 40 menit" maxLength={200} defaultValue={menu.equipmentTime ?? ''}/></label>
        <details><summary>Pengaturan produksi</summary>
          <label><input type="checkbox" name="wholeBatch" defaultChecked={menu.wholeBatch} /> Bulatkan ke batch penuh</label>
          <label>Buffer (%) <input name="buffer" type="number" min="0" max="100" step="any" defaultValue={menu.bufferPercent ?? 0} required /></label>
        </details>
      </section>
      <aside><button className="bank-primary" disabled={update.isPending}>Simpan sebagai versi baru</button>
        {update.error && <p role="alert">{update.error.message}</p>}
      </aside>
    </form>
  </article>;
}
