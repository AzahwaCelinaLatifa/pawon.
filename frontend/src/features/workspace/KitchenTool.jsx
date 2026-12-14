import { OrderReview } from './OrderReview.jsx';
import { useSession } from '../../stores/session.js';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { dateInJakarta } from '../../services/workspace.js';
import { calculateIngredients, capacityForDay, recommendPrice, rupiah } from './calculations.js';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';

const checkSchema = z.object({
  menu: z.string(),
  date: z.string().min(1, 'Pilih tanggal.'),
  portions: z.coerce.number().int('Masukkan porsi bulat.').positive('Masukkan jumlah porsi.'),
  cost: z.union([z.literal(''), z.coerce.number().min(0, 'Biaya minimal Rp0.')]),
  margin: z.coerce.number().min(0, 'Margin minimal 0%.').lt(100, 'Margin harus di bawah 100%.'),
});

const titles = {
  calculator: 'Hitung kebutuhan bahan', capacity: 'Cek kapasitas dapur',
  decision: 'Cek kelayakan pesanan', pricing: 'Saran harga jual', scenarios: 'Simulasi alternatif',
};

function CapacityOverview({ data, control }) {
  const date = useWatch({ control, name: 'date' });
  if (!date) return null;
  const { capacity, committed, reserved, remaining } = capacityForDay(data, date);
  const percent = capacity > 0 ? Math.round(100 * (committed + reserved) / capacity) : null;
  const dateLabel = new Date(date + 'T12:00:00+07:00').toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  return <>
    <p className="feature-subtitle">{dateLabel}</p>
    <section className="workspace-card capacity-overview">
      {percent === null ? <p>Kapasitas belum diketahui.</p> : <div>
        <span className="home-ring" style={{ '--used': Math.min(100, percent) + '%' }}><b>{percent}%</b></span>
        <div><h2>{remaining} porsi tersisa</h2>
          <p>{committed} dari {capacity} porsi sudah dijadwalkan.</p>
          {reserved > 0 && <p>{reserved} porsi dicadangkan.</p>}
        </div>
      </div>}
      <dl>
        {data.setup.equipment && <div><dt>Peralatan</dt><dd>{data.setup.equipment}</dd></div>}
        {data.setup.workers != null && <div><dt>Tenaga</dt><dd>{data.setup.workers} orang</dd></div>}
        {data.setup.opens && data.setup.closes && <div><dt>Jam kerja</dt><dd>{data.setup.opens}–{data.setup.closes}</dd></div>}
      </dl>
      <Link to="/usaha/jadwal">Lihat jadwal produksi</Link>
    </section>
  </>;
}

