import {QuickCheck} from './CheckPanel.jsx';
import {CapitalSummary} from './Insights.jsx';
import {handovers,orderUnit,unitOf} from './product.js';
import {useSearchParams,Navigate} from 'react-router';
import { lazy, Suspense, useState } from 'react';
import { Download } from 'lucide-react';
import { StockHistory } from './StockHistory.jsx';
import { ProductionResult } from './ProductionResult.jsx';
import { reservedStock } from './purchases.js';
import './records.css';
import { OrdersPage } from './OrdersPage.jsx';
import { PaymentProof } from './PaymentProof.jsx';
import { CollectivePayments } from './CollectivePayments.jsx';
import { DemoInvitations } from './DemoInvitations.jsx';
import { MemberInvites } from './MemberInvites.jsx';
import { AccessSettings } from './AccessSettings.jsx';
import { Invoices } from './Invoices.jsx';
import { netPaid } from './invoices.js';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { useSession } from '../../stores/session.js';
import { dateInJakarta } from '../../services/workspace.js';
import { rupiah } from './calculations.js';
import { cashProjection } from './cashProjection.js';
import { downloadFinancialSpreadsheet } from './exportSpreadsheet.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';
import { RoleAvatar } from '../../components/ui/RoleAvatar.jsx';
import { FeatureStory } from './FeatureStory.jsx';

const ProductionCalendar = lazy(() => import('./ProductionCalendar.jsx'));

const required = z.string().trim().min(1, 'Isian wajib diisi.');
const descriptions = {
  customers: {
    title: 'Pelanggan',
    inputs: [
      ['name', 'Nama pelanggan', required, undefined, { placeholder: 'Contoh: Ibu Ratih / Kantor Dinas', hint: 'Gunakan nama yang mudah dicari saat mencatat pesanan.' }],
      ['subscription', 'Pelanggan langganan', required, ['Tidak', 'Ya']],
    ],
  },
  ingredients: {
    title: 'Persediaan bahan',
    inputs: [
      ['name', 'Nama bahan', required, undefined, { placeholder: 'Contoh: Beras pandan wangi' }],
      ['unit', 'Satuan bahan', required, ['g', 'ml', 'buah']],
      ['stock', 'Jumlah stok', z.coerce.number().nonnegative(), 'number', { placeholder: '0', defaultValue: 0, hint: 'Masukkan stok awal dalam satuan bahan di atas.' }],
      ['price', 'Biaya per satuan (Rp)', z.coerce.number().nonnegative(), 'number', { placeholder: 'Contoh: 16', hint: 'Harga rata-rata untuk 1 gram, 1 ml, atau 1 buah.' }],
    ],
  },
  orders: {
    title: 'Pesanan',
    inputs: [
      ['name', 'Nama pesanan', required, undefined, { placeholder: 'Contoh: Nasi box rapat kantor', hint: 'Nama singkat agar mudah dikenali di jadwal produksi.' }],
      ['customerId', 'Pelanggan', required, 'customers'],
      ['menuId', 'Menu', required, 'menus'],
      ['kind', 'Tipe pesanan', required, ['Khusus', 'Harian']],
      ['portions', 'Porsi', z.coerce.number().int().positive(), 'number', { placeholder: 'Contoh: 25', defaultValue: 10, hint: 'Minimal 1 satuan produk.' }],
      ['due', 'Tanggal pengiriman', required, 'date'],
      ['handover','Cara penyerahan',required,handovers],
    ],
  },
  tasks: {
    title: 'Tugas produksi',
    inputs: [
      ['name', 'Nama tugas', required, undefined, { placeholder: 'Contoh: Siapkan bumbu dan marinasi ayam' }],
      ['assignee', 'Penanggung jawab', required, 'team'],
      ['due', 'Tanggal tugas', required, 'date'],
    ],
  },
  issues: {
    title: 'Kendala',
    inputs: [
      ['name', 'Kendala yang ditemui', required, undefined, { placeholder: 'Contoh: Stok ayam kurang 2 kg atau kompor bermasalah', hint: 'Jelaskan kendala secara singkat agar segera ditindaklanjuti.' }],
    ],
  },
  team: {
    title: 'Tim',
    inputs: [
      ['name', 'Nama anggota demo', required, undefined, { placeholder: 'Contoh: Budi Santoso' }],
      ['role', 'Peran', required, ['Pekerja', 'Admin']],
    ],
  },
  payments: {
    title: 'Pencatatan keuangan',
    inputs: [
      ['name', 'Keterangan transaksi', required, undefined, { placeholder: 'Contoh: Pembayaran pesanan atau beli kemasan' }],
      ['type', 'Jenis transaksi', required, ['Pemasukan', 'Pengeluaran']],
      ['amount', 'Nominal (Rp)', z.coerce.number().positive(), 'number', { placeholder: 'Contoh: 150000', hint: 'Masukkan nominal rupiah tanpa titik atau koma.' }],
      ['due', 'Tanggal transaksi', required, 'date'],
    ],
  },
  deliveries: {
    title: 'Pengemasan dan pengiriman',
    inputs: [
      ['name', 'Catatan serah terima', required, undefined, { placeholder: 'Contoh: Diterima resepsionis gedung A' }],
      ['orderId', 'Pesanan', required, 'orders'],
      ['due', 'Tanggal kirim', required, 'date'],
      ['status', 'Status', required, ['Dikemas', 'Dikirim', 'Diserahkan']],
    ],
  },
};

