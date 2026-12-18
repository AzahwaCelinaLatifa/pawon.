import {QuickCheck} from './CheckPanel.jsx';
import {CapitalSummary} from './Insights.jsx';
import {handovers,orderUnit,unitOf} from './product.js';
import {useSearchParams,Navigate} from 'react-router';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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
      ['name', 'Keterangan transaksi', required, undefined, { placeholder: 'Contoh: Penjualan langsung atau beli kemasan' }],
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

const incomeDescription = {
  ...descriptions.payments,
  inputs: descriptions.payments.inputs.filter(([name]) => name !== 'type'),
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
      <label className="form-field">Kategori
        <input aria-label="Kategori" placeholder="Contoh: Gas LPG atau kemasan mika" {...register('category')} />
        <span className="form-hint">Pilih dari kategori cepat atau ketik keterangan biaya.</span>
        {errors.category && <span className="form-error" role="alert">{errors.category.message}</span>}
      </label>
      <label className="form-field">Biaya selain bahan untuk<select {...register('expenseFor')}><option value="">Umum</option>
        {data.orders.filter(o=>o.status==='Dikonfirmasi').map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
      </select></label>
      <label className="form-field">Nominal (Rp)
        <input aria-label="Nominal (Rp)" type="number" min="1" step="1" placeholder="Contoh: 35000" {...register('amount')} />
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

function TransactionEntry({ data, save, pending }) {
  const startsAtExpense = window.location.hash === '#expense-entry';
  const [open, setOpen] = useState(startsAtExpense);
  const [type, setType] = useState(startsAtExpense ? 'Pengeluaran' : 'Pemasukan');

  return (
    <details id="expense-entry" className="workspace-card"
      open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="record-entry">Catat transaksi</summary>
      <div className="record-column" style={{ marginTop: 14 }}>
        <div className="task-tabs" role="group" aria-label="Jenis transaksi"
          style={{ width: '100%', flexWrap: 'nowrap' }}>
          {['Pemasukan', 'Pengeluaran'].map((value) => (
            <button key={value} type="button" style={{ flex: 1 }}
              aria-pressed={type === value} onClick={() => setType(value)}>
              {value}
            </button>
          ))}
        </div>
        <div hidden={type !== 'Pemasukan'}>
          <p className="form-hint">DP dan pelunasan pesanan dicatat lewat bagian tagihan.</p>
          <RecordForm description={incomeDescription} data={data} pending={pending}
            save={(values, reset) => save({ ...values, type: 'Pemasukan' }, reset)} />
        </div>
        <div hidden={type !== 'Pengeluaran'}>
          <ExpenseForm data={data} save={save} pending={pending} />
        </div>
      </div>
    </details>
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
    {tasks && <div className="task-tabs">{['Semua', 'Belum dimulai', 'Sedang dikerjakan', 'Selesai'].map(value => (
      <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
        {value === 'Sedang dikerjakan' ? 'Berjalan' : value}
      </button>
    ))}</div>}
    {visible.length ? <ul className="workspace-list">{visible.map((row) => <li key={row.id} className="record-row">
      {collection === 'team' && <RoleAvatar role={row.role} size={44} />}
      {stock ? <StockRow row={row} data={data} /> : <strong>{row.name}</strong>}
      {collection === 'issues' && row.author && <span>Dicatat oleh {row.author}</span>}
      {collection === 'team' && <div className="member-meta">
        <span className="record-status">{row.role}</span>
        <div className="member-permissions">
          {memberPermissionsSummary(row, data.adminPermissions).map((item) => (
            <span key={item} className="permission-chip">{item}</span>
          ))}
        </div>
      </div>}
      {collection === 'customers' && <span>{row.subscription === 'Ya' ? 'Pelanggan langganan' : 'Pelanggan'}</span>}
      {row.due && <span>{tasks ? new Date(row.due + 'T12:00:00+07:00').toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long' }) : row.due}</span>}
      {row.portions && <span>{row.portions} {orderUnit(data,row)}{row.kind && ' · ' + row.kind}</span>}
      {row.amount != null && <span className={'cash-entry-amount ' + (row.type === 'Pemasukan' ? 'is-income' : 'is-expense')}>
        {row.type} · {rupiah(row.amount)}{row.method ? ' · ' + row.method : ''}
      </span>}
      {collection === 'payments' && profile.businessId && profile.permissions.includes('finance') &&
        <PaymentProof key={profile.businessId+row.id+profile.role} profile={profile} paymentId={row.id} />}
      {collection === 'ingredients' && <StockHistory workspace={data} item={row} actor={profile.name} />}
      {row.assignee && <span>{tasks && 'Dikerjakan oleh '}{row.assignee}</span>}
      {row.status && <span className="record-status">{row.status}</span>}
      {tasks && (row.status === 'Belum dimulai' || (!row.orderId && row.status === 'Sedang dikerjakan')) && <button type="button" className="action action--primary" onClick={() => {
        if (row.status === 'Belum dimulai') changeStatus(row, 'Sedang dikerjakan');
        else if (window.confirm('Tandai "' + row.name + '" sebagai selesai?')) changeStatus(row, 'Selesai');
      }}>{row.status === 'Belum dimulai' ? 'Mulai tugas' : 'Tandai selesai'}</button>}
      {collection === 'tasks' && row.orderId && ['Sedang dikerjakan', 'Selesai'].includes(row.status) && data.orders.filter((order) => order.id === row.orderId && order.reservation?.materials).map((order) => <ProductionResult key={order.id} data={data} task={row} order={order} actor={profile} />)}
    </li>)}</ul> : <p role="status">{rows.length ? 'Tidak ada hasil yang cocok.' : 'Belum ada data.'}</p>}
  </section>;
}

export function Records({ collection }) {
  const { data, isPending, isError } = useWorkspace();
  const profile = useSession((state) => state.profile);
  const update = useWorkspaceUpdate();
  const [draftId,setDraftId]=useState(null);
  const [txOpen, setTxOpen] = useState(false);
  const [openAdvance, setOpenAdvance] = useState(window.location.hash==='#advance-list');
  const [exportMessage, setExportMessage] = useState('');
  const cashDialog = useRef(null);
  useEffect(() => {
    if (!exportMessage) return;
    const timer = setTimeout(() => setExportMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [exportMessage]);
  const description = descriptions[collection];
  if (isPending) return <p role="status">Memuat…</p>;
  if (isError) return <p role="alert">Data belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if(collection==='team'&&data.setup.mode==='solo')return <Navigate to="/usaha/pengaturan" replace/>;
  const worker = profile.role === 'worker';
  const allowed = (!worker || collection === 'issues') && collection !== 'team';
  const rows = worker && collection !== 'issues'
  ? data[collection].filter((row) => row.assignee === profile.name || row.author === profile.name)
  : data[collection];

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
    {collection === 'tasks' && <div className="task-links task-links-top">
      <Link className="action action--outline" to="/usaha/jadwal">Jadwal produksi</Link>
      <Link className="action action--outline" to="/usaha/kendala">Lapor kendala</Link>
    </div>}
    <div className={'record-columns records-' + collection}>
      <div className="record-column">
        {collection === 'payments' && <>
          {projection && <section className="cash-total">
            <span>Kas operasional</span><strong>{rupiah(projection.availableCash)}</strong>
            <div className="cash-main-actions">
              <button type="button" className="action" aria-haspopup="dialog" onClick={() => cashDialog.current.showModal()}>Lihat proyeksi kas</button>
              {profile.permissions.includes('finance') && <Link className="action" to="/usaha/analisis">Lihat analisis usaha</Link>}
            </div>
            <div className="cash-total-actions">
              {['xlsx', 'csv'].map((format) => <button key={format} type="button" className="action cash-export-btn"
                onClick={() => setExportMessage(`Laporan ${downloadFinancialSpreadsheet(data, format)} berhasil diunduh.`)}>
                <Download size={16} aria-hidden="true" /> Unduh {format === 'xlsx' ? 'Excel' : 'CSV'}
              </button>)}
            </div>
            <div role="status">
              {exportMessage && <p className="cash-export-status">{exportMessage}</p>}
            </div>
            <dialog ref={cashDialog} className="cash-dialog" aria-labelledby="cash-dialog-title"
              onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
              <div>
                <h2 id="cash-dialog-title">Proyeksi kas</h2>
                <p>Saldo awal usaha · {rupiah(projection.openingCash)}</p>
                <p>Tersedia sekarang · <b>{rupiah(projection.availableCash)}</b></p>
                <p>Perkiraan penerimaan · <b>{rupiah(projection.expectedReceipts)}</b></p>
                <p>Uang yang belum diterima tidak menambah saldo. DP masuk ke kas sekali, saat diterima.</p>
                <button type="button" className="action action--primary" onClick={() => cashDialog.current.close()}>Tutup</button>
              </div>
            </dialog>
          </section>}
          <CapitalSummary data={data}/>
          {projection && <div className="finance-summary">
            <div className="finance-tile">
              <span>Piutang</span><strong>{rupiah(projection.receivables)}</strong>
            </div>
            <div className="finance-tile">
              <span>Pengeluaran</span><strong>{rupiah(projection.expenses)}</strong>
            </div>
          </div>}
          <Invoices workspace={data} openAdvance={openAdvance} onAdvanceHandled={() => setOpenAdvance(false)} /><CollectivePayments workspace={data} />
        </>}
        <RecordList key={collection} collection={collection} data={data} profile={profile} rows={rows} changeStatus={changeStatus} />
      </div>
      <div className="record-column">
        {collection === 'team' && profile.role === 'owner' && <><AccessSettings workspace={data} />
          {profile.businessId ? <MemberInvites businessId={profile.businessId} team={data.team} /> : <DemoInvitations workspace={data} />}</>}
        {allowed && collection !== 'payments' && <details key={collection} className="workspace-card"
          open={txOpen} onToggle={(event) => setTxOpen(event.currentTarget.open)}>
          <summary className="record-entry">{collection === 'tasks' ? '+ Tambah tugas' : 'Tambah data'}</summary>
          <RecordForm key={collection} description={description} data={data} save={save} pending={update.isPending} />
        </details>}
        {allowed && collection === 'payments' && <TransactionEntry data={data} save={save} pending={update.isPending} />}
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
  const update = useWorkspaceUpdate();
  const [date, setDate] = useState(dateInJakarta);
  const [filter, setFilter] = useState('Semua');
  const [showAll, setShowAll] = useState(true);

  if (isError) return <p role="alert">Jadwal belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat jadwal…</p>;

  const tasks = data.tasks.filter((task) => profile.role !== 'worker' || task.assignee === profile.name);
  const calendarTasks = tasks.filter((task) => Boolean(task.due));

  const selected = new Date(date + 'T12:00:00+07:00');
  const monday = new Date(selected);
  monday.setUTCDate(selected.getUTCDate() - ((selected.getUTCDay() + 6) % 7));

  const isWorker = profile.role === 'worker';
  const standardAdmin = profile.role === 'admin' && !profile.permissions.includes('tools');

  let heading = 'Jadwal produksi';
  if (isWorker) heading = 'Jadwal saya';
  if (standardAdmin) heading = 'Jadwal tim';

  const dayTasks = tasks.filter((task) => task.due === date);
  const agenda = dayTasks.filter((task) => filter === 'Semua' || task.status === filter);

  function selectDay(day) {
    if (!day) return;
    setDate(day);
    setFilter('Semua');
  }

  function shiftDay(offsetDays) {
    const next = new Date(selected.getTime() + offsetDays * 86400000);
    selectDay(dateInJakarta(next));
  }

  function changeTaskStatus(task, nextStatus) {
    if (nextStatus === 'Selesai' && !window.confirm(`Tandai tugas "${task.name}" sebagai selesai?`)) {
      return;
    }
    update.command(
      'task',
      { id: task.id, status: nextStatus },
      (workspace) => {
        const current = workspace.tasks.find((item) => item.id === task.id);
        if (current?.status !== task.status) throw new Error('Status berubah. Periksa data terbaru.');
        return {
          ...workspace,
          tasks: workspace.tasks.map((item) => (item.id === task.id ? { ...item, status: nextStatus } : item)),
        };
      }
    );
  }

  const formattedDate = selected.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const weekStrip = (
    <div style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 14, background: '#f6f8f4', border: '1px solid var(--edge)', width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <button type="button" className="action action--outline" style={{ width: 'auto', minHeight: 36, paddingInline: 12, fontSize: 13 }} onClick={() => shiftDay(-7)}>
          ‹ Minggu lalu
        </button>
        <strong style={{ fontSize: 15 }}>{formattedDate}</strong>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="action action--outline" style={{ width: 'auto', minHeight: 36, paddingInline: 12, fontSize: 13, background: 'var(--soft-green)', color: '#29472f' }} onClick={() => selectDay(dateInJakarta())}>
            Hari ini
          </button>
          <button type="button" className="action action--outline" style={{ width: 'auto', minHeight: 36, paddingInline: 12, fontSize: 13 }} onClick={() => shiftDay(7)}>
            Minggu depan ›
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, width: '100%' }} role="group" aria-label="Pilih hari dalam minggu ini">
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day, index) => {
          const value = dateInJakarta(new Date(monday.getTime() + index * 86400000));
          const countForDay = tasks.filter((t) => t.due === value).length;
          const active = value === date;
          return (
            <button
              type="button"
              key={value}
              aria-pressed={active}
              onClick={() => selectDay(value)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                padding: '10px 6px',
                minWidth: 0,
                borderRadius: 12,
                border: '1px solid ' + (active ? '#29472f' : 'var(--edge)'),
                background: active ? '#29472f' : '#fff',
                color: active ? '#fff' : 'inherit',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: 12, opacity: 0.85, whiteSpace: 'nowrap' }}>{day}</span>
              <strong style={{ fontSize: 16, lineHeight: 1.1 }}>{Number(value.slice(-2))}</strong>
              {countForDay > 0 && (
                <span style={{
                  fontSize: 11,
                  lineHeight: 1.2,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: active ? 'rgba(255,255,255,0.2)' : 'var(--soft-green)',
                  color: active ? '#fff' : '#29472f',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}>
                  {countForDay} tugas
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  const statusTabs = (
    <div className="task-tabs" role="group" aria-label="Filter status jadwal">
      {[
        { key: 'Semua', label: `Semua (${dayTasks.length})` },
        { key: 'Belum dimulai', label: 'Belum mulai' },
        { key: 'Sedang dikerjakan', label: 'Berjalan' },
        { key: 'Selesai', label: 'Selesai' },
      ].map((tab) => (
        <button key={tab.key} type="button" aria-pressed={filter === tab.key} onClick={() => setFilter(tab.key)}>
          {tab.label}
        </button>
      ))}
    </div>
  );

  const sortedTasks = [...tasks].sort((a, b) => a.due.localeCompare(b.due));

  return (
    <div className="schedule-full-root">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>{heading}</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>
            Kelola agenda harian, pantau progres produksi, dan pilih tanggal langsung dari kalender.
          </p>
        </div>
        <Link className="action action--outline" style={{ width: 'auto' }} to="/usaha/tugas">
          {isWorker ? 'Lihat tugas saya' : 'Kelola semua tugas'}
        </Link>
      </div>

      {update.isError && (
        <p className="form-error" role="alert">Status belum tersimpan. Periksa koneksi lalu coba lagi.</p>
      )}

      <div className="schedule-two-col">
        {/* Kolom kiri: agenda + semua jadwal */}
        <div style={{ display: 'grid', gap: 18, minWidth: 0 }}>
          <section className="workspace-card" aria-label="Agenda produksi harian" style={{ display: 'grid', gap: 18, padding: 22 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 19 }}>Agenda {formattedDate}</h2>
                <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                  {dayTasks.filter((t) => t.status === 'Selesai').length} dari {dayTasks.length} tugas selesai
                </p>
              </div>
              {statusTabs}
            </div>

            {weekStrip}

            {agenda.length ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
                {agenda.map((task) => {
                  const order = task.orderId ? data.orders?.find((item) => item.id === task.orderId) : null;
                  const plan = order?.reservation;
                  const time = plan?.start && plan?.end
                    ? `${plan.start.slice(11, 16)} – ${plan.end.slice(11, 16)} WIB`
                    : 'Sepanjang hari';

                  const borderLeftColor =
                    task.status === 'Selesai' ? '#16a34a' : task.status === 'Sedang dikerjakan' ? '#2563eb' : '#9aa59c';

                  return (
                    <li
                      data-status={task.status}
                      key={task.id}
                      className="schedule-task-card"
                      style={{
                        borderLeft: `5px solid ${borderLeftColor}`,
                        background: task.status === 'Selesai' ? '#fafdfb' : '#fff',
                      }}
                    >
                      <div style={{ display: 'grid', gap: 8, flex: '1 1 220px', minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 6, background: '#eef2ec' }}>
                            {time}
                          </span>
                          <span className="record-status" style={{ fontSize: 12, padding: '4px 12px' }}>
                            {task.status}
                          </span>
                        </div>
                        <h3 style={{ margin: 0, fontSize: 17, lineHeight: 1.35 }}>{task.name}</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13.5, color: 'var(--muted)' }}>
                          {!isWorker && (
                            <span>Penanggung jawab: <strong>{task.assignee || 'Belum diatur'}</strong></span>
                          )}
                          {order && (
                            <span>
                              Pesanan: <strong>{order.name}</strong>
                              {order.portions ? ` (${order.portions} ${orderUnit(data, order)})` : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        {task.status === 'Belum dimulai' && (
                          <button
                            type="button"
                            className="action action--primary"
                            style={{ width: 'auto', minHeight: 42, paddingInline: 16 }}
                            disabled={update.isPending}
                            onClick={() => changeTaskStatus(task, 'Sedang dikerjakan')}
                          >
                            Mulai kerjakan
                          </button>
                        )}
                        {task.status === 'Sedang dikerjakan' && (
                          <button
                            type="button"
                            className="action action--primary"
                            style={{ width: 'auto', minHeight: 42, paddingInline: 16 }}
                            disabled={update.isPending}
                            onClick={() => changeTaskStatus(task, 'Selesai')}
                          >
                            Tandai selesai
                          </button>
                        )}
                        {task.status === 'Selesai' && (
                          <button
                            type="button"
                            className="action action--outline"
                            style={{ width: 'auto', minHeight: 42, paddingInline: 16 }}
                            disabled={update.isPending}
                            onClick={() => changeTaskStatus(task, 'Sedang dikerjakan')}
                          >
                            Buka kembali
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div style={{ padding: '28px 18px', textAlign: 'center', border: '1px dashed var(--edge)', borderRadius: 14, display: 'grid', gap: 12, justifyItems: 'center' }} role="status">
                <p style={{ margin: 0 }}>Belum ada jadwal produksi untuk tanggal atau filter ini.</p>
                <button
                  type="button"
                  className="action action--outline"
                  style={{ width: 'auto' }}
                  onClick={() => {
                    setFilter('Semua');
                    if (dayTasks.length === 0 && tasks.length > 0) {
                      selectDay(tasks[0].due);
                    }
                  }}
                >
                  {dayTasks.length === 0 && tasks.length > 0
                    ? `Lompat ke jadwal terdekat (${tasks[0].due})`
                    : 'Tampilkan semua status hari ini'}
                </button>
              </div>
            )}
          </section>

          <div className="workspace-card" style={{ padding: 20, width: '100%', maxWidth: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>Semua jadwal ({sortedTasks.length})</h2>
              <button
                type="button"
                className="action action--outline"
                style={{ width: 'auto', minHeight: 34, paddingInline: 12, fontSize: 12.5 }}
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>

            {showAll && (
              sortedTasks.length ? (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10, maxHeight: 380, overflowY: 'auto' }}>
                  {sortedTasks.map((task) => {
                    const selectedRow = task.due === date;
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => selectDay(task.due)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            display: 'grid',
                            gap: 4,
                            padding: '12px 14px',
                            borderRadius: 12,
                            border: '1px solid ' + (selectedRow ? '#29472f' : 'var(--edge)'),
                            background: selectedRow ? '#f3f8f1' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}>
                            <span>{task.due}</span>
                            <span>{task.status}</span>
                          </div>
                          <strong style={{ fontSize: 14.5 }}>{task.name}</strong>
                          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{task.assignee}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Belum ada jadwal produksi.</p>
              )
            )}
          </div>
        </div>

        {/* Kolom kanan: kalender */}
        <aside style={{ display: 'grid', gap: 18, position: 'sticky', top: 16, width: '100%', maxWidth: 'none', minWidth: 0 }}>
          <div className="workspace-card" style={{ padding: 20, width: '100%', maxWidth: 'none', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>Kalender produksi</h2>
              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>Klik tanggal untuk memilih</span>
            </div>
            <Suspense fallback={<p role="status">Memuat kalender…</p>}>
              <ProductionCalendar
                tasks={calendarTasks}
                selectedDate={date}
                onSelectDay={selectDay}
              />
            </Suspense>
          </div>
        </aside>
      </div>
    </div>
  );
}