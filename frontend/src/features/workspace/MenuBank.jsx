import { FeaturePhoto } from './FeaturePhoto.jsx';
import cookPhoto from '../../assets/page2/menu-resep-mobile.webp';
import cookPhotoWide from '../../assets/page2/menu-resep-desktop.webp';
import exampleMeal from '../../assets/page2/menu-ayam-mobile.webp';
import exampleMealWide from '../../assets/page2/menu-ayam-desktop.webp';
import kitchenPhoto from '../../assets/page2/menu-dapur-mobile.webp';
import kitchenPhotoWide from '../../assets/page2/menu-dapur-desktop.webp';
import { Link, useSearchParams } from 'react-router';
import { useWorkspace } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import { MenuPhoto } from './MenuPhoto.jsx';
import { RecipeList } from './RecipeVersions.jsx';
import { MenuEditor } from './MenuEditor.jsx';
import './menuBank.css';
import './recipes.css';

export function MenuBank({ view }) {
  const {data,isError} = useWorkspace();
  const profile = useSession(state => state.profile);
  const finance = profile.permissions.includes('finance');
  const [params,setParams] = useSearchParams();
  const term = params.get('cari') ?? '';
  if (isError) return <p role="alert">Menu gagal dimuat.</p>;
  if (!data) return <p role="status">Memuat menu…</p>;
  if (view === 'new') return <MenuEditor />;
  if (view === 'recipes') return <RecipeList data={data} finance={finance} />;
  const menus = data.menus.filter(menu => [menu.name,menu.variation,...(menu.components ?? []).map(c=>c.name)]
    .some(value => value?.toLocaleLowerCase('id').includes(term.trim().toLocaleLowerCase('id'))));
  return <article className="menu-bank">
    <h1>Daftar menu</h1>
    <p>Pilih produk yang akan ditawarkan kepada pelanggan.</p>
    <div className="bank-columns">
      <section className="bank-card bank-results" aria-label="Produk">
        <input className="bank-search" aria-label="Cari menu" placeholder="Cari menu" type="search"
          value={term} onChange={e => {
            const next = e.target.value;
            setParams(next ? {cari:next} : {}, {replace:true,preventScrollReset:true});
          }} />
        <div className="bank-banner">
          <div><b>Menu siap dikelola</b><p>Kelompokkan menu untuk pesanan.</p></div>
          <FeaturePhoto mobile={kitchenPhoto} desktop={kitchenPhotoWide} />
        </div>
        {!menus.length && <p role="status">{term ? 'Menu tidak ditemukan.' : 'Belum ada menu. Pilih Tambah menu untuk mulai.'}</p>}
        {menus.map((menu,index) => {
          const demo = !profile.businessId && menu.id === 'ayam';
          const description = menu.components?.map(c=>c.name).join(', ') || menu.variation ||
            (demo ? 'Nasi, ayam, sayur, dan tempe.' : menu.ingredients.length + ' bahan resep');
          return <Link key={menu.id} className="bank-product" to={'/usaha/menu-harian?menu=' + encodeURIComponent(menu.id)}>
            {menu.photo ? <MenuPhoto menu={menu}/> : demo && <FeaturePhoto mobile={exampleMeal} desktop={exampleMealWide} />}
            <span><b>{menu.name}</b><span>{description}</span></span>
            {index === 0 && <i aria-hidden="true">›</i>}
          </Link>;
        })}
      </section>
      <aside>
        <section className="bank-card bank-actions">
          <h2>Kelola penawaran</h2>
          <Link className="bank-primary" to="/usaha/menu/baru">Tambah menu</Link>
          {finance && <Link to="/usaha/harga">Hitung harga jual</Link>}
          <Link to="/usaha/menu-harian">Atur menu hari ini</Link>
          <Link to="/usaha/menu/resep">Buka kumpulan resep</Link>
        </section>
        <div className="bank-story"><div><h2>Dari resep ke menu</h2><p>Kelola bahan, resep, serta pilihan menu.</p></div><FeaturePhoto mobile={cookPhoto} desktop={cookPhotoWide} /></div>
      </aside>
    </div>
  </article>;
}
