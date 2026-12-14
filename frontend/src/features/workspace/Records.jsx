import { lazy, Suspense, useState } from 'react';
import { FeatureStory } from './FeatureStory.jsx';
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
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

const ProductionCalendar = lazy(() => import('./ProductionCalendar.jsx'));

const required = z.string().trim().min(1, 'Isian wajib diisi.');
const descriptions = {
  customers: { title: 'Pelanggan', inputs: [['name', 'Nama pelanggan', required], ['subscription', 'Pelanggan langganan', required, ['Tidak', 'Ya']]] },
  ingredients: { title: 'Persediaan bahan', inputs: [['name', 'Nama bahan', required], ['unit', 'Satuan dasar', required, ['g', 'ml', 'buah']], ['stock', 'Jumlah stok', z.coerce.number().nonnegative(), 'number'], ['price', 'Biaya per satuan (Rp)', z.coerce.number().nonnegative(), 'number']] },
  orders: { title: 'Pesanan', inputs: [['name', 'Nama pesanan', required], ['customerId', 'Pelanggan', required, 'customers'], ['menuId', 'Menu', required, 'menus'], ['kind', 'Tipe pesanan', required, ['Khusus', 'Harian']], ['portions', 'Porsi', z.coerce.number().int().positive(), 'number'], ['due', 'Tanggal pengiriman', required, 'date']] },
  tasks: { title: 'Tugas produksi', inputs: [['name', 'Nama tugas', required], ['assignee', 'Penanggung jawab', required, 'team'], ['due', 'Tanggal tugas', required, 'date']] },
  issues: { title: 'Kendala', inputs: [['name', 'Kendala yang ditemui', required]] },
  team: { title: 'Tim', inputs: [['name', 'Nama anggota demo', required], ['role', 'Peran', required, ['Pekerja', 'Admin']]] },
  payments: { title: 'Pencatatan keuangan', inputs: [['name', 'Keterangan transaksi', required], ['type', 'Jenis transaksi', required, ['Pemasukan', 'Pengeluaran']], ['amount', 'Nominal (Rp)', z.coerce.number().positive(), 'number'], ['due', 'Tanggal transaksi', required, 'date']] },
  deliveries: { title: 'Pengemasan dan pengiriman', inputs: [['name', 'Catatan serah terima', required], ['orderId', 'Pesanan', required, 'orders'], ['due', 'Tanggal kirim', required, 'date'], ['status', 'Status', required, ['Dikemas', 'Dikirim', 'Diserahkan']]] },
};

function RecordForm({ description, data, save, pending, initialKind }) {
  const fields = description.inputs;
  const schema = z.object(Object.fromEntries(fields.map(([name, , fieldSchema]) => [name, fieldSchema])));
  const defaults = Object.fromEntries(fields.map(([name, , , type]) => [name, Array.isArray(type) ? type[0] : type === 'date' ? dateInJakarta() : '']));
  if (initialKind) defaults.kind = initialKind;
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });

  return (
    <form className="workspace-form" onSubmit={handleSubmit((values) => save(values, () => reset()))}>
      {fields.map(([name, label, , type]) => {
        const options = Array.isArray(type) ? type.map((item) => ({ id: item, name: item })) : data[type];
        if (Array.isArray(type)) return <ChoiceField key={name} label={label} name={name}
          options={options.map((item) => ({ value:item.id, label:item.name }))}
          registration={register(name)} defaultValue={defaults[name]} error={errors[name]?.message} />;
        return <label className="form-field" key={name}>{label}
          {options ? <select aria-label={label} {...register(name)}>{!Array.isArray(type) && <option value="">Pilih {label.toLowerCase()}</option>}{options.map((item) => <option key={item.id} value={name === 'assignee' ? item.name : item.id}>{item.name}</option>)}</select> : <input aria-label={label} type={type || 'text'} step={type === 'number' ? 'any' : undefined} {...register(name)} />}
          {errors[name] && <span className="form-error" role="alert">{errors[name].message}</span>}
        </label>;
      })}
      <button type="submit" className="action action--primary" disabled={pending}>Simpan</button>
    </form>
  );
}

const expenseSchema = z.object({
  category: required,
  amount: z.coerce.number().int().positive('Nominal harus lebih dari nol.'),
  due: required,
});