const EXPENSE_CATEGORIES = ['Operasional', 'Bahan baku', 'Gas & Listrik', 'Kemasan', 'Transportasi'];

function RecordForm({ description, data, save, pending, initialKind }) {
  const profile=useSession(s=>s.profile);
  const [params]=useSearchParams();
  const orderForm=description===descriptions.orders;
  const personal=description===descriptions.tasks&&data.setup.mode==='solo';
  const fields = description.inputs;
  const schema = z.object(Object.fromEntries(fields.map(([name, , fieldSchema]) => [name, fieldSchema])));
  const defaults = Object.fromEntries(fields.map(([name, , , type, meta]) => {
    if (Array.isArray(type)) return [name, type[0]];
    if (type === 'date') return [name, dateInJakarta()];
    if (typeof type === 'string' && data[type]?.length === 1) {
      const first = data[type][0];
      return [name, name === 'assignee' ? first.name : first.id];
    }
    if (meta?.defaultValue !== undefined) return [name, meta.defaultValue];
    return [name, ''];
  }));
  if (initialKind) defaults.kind = initialKind;
  if(personal) defaults.assignee=profile.name;
  if(orderForm) {
    defaults.handover=data.setup.handover||'Antar';
    if(params.has('menu')) defaults.menuId=params.get('menu');
    if(params.has('jumlah')) defaults.portions=Number(params.get('jumlah'));
    if(params.has('tanggal')) defaults.due=params.get('tanggal');
    const copy=data.orders.find(o=>o.id===params.get('salin'));
    if(copy) for(const key of ['name','kind','menuId','customerId','portions','handover']) defaults[key]=copy[key]??defaults[key];
  }
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });

  const current=watch();
  const unit=unitOf(data.menus.find(m=>m.id===current.menuId),data.setup);
  return (
    <form className="workspace-form" onSubmit={handleSubmit((values) => save(values, () => reset()))}>
      {fields.map(([name, baseLabel, , type, meta]) => {
        if(personal&&name==='assignee')return null;
        let label=baseLabel;
        if(name==='portions')label=unit==='porsi'?'Porsi':'Jumlah ('+unit+')';
        if(orderForm&&name==='due'&&current.handover!=='Antar') label='Tanggal penyerahan';
        const options = Array.isArray(type) ? type.map((item) => ({ id: item, name: item })) : data[type];
        if (Array.isArray(type)) return <ChoiceField key={name} label={label} name={name}
          options={options.map((item) => ({ value:item.id, label:item.name }))}
          registration={register(name)} defaultValue={defaults[name]} error={errors[name]?.message} />;
        return <label className="form-field" key={name}>{label}
          {options ? <select aria-label={label} {...register(name)}>{!Array.isArray(type) && <option value="">Pilih {label.toLowerCase()}</option>}{options.map((item) => <option key={item.id} value={name === 'assignee' ? item.name : item.id}>{item.name}</option>)}</select>
            : <input aria-label={label} type={type || 'text'} step={type === 'number' ? 'any' : undefined} placeholder={meta?.placeholder} {...register(name)} />}
          {meta?.hint && <span className="form-hint">{meta.hint}</span>}
          {errors[name] && <span className="form-error" role="alert">{errors[name].message}</span>}
        </label>;
      })}
      {orderForm&&<QuickCheck data={data} order={{...current,portions:Number(current.portions)}} finance={profile.permissions.includes('finance')}/>}
      {orderForm&&!data.customers.length&&<Link to="/usaha/pelanggan">Catat pelanggan pertama</Link>}
      {orderForm&&!data.menus.length&&profile.permissions.includes('menu')&&<Link to="/usaha/menu/baru">Tambahkan produk pertama</Link>}
      <button type="submit" className="action action--primary" disabled={pending}>Simpan</button>
    </form>
  );
}