function ToolForm({ type, data }) {
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState('');
  const profile = useSession((state) => state.profile);
  const selected = data.orders.find((item) => item.id === orderId);
  const [result, setResult] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState('');
  const update = useWorkspaceUpdate();
  const { control, register, setValue, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkSchema),
    defaultValues: { menu: params.get('menu') || data.menus[0]?.id || '', date: dateInJakarta(), portions: 1, cost: params.get('cost') || '', margin: 20 },
  });

  function simulate(values) {
    const menu = data.menus.find(({ id }) => id === values.menu);
    const ingredients = menu && calculateIngredients(menu, data.ingredients, values.portions);
    const cost = values.cost === '' ? ingredients?.unitCost : values.cost;
    const price = cost == null ? null : recommendPrice(cost, values.margin);
    const capacity = capacityForDay(data, values.date);
    setSelectedPrice(price == null ? '' : String(price));
    const scenario = { values, menu, ingredients, cost, price, capacity };
    setResult(scenario);
    if (type === 'scenarios') setScenarios((list) => [...list, scenario]);
    update.reset();
  }

  function savePrice(event) {
    event.preventDefault();
    const price = Number(selectedPrice);
    if (!result.menu || !Number.isFinite(price) || price <= 0) return;
    update.command('price', { id:result.menu.id, price }, (workspace) => ({ ...workspace, menus: workspace.menus.map((menu) => menu.id === result.menu.id ? { ...menu, price } : menu) }));
  }

  const capacity = result?.capacity;
  const required = result?.values.portions;
  const rows = result?.ingredients?.rows;
  const materialCost = result?.ingredients?.total;
  let nextDate = null;
  if (result && ['capacity', 'scenarios'].includes(type) && capacity.remaining != null && required > capacity.remaining) {
    const day = new Date(result.values.date + 'T12:00:00+07:00');
    for (let offset = 1; offset <= 14; offset++) {
      const possibleDate = dateInJakarta(new Date(day.getTime() + offset * 86400000));
      if (capacityForDay(data, possibleDate).remaining >= required) {
        nextDate = possibleDate;
        break;
      }
    }
  }

  return (
    <>
      <h1 className={'tool-heading tool-' + type}>{titles[type]}</h1>
      {type === 'capacity' && <CapacityOverview data={data} control={control} />}
      {type === 'decision' && <div className="workspace-card workspace-form">
        <label className="form-field">Pesanan untuk diperiksa<select value={orderId} onChange={(event) => setOrderId(event.target.value)}>
          <option value="">Simulasi menu</option>
          {data.orders.filter((item) => ['Draf', 'Ditawarkan'].includes(item.status)).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.portions} porsi</option>)}
        </select></label>
        {selected && profile.permissions.includes('finance') && <OrderReview key={selected.id} order={selected} data={data} />}
        <Link className="action action--soft" to="/usaha/pesanan">Pilih atau catat pesanan lain</Link>
      </div>}
      {type === 'calculator' && result && <button type="button" className="action edit-calculation" onClick={() => setResult(null)}>Ubah menu dan jumlah</button>}
      <form className="workspace-card workspace-form tool-form" hidden={type === 'calculator' && !!result} noValidate onSubmit={handleSubmit(simulate)} onChange={() => setResult(null)}>
        {type === 'pricing' && <h2>1. Biaya per kotak</h2>}
        {type === 'scenarios' && <h2>Ubah jumlah dan jadwal</h2>}
        {type === 'capacity' && <h2>Simulasikan pesanan</h2>}
        {type !== 'capacity' && <label className="form-field">Menu<select {...register('menu')}><option value="">Pilih menu</option>{data.menus.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>}
        {['capacity', 'decision', 'scenarios'].includes(type) && <label className="form-field">Tanggal produksi<input type="date" {...register('date')} /></label>}
        {type !== 'pricing' && <label className="form-field">Jumlah porsi<input type="number" min="1" {...register('portions')} /></label>}
        {type === 'pricing' && <><label className="form-field">Biaya produksi per porsi (Rp)<input type="number" min="0" placeholder="Ambil biaya bahan dari menu" {...register('cost')} /></label><h2>2. Target laba</h2><label className="form-field">Target margin (%)<input type="number" min="0" max="99" {...register('margin')} /></label></>}
        {Object.values(errors).map(({ message }) => <p key={message} className="form-error" role="alert">{message}</p>)}
        <button type="submit" className="action action--primary">{type === 'pricing' ? 'Hitung ulang' : type === 'calculator' ? 'Hitung bahan' : 'Hitung'}</button>
      </form>
      {type === 'scenarios' && scenarios.length > 0 && <section className="workspace-card">
        <h2>Perbandingan skenario</h2>
        <ul className="workspace-list">
          {scenarios.map((scenario, index) => <li key={index} className="workspace-card">
            <strong>{scenario.menu?.name || 'Menu belum dipilih'}</strong>
            <span>{scenario.values.portions} porsi · {scenario.values.date}</span>
            <span>{scenario.capacity.remaining ?? '—'} porsi tersedia</span>
            <span>Biaya bahan {scenario.ingredients?.total == null ? 'belum lengkap' : rupiah(scenario.ingredients.total)}</span>
          </li>)}
        </ul>
        <button type="button" className="action action--outline" onClick={() => { setScenarios([]); setResult(null); }}>Bersihkan perbandingan</button>
      </section>}
      {result && <section className="workspace-card tool-result" aria-live="polite">
        {type === 'calculator' ? <>
          <p>{result.menu?.name || 'Menu belum dipilih'}</p>
          <p className="calculation-quantity"><b>Jumlah pesanan</b>{required} porsi</p>
        </> : <h2>{type === 'pricing' ? '3. Saran harga jual' : 'Hasil perhitungan'}</h2>}
        {['capacity', 'decision', 'scenarios'].includes(type) && (capacity.remaining == null ? <p>Kapasitas belum diketahui.</p> : <>
          <p>{required} porsi diminta · {capacity.remaining} porsi tersedia</p>{capacity.reserved > 0 && <p>{capacity.reserved} porsi dicadangkan untuk pesanan harian.</p>}
          <progress aria-label="Porsi terjadwal" value={Math.min(capacity.committed + capacity.reserved + required, capacity.capacity)} max={capacity.capacity} />
          {required > capacity.remaining && <div className="workspace-form">
            <p role="status">Kapasitas kurang untuk {required} porsi.</p>
            {capacity.remaining > 0 && <button type="button" className="action action--outline" onClick={() => { setValue('portions', capacity.remaining); handleSubmit(simulate)(); }}>Simulasikan {capacity.remaining} porsi pada tanggal ini</button>}
            {nextDate && <button type="button" className="action action--outline" onClick={() => { setValue('date', nextDate); handleSubmit(simulate)(); }}>Simulasikan {required} porsi pada {nextDate}</button>}
          </div>}
        </>)}
        {['calculator', 'decision'].includes(type) && <>
          {rows?.length ? <ul className="workspace-list material-totals">{rows.map((row) =>
            <li key={row.id} className={row.missing > 0 ? 'material-short' : undefined}>
              <strong>{row.name}</strong>
              <span>{row.required} {row.unit} diperlukan
                <small>{row.stock == null ? 'Stok belum diketahui' : row.stock + ' ' + row.unit + ' tersedia'}
                  {row.missing > 0 && ' · kurang ' + row.missing + ' ' + row.unit}</small>
              </span>
            </li>)}</ul> : <p>Resep belum tersedia.</p>}
          <div className="tool-total">Biaya bahan <strong>{materialCost == null ? 'belum lengkap' : rupiah(materialCost)}</strong>
            {result.ingredients?.unitCost != null && type === 'calculator' && <p>{rupiah(result.ingredients.unitCost)} per porsi</p>}
          </div>
        </>}
        {type === 'decision' && <><Link className="action action--soft" to="/usaha/simulasi">Coba alternatif jumlah dan tanggal</Link><p>{materialCost != null && materialCost > data.setup.cash ? 'Modal tersedia kurang dari biaya bahan.' : 'Periksa biaya tambahan dan kebutuhan modal aktual.'}</p><p>Kelayakan belum dapat diputuskan sampai jadwal alat, tenaga, pengiriman dan seluruh biaya diperiksa.</p></>}
        {type === 'pricing' && (result.price == null ? <p>Masukkan biaya produksi atau pilih menu dengan resep yang lengkap.</p> : <>
          <strong>{rupiah(result.price)} per porsi</strong><p>Harga minimum {rupiah(Math.ceil(result.cost / (1 - result.values.margin / 100)))} · Bulat ke atas Rp500</p>
          <p>Laba perkiraan {rupiah(result.price - result.cost)} per porsi</p>
          <form className="workspace-form" onSubmit={savePrice}>
            <label className="form-field">Harga pilihan (Rp)<input type="number" value={selectedPrice} min="1" required onChange={(event) => setSelectedPrice(event.target.value)} /></label>
            {Number(selectedPrice) > 0 && <p>Margin perkiraan {((1 - result.cost / Number(selectedPrice)) * 100).toFixed(1)}%</p>}
            <div className="workspace-actions"><button type="button" className="action action--outline" onClick={() => setResult(null)}>Batal</button><button type="submit" className="action action--primary" disabled={!result.menu || update.isPending}>Simpan harga menu</button></div>
          </form>
          {update.isSuccess && <p role="status">Harga menu disimpan.</p>}
          {update.isError && <p role="alert">Harga belum tersimpan.</p>}
        </>)}
      </section>}
      {type === 'calculator' && result && <aside className="workspace-card calculation-links">
        {result.ingredients?.unitCost != null && <Link className="action action--primary" to={'/usaha/harga?' + new URLSearchParams({ menu: result.menu.id, cost: String(Math.ceil(result.ingredients.unitCost)) })}>Lanjut ke saran harga jual</Link>}
        {profile.permissions.includes('kitchen') && <Link className="action action--outline" to="/usaha/belanja">Lihat daftar belanja</Link>}
      </aside>}
    </>
  );
}

export function KitchenTool({ type }) {
  const workspace = useWorkspace();
  if (workspace.isError) return <p role="alert">Data usaha gagal dimuat.</p>;
  if (!workspace.data) return <p role="status">Memuat…</p>;
  return <ToolForm key={type} type={type} data={workspace.data} />;
}