function ExpenseForm({ save, pending }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: { category: 'Operasional', amount: '', due: dateInJakarta() },
  });

  return (
    <form className="workspace-form" onSubmit={handleSubmit(({ category, amount, due }) => (
      save({ name: category.trim(), type: 'Pengeluaran', amount, due }, () => reset())
    ))}>
      <label className="form-field">Kategori
        <input aria-label="Kategori" {...register('category')} />
        {errors.category && <span className="form-error" role="alert">{errors.category.message}</span>}
      </label>
      <label className="form-field">Jumlah
        <input aria-label="Jumlah" type="number" min="1" step="1" {...register('amount')} />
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
    <progress value={row.stock} max={physical || 1} aria-label={'Stok bebas ' + row.name} />
  </>;
}

function RecordList({ collection, data, rows, profile, changeStatus }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const stock = collection === 'ingredients';
  const tasks = collection === 'tasks';
  const visible = rows.filter(row => {
    if (tasks && filter !== 'Semua') return row.status === filter;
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
    {collection === 'payments' && <h2>Riwayat kas</h2>}
    {tasks && <div className="task-tabs">{['Semua', 'Sedang dikerjakan', 'Selesai'].map(value => (
      <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
        {value === 'Sedang dikerjakan' ? 'Berjalan' : value}
      </button>
    ))}</div>}
    {visible.length ? <ul className="workspace-list">{visible.map((row) => <li key={row.id} className="record-row">
      {collection === 'team' && <span className="member-initial" aria-hidden="true">{row.name.slice(0,1)}</span>}
      {stock ? <StockRow row={row} data={data} /> : <strong>{row.name}</strong>}
      {collection === 'team' && <span>{row.role}</span>}
      {collection === 'customers' && <span>{row.subscription === 'Ya' ? 'Pelanggan langganan' : 'Pelanggan'}</span>}
      {row.due && <span>{row.due}</span>}
      {row.portions && <span>{row.portions} porsi{row.kind && ' · ' + row.kind}</span>}
      {row.amount != null && <span>{row.type} · {rupiah(row.amount)}</span>}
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

const subtitles = {
  customers: 'Cari nama pelanggan',
  ingredients: 'Sisa stok = stok tersedia dikurangi kebutuhan pesanan.',
  payments: 'Kas, tagihan, dan pembayaran usaha',
  issues: 'Beri tahu pengelola dapur.',
};

export function Records({ collection }) {
  const { data, isPending, isError } = useWorkspace();
  const profile = useSession((state) => state.profile);
  const update = useWorkspaceUpdate();
  const [expenseOpen, setExpenseOpen] = useState(false);
  const description = descriptions[collection];
  if (isPending) return <p role="status">Memuat…</p>;
  if (isError) return <p role="alert">Data gagal dimuat.</p>;
  const worker = profile.role === 'worker';
  const allowed = (!worker || collection === 'issues') && !(profile.businessId && collection === 'team');
  const rows = worker ? data[collection].filter((row) => row.assignee === profile.name || row.author === profile.name) : data[collection];

  function save(values, reset) {
    const status = collection === 'orders' ? 'Draf' : collection === 'tasks' ? 'Belum dimulai' : values.status;
    const row = { ...values, status, author: profile.name, id: crypto.randomUUID() };
    update.command('create', { table:collection, row }, (workspace) => ({ ...workspace, [collection]: [...workspace[collection], row] }), { onSuccess: reset });
  }

  function changeStatus(row, status) {
    update.command(collection === 'tasks' ? 'task' : 'orderStatus', { id:row.id, status }, (workspace) => {
      const current = workspace[collection].find((item) => item.id === row.id);
      if (current?.status !== row.status) throw new Error('Status berubah. Periksa data terbaru.');
      if (collection === 'orders' && status === 'Dibatalkan' && netPaid(workspace,current) > 0) throw new Error('Selesaikan refund DP dahulu.');
      return { ...workspace, [collection]: workspace[collection].map((item) => item.id === row.id ? { ...item, status } : item) };
    });
  }

  if (collection === 'orders') return <OrdersPage data={data} profile={profile} error={update.isError}
    createForm={initialKind => <RecordForm initialKind={initialKind} description={description} data={data} save={save} pending={update.isPending} />}
    cancel={(order) => { if (window.confirm('Batalkan pesanan ini?')) changeStatus(order, 'Dibatalkan'); }} />;
  let subtitle = subtitles[collection];
  const projection = collection === 'payments' ? cashProjection(data, dateInJakarta()) : null;
  const personalTasks = collection === 'tasks' && worker;
  if (personalTasks) {
    const today = new Date().toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    subtitle = profile.name + ' · ' + today;
  }
  if (collection === 'team') subtitle = data.setup.name + ' · ' + rows.length + ' anggota';
  return <>
    <h1>{personalTasks ? 'Tugas saya' : description.title}</h1>
    {subtitle && <p className="feature-subtitle">{subtitle}</p>}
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
                <p>Uang muka masuk ke kas saat diterima. Alokasi ke tagihan tidak menambah saldo lagi.</p>
                {profile.permissions.includes('finance') && <Link className="action action--soft" to="/usaha/analisis">Lihat analisis arus kas</Link>}
              </div>
            </details>
            {profile.permissions.includes('finance') && <Link className="action" to="/usaha/analisis">Lihat analisis usaha</Link>}
          </section>}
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
            <a href="#invoice-list" className="action action--primary">Catat pembayaran</a>
            <div className="finance-action-links">
              <a className="action action--soft" href="#advance-list">Uang muka <span aria-hidden="true">›</span></a>
              <a className="action action--soft" href="#expense-entry" onClick={() => setExpenseOpen(true)}>Pengeluaran <span aria-hidden="true">›</span></a>
            </div>
            <p>Catat DP yang sudah diterima sebelum atau sesudah konfirmasi pesanan.</p>
          </section>
          <Invoices workspace={data} /><CollectivePayments workspace={data} />
        </>}
        <RecordList key={collection} collection={collection} data={data} profile={profile} rows={rows} changeStatus={changeStatus} />
        {collection === 'tasks' && <div className="task-links">
          <Link className="action" to="/usaha/jadwal">Buka jadwal produksi</Link>
          <Link className="action" to="/usaha/kendala">Lapor kendala</Link>
        </div>}
      </div>
      <div className="record-column">
        {collection === 'team' && profile.role === 'owner' && <><AccessSettings workspace={data} />
          {profile.businessId ? <MemberInvites businessId={profile.businessId} team={data.team} /> : <DemoInvitations workspace={data} />}</>}
        {allowed && <details key={collection} className="workspace-card">
          <summary className="record-entry">{collection === 'payments' ? 'Catat transaksi' : 'Tambah data'}</summary>
          <RecordForm key={collection} description={description} data={data} save={save} pending={update.isPending} />
        </details>}
        {collection === 'payments' && allowed && <details id="expense-entry" className="workspace-card expense-entry"
          open={expenseOpen} onToggle={(event) => setExpenseOpen(event.currentTarget.open)}>
          <summary className="record-entry">Catat pengeluaran</summary>
          <p className="expense-caption">Biaya usaha</p>
          <p className="expense-guidance">Pastikan isian sudah benar.</p>
          <ExpenseForm save={save} pending={update.isPending} />
        </details>}
        {update.isError && <p className="form-error" role="alert">Perubahan belum tersimpan.</p>}
        {!personalTasks && <FeatureStory topic={collection} />}
      </div>
    </div>
  </>;
}

export function Schedule() {
  const profile = useSession((state) => state.profile);
  const { data, isError } = useWorkspace();
  const [date, setDate] = useState(dateInJakarta);
  const [filter, setFilter] = useState('Semua');
  if (isError) return <p role="alert">Jadwal gagal dimuat.</p>;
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
  const label = selected.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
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
    <p className="feature-subtitle">{standardAdmin && 'Admin · '}{label}{isWorker && ' · Urutan kerja ' + profile.name}</p>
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
      {!compact && <FeatureStory topic="tasks" />}
      <details className="workspace-card">
        <summary>Semua jadwal</summary>
        <ul className="workspace-list">{[...tasks].sort((a,b) => a.due.localeCompare(b.due)).map(task =>
          <li key={task.id}><button type="button" onClick={() => selectDay(task.due)}>{task.due} · {task.name} · {task.assignee} · {task.status}</button></li>)}</ul>
        {!tasks.length && <p>Belum ada jadwal produksi.</p>}
      </details>
    </aside>
    <Suspense fallback={<p role="status">Memuat kalender…</p>}>
      <ProductionCalendar tasks={calendarTasks} onSelectDay={selectDay} />
    </Suspense>
  </>;
}