const expenseSchema = z.object({
  category: required, expenseFor:z.string().optional(),
  amount: z.coerce.number().int().positive('Nominal harus lebih dari nol.'),
  due: required,
});

function ExpenseForm({ save, pending, data }) {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: { category: 'Operasional', amount: '', due: dateInJakarta() },
  });
  const activeCategory = watch('category');

  return (
    <form className="workspace-form" onSubmit={handleSubmit(({ category, amount, due, expenseFor }) => (
      save({ name: category.trim(), type: 'Pengeluaran', amount, due, expenseFor:expenseFor||undefined }, () => reset())
    ))}>
      <div className="quick-chips" role="group" aria-label="Pilih kategori pengeluaran cepat">
        {EXPENSE_CATEGORIES.map((item) => (
          <button
            type="button"
            key={item}
            className="quick-chip"
            aria-pressed={activeCategory === item}
            onClick={() => setValue('category', item, { shouldValidate: true })}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="form-field">Biaya selain bahan untuk<select {...register('expenseFor')}><option value="">Umum</option>
        {data.orders.filter(o=>o.status==='Dikonfirmasi').map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
      </select></label>
      <label className="form-field">Kategori
        <input aria-label="Kategori" placeholder="Contoh: Gas LPG atau kemasan mika" {...register('category')} />
        <span className="form-hint">Pilih dari kategori cepat atau ketik keterangan biaya.</span>
        {errors.category && <span className="form-error" role="alert">{errors.category.message}</span>}
      </label>
      <label className="form-field">Jumlah
        <input aria-label="Jumlah" type="number" min="1" step="1" placeholder="Contoh: 35000" {...register('amount')} />
        <span className="form-hint">Nominal pengeluaran dalam rupiah.</span>
        {errors.amount && <span className="form-error" role="alert">{errors.amount.message}</span>}
      </label>
      <label className="form-field">Tanggal
        <input aria-label="Tanggal" type="date" {...register('due')} />
        {errors.due && <span className="form-error" role="alert">{errors.due.message}</span>}
      </label>
      <button type="submit" className="action action--primary" disabled={pending}>Simpan pengeluaran</button>
    </form>
  );
}

function StockRow({ data, row }) {
  const allocated = reservedStock(data, row.id);
  const physical = allocated + row.stock;
  return <>
    <div className="stock-amounts">
      <span>{row.name}</span><span>{physical} {row.unit}</span>
      <span>{allocated} {row.unit}</span><b>{row.stock} {row.unit}</b>
    </div>
    <progress value={row.stock} max={physical || 1} aria-label={'Stok tersedia ' + row.name} />
  </>;
}

function memberPermissionsSummary(row, adminPermissions = []) {
  if (row.role !== 'Admin') return ['Tugas & jadwal', 'Lapor kendala'];
  const list = ['Pesanan', 'Dapur'];
  if (adminPermissions.includes('tools')) list.push('Kalkulator');
  if (adminPermissions.includes('finance')) list.push('Keuangan');
  if (adminPermissions.includes('confirm')) list.push('Konfirmasi');
  return list;
}

function RecordList({ collection, data, rows, profile, changeStatus }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const stock = collection === 'ingredients';
  const tasks = collection === 'tasks';
  const payments = collection === 'payments';
  const visible = rows.filter(row => {
    if (tasks && filter !== 'Semua') return row.status === filter;
    if (payments && filter !== 'Semua') return row.type === filter;
    return !search || row.name.toLowerCase().includes(search.trim().toLowerCase());
  });
  return <section id={collection === 'payments' ? 'cash-history' : undefined} className="record-list workspace-card">
    {(stock || collection === 'customers') && <input type="search" className="record-search"
      placeholder={stock ? 'Cari bahan atau kemasan' : 'Cari pelanggan…'}
      aria-label={stock ? 'Cari bahan atau kemasan' : 'Cari pelanggan'}
      value={search} onChange={event => setSearch(event.target.value)} />}
    {stock && <><h2>Persediaan dapur</h2>
      <div className="stock-amounts stock-labels"><span>Bahan</span><span>Fisik</span><span>Untuk pesanan</span><b>Sisa stok</b></div></>}
    {collection === 'team' && <h2>Anggota</h2>}
    {payments && <div className="cash-history-head">
      <h2>Riwayat kas</h2>
      <div className="task-tabs" role="group" aria-label="Filter riwayat kas">
        {['Semua', 'Pemasukan', 'Pengeluaran'].map((value) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>
        ))}
      </div>
    </div>}
    {tasks && <div className="task-tabs">{['Semua', 'Sedang dikerjakan', 'Selesai'].map(value => (
      <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
        {value === 'Sedang dikerjakan' ? 'Berjalan' : value}
      </button>
    ))}</div>}
    {visible.length ? <ul className="workspace-list">{visible.map((row) => <li key={row.id} className="record-row">
      {collection === 'team' && <RoleAvatar role={row.role} size={44} />}
      {stock ? <StockRow row={row} data={data} /> : <strong>{row.name}</strong>}
      {collection === 'team' && <div className="member-meta">
        <span className="record-status">{row.role}</span>
        <div className="member-permissions">
          {memberPermissionsSummary(row, data.adminPermissions).map((item) => (
            <span key={item} className="permission-chip">{item}</span>
          ))}
        </div>
      </div>}
      {collection === 'customers' && <span>{row.subscription === 'Ya' ? 'Pelanggan langganan' : 'Pelanggan'}</span>}
      {row.due && <span>{row.due}</span>}
      {row.portions && <span>{row.portions} {orderUnit(data,row)}{row.kind && ' · ' + row.kind}</span>}
      {row.amount != null && <span className={'cash-entry-amount ' + (row.type === 'Pemasukan' ? 'is-income' : 'is-expense')}>
        {row.type} · {rupiah(row.amount)}{row.method ? ' · ' + row.method : ''}
      </span>}
      {collection === 'payments' && profile.businessId && profile.permissions.includes('finance') &&
        <PaymentProof key={profile.businessId+row.id+profile.role} profile={profile} paymentId={row.id} />}
      {collection === 'ingredients' && <StockHistory workspace={data} item={row} actor={profile.name} />}
      {row.assignee && <span>{row.assignee}</span>}
      {row.status && <span className="record-status">{row.status}</span>}
      {tasks && (row.status === 'Belum dimulai' || (!row.orderId && row.status === 'Sedang dikerjakan')) && <button type="button" className="action action--outline" onClick={() => changeStatus(row, row.status === 'Belum dimulai' ? 'Sedang dikerjakan' : 'Selesai')}>{row.status === 'Belum dimulai' ? 'Mulai tugas' : 'Tandai selesai'}</button>}
      {collection === 'tasks' && row.orderId && ['Sedang dikerjakan', 'Selesai'].includes(row.status) && data.orders.filter((order) => order.id === row.orderId && order.reservation?.materials).map((order) => <ProductionResult key={order.id} data={data} task={row} order={order} actor={profile} />)}
    </li>)}</ul> : <p role="status">{rows.length ? 'Tidak ada hasil yang cocok.' : 'Belum ada data.'}</p>}
  </section>;
}

export function Records({ collection }) {
  const { data, isPending, isError } = useWorkspace();
  const profile = useSession((state) => state.profile);
  const update = useWorkspaceUpdate();
  const [draftId,setDraftId]=useState(null);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [txOpen, setTxOpen] = useState(false);
  const [openAdvance, setOpenAdvance] = useState(window.location.hash==='#advance-list');
  const [exportMessage, setExportMessage] = useState('');
  const description = descriptions[collection];
  if (isPending) return <p role="status">Memuat…</p>;
  if (isError) return <p role="alert">Data belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if(collection==='team'&&data.setup.mode==='solo')return <Navigate to="/usaha/pengaturan" replace/>;
  const worker = profile.role === 'worker';
  const allowed = (!worker || collection === 'issues') && collection !== 'team';
  const rows = worker ? data[collection].filter((row) => row.assignee === profile.name || row.author === profile.name) : data[collection];

  function save(values, reset) {
    const status = collection === 'orders' ? 'Draf' : collection === 'tasks' ? 'Belum dimulai' : values.status;
    const row = { ...values, status, author: profile.name, id: crypto.randomUUID() };
    update.command('create', { table:collection, row }, (workspace) => ({ ...workspace, [collection]: [...workspace[collection], row] }), { onSuccess:()=>{ reset(); if(collection==='orders')setDraftId(row.id); } });
  }

  function changeStatus(row, status) {
    update.command(collection === 'tasks' ? 'task' : 'orderStatus', { id:row.id, status }, (workspace) => {
      const current = workspace[collection].find((item) => item.id === row.id);
      if (current?.status !== row.status) throw new Error('Status berubah. Periksa data terbaru.');
      if (collection === 'orders' && status === 'Dibatalkan' && netPaid(workspace,current) > 0) throw new Error('Selesaikan refund DP dahulu.');
      return { ...workspace, [collection]: workspace[collection].map((item) => item.id === row.id ? { ...item, status } : item) };
    });
  }

  if (collection === 'orders') return <OrdersPage draftId={draftId} data={data} profile={profile} error={update.isError}
    createForm={initialKind => <RecordForm key={window.location.search} initialKind={initialKind} description={description} data={data} save={save} pending={update.isPending} />}
    cancel={(order) => { if (window.confirm('Batalkan pesanan?')) changeStatus(order, 'Dibatalkan'); }} />;
  const projection = collection === 'payments' ? cashProjection(data, dateInJakarta()) : null;
  const personalTasks = collection === 'tasks' && worker;
  return <>
    <h1>{personalTasks ? 'Tugas saya' : description.title}</h1>
    <div className={'record-columns records-' + collection}>
      <div className="record-column">
        {collection === 'payments' && <>
          {projection && <section className="cash-total">
            <span>Kas operasional</span><strong>{rupiah(projection.availableCash)}</strong>
            <details className="cash-projection">
              <summary className="action">Lihat proyeksi kas</summary>
              <div className="cash-projection-panel">
                <h2>Kas dan rencana pembayaran</h2>
                <p>Saldo awal usaha · {rupiah(projection.openingCash)} sebelum transaksi baru</p>
                <strong>{rupiah(projection.availableCash)} tersedia</strong>
                <p>Uang yang belum diterima tidak menambah saldo ini.</p>
                <div className="cash-projection-receipts">
                  <span>Perkiraan penerimaan</span>
                  <strong>{rupiah(projection.expectedReceipts)}</strong>
                </div>
                <p>DP masuk ke kas sekali, saat diterima.</p>
                {profile.permissions.includes('finance') && <Link className="action action--soft" to="/usaha/analisis">Lihat analisis arus kas</Link>}
              </div>
            </details>
            <div className="cash-total-actions">
              {profile.permissions.includes('finance') && <Link className="action" to="/usaha/analisis">Lihat analisis usaha</Link>}
              <button
                type="button"
                className="action cash-export-btn"
                onClick={() => {
                  const file = downloadFinancialSpreadsheet(data, 'xlsx');
                  setExportMessage(`Laporan ${file} berhasil diunduh.`);
                }}
              >
                <Download size={16} aria-hidden="true" />
                Unduh spreadsheet (.xlsx)
              </button>
              <button
                type="button"
                className="action cash-export-btn"
                onClick={() => {
                  const file = downloadFinancialSpreadsheet(data, 'csv');
                  setExportMessage(`Laporan ${file} berhasil diunduh.`);
                }}
              >
                Unduh CSV
              </button>
            </div>
            {exportMessage && <p className="cash-export-status" role="status">{exportMessage}</p>}
          </section>}
          <CapitalSummary data={data}/>
          {projection && <section className="workspace-card finance-notes">
            <h2>Catatan keuangan</h2>
            <a href="#invoice-list" className="finance-note finance-note--receivable">
              <span><strong>Piutang · {rupiah(projection.receivables)}</strong><small>Periksa tagihan yang belum lunas.</small></span>
              <span className="finance-note-arrow" aria-hidden="true">›</span>
            </a>
            <a href="#cash-history" className="finance-note finance-note--expense">
              <span><strong>Pengeluaran · {rupiah(projection.expenses)}</strong><small>Lihat biaya usaha.</small></span>
              <span className="finance-note-arrow" aria-hidden="true">›</span>
            </a>
            <a href="#cash-history" className="finance-note finance-note--history">
              <span><strong>Riwayat kas</strong><small>Telusuri transaksi.</small></span>
              <span className="finance-note-arrow" aria-hidden="true">›</span>
            </a>
          </section>}
          <section className="workspace-card finance-actions">
            <h2>Transaksi</h2>
            <a href="#invoice-list" className="action action--primary" onClick={() => setOpenAdvance(true)}>Catat pembayaran</a>
            <div className="finance-action-links">
              <a className="action action--soft" href="#advance-list" onClick={() => setOpenAdvance(true)}>Uang muka <span aria-hidden="true">›</span></a>
              <a className="action action--soft" href="#expense-entry" onClick={() => setExpenseOpen(true)}>Pengeluaran <span aria-hidden="true">›</span></a>
            </div>
            <p>Catat uang muka (DP) yang sudah diterima sebelum atau sesudah konfirmasi pesanan.</p>
          </section>
          <Invoices workspace={data} openAdvance={openAdvance} onAdvanceHandled={() => setOpenAdvance(false)} /><CollectivePayments workspace={data} />
        </>}
        <RecordList key={collection} collection={collection} data={data} profile={profile} rows={rows} changeStatus={changeStatus} />
        {collection === 'tasks' && <div className="task-links">
          <Link className="action action--outline" to="/usaha/jadwal">Buka jadwal produksi</Link>
          <Link className="action action--outline" to="/usaha/kendala">Lapor kendala</Link>
        </div>}
      </div>
      <div className="record-column">
        {collection === 'team' && profile.role === 'owner' && <><AccessSettings workspace={data} />
          {profile.businessId ? <MemberInvites businessId={profile.businessId} team={data.team} /> : <DemoInvitations workspace={data} />}</>}
        {allowed && <details key={collection} className="workspace-card"
          open={txOpen} onToggle={(event) => setTxOpen(event.currentTarget.open)}>
          <summary className="record-entry">{collection === 'payments' ? 'Catat transaksi' : 'Tambah data'}</summary>
          <RecordForm key={collection} description={description} data={data} save={save} pending={update.isPending} />
        </details>}
        {collection === 'payments' && allowed && <details id="expense-entry" className="workspace-card expense-entry"
          open={expenseOpen} onToggle={(event) => setExpenseOpen(event.currentTarget.open)}>
          <summary className="record-entry">Catat pengeluaran</summary>
          <p className="expense-caption">Biaya usaha</p>
          <p className="expense-guidance">Pastikan kategori dan nominal biaya sudah benar.</p>
          <ExpenseForm data={data} save={save} pending={update.isPending} />
        </details>}
        {collection === 'ingredients' && <FeatureStory topic="ingredients" />}
        {collection === 'tasks' && !personalTasks && <FeatureStory topic="tasks" />}
        {collection === 'payments' && <FeatureStory topic="payments" />}
        {update.isError && <p className="form-error" role="alert">Perubahan belum tersimpan. Periksa koneksi, lalu coba lagi.</p>}
      </div>
    </div>
  </>;
}

export function Schedule() {
  const profile = useSession((state) => state.profile);
  const { data, isError } = useWorkspace();
  const [date, setDate] = useState(dateInJakarta);
  const [filter, setFilter] = useState('Semua');
  if (isError) return <p role="alert">Jadwal belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat jadwal…</p>;
  const tasks = data.tasks.filter((task) => profile.role !== 'worker' || task.assignee === profile.name);
  const calendarTasks = tasks.filter((task) => {
    const reservation = data.orders.find((order) => order.id === task.orderId)?.reservation;
    return reservation?.start && reservation?.end;
  });
  const selected = new Date(date + 'T12:00:00+07:00');
  const monday = new Date(selected);
  monday.setUTCDate(selected.getUTCDate() - (selected.getUTCDay() + 6) % 7);
  const isWorker = profile.role === 'worker';
  const standardAdmin = profile.role === 'admin' && !profile.permissions.includes('tools');
  const compact = isWorker || standardAdmin;
  let heading = 'Jadwal produksi';
  if (isWorker) heading = 'Jadwal saya';
  if (standardAdmin) heading = 'Jadwal tim';
  const agenda = tasks.filter(task => task.due === date && (filter === 'Semua' || task.status === filter));
  function selectDay(day) {
    setDate(day);
    setFilter('Semua');
  }
  const filters = <>
      <div className="schedule-week">
        {['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((day, index) => {
          const value = dateInJakarta(new Date(monday.getTime() + index * 86400000));
          return <button type="button" key={value} aria-pressed={value === date} onClick={() => selectDay(value)}>
            {day}<span>{Number(value.slice(-2))}</span>
          </button>;
        })}
      </div>
      <div className="schedule-tabs">
        {['Semua', 'Sedang dikerjakan', 'Selesai'].map(status =>
          <button type="button" key={status} aria-pressed={filter === status} onClick={() => setFilter(status)}>
            {status === 'Sedang dikerjakan' ? 'Berjalan' : status}
          </button>)}
      </div>
  </>;
  return <>
    <h1>{heading}</h1>
    <section className={'workspace-card schedule-day' + (compact ? ' schedule-compact' : '')} aria-label="Agenda produksi">
      {!compact && filters}
      <ul className="workspace-list">
        {agenda.map(task => {
          const plan = task.orderId && data.orders?.find(order => order.id === task.orderId)?.reservation;
          const time = plan?.start && plan.end ? plan.start.slice(11,16) + ' – ' + plan.end.slice(11,16) : '';
          return <li className="schedule-item" data-status={task.status} key={task.id}>
            <strong>{time || task.name}{compact && time && <span>{task.name}</span>}</strong>
            {!isWorker && <span>{!compact && time && task.name + ' · '}{task.assignee}</span>}
            <b>{task.status}</b>
          </li>;
        })}
      </ul>
      {!agenda.length && <p role="status">Belum ada jadwal produksi untuk pilihan ini.</p>}
      <Link className="action action--outline" to="/usaha/tugas">{isWorker ? 'Lihat tugas saya' : 'Atur ulang tugas'}</Link>
      {compact && <details className="schedule-filter">
        <summary>Pilih hari dan status</summary>
        {filters}
      </details>}
    </section>
    <aside className="schedule-other">
      <details className="workspace-card">
        <summary>Semua jadwal</summary>
        <ul className="workspace-list">{[...tasks].sort((a,b) => a.due.localeCompare(b.due)).map(task =>
          <li key={task.id}><button type="button" onClick={() => selectDay(task.due)}>{task.due} · {task.name} · {task.assignee} · {task.status}</button></li>)}</ul>
        {!tasks.length && <p>Belum ada jadwal produksi.</p>}
      </details>
      {!compact && <FeatureStory topic="tasks" />}
    </aside>
    <Suspense fallback={<p role="status">Memuat kalender…</p>}>
      <ProductionCalendar tasks={calendarTasks} onSelectDay={selectDay} />
    </Suspense>
  </>;
}
