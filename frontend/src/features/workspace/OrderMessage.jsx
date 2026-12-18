import { useState } from 'react';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';
import { parseOrderMessage } from './orderMessage.js';

const draftSchema = z.object({
  name: z.string().trim().min(1),
  customerId: z.string().min(1),
  menuId: z.string().min(1),
  portions: z.coerce.number().int().positive(),
  due: z.iso.date(),
});

export function OrderMessage() {
  const navigate = useNavigate();
  const { data, isError } = useWorkspace();
  const update = useWorkspaceUpdate();
  const [message, setMessage] = useState('Pesanan: \nJumlah: \nTanggal: ');
  const [suggestion, setSuggestion] = useState(null);
  if (isError) return <p role="alert">Data usaha belum dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  if (!data) return <p role="status">Memuat data usaha…</p>;

  function preview(event) {
    event.preventDefault();
    if (!message.trim()) return;
    const read = (label) => message.match(new RegExp('^' + label + ':[ \\t]*(.*)$', 'im'))?.[1].trim();
    const parsed = parseOrderMessage(message);
    const date = read('Tanggal')?.replace(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/,
      (_, d, m, y) => y + '-' + m.padStart(2, '0') + '-' + d.padStart(2, '0'));
    setSuggestion({
      ...parsed,
      name: read('Pesanan') ?? parsed.name,
      portions: read('Jumlah')?.match(/\d+/)?.[0] ?? parsed.portions,
      date: date ?? parsed.date,
    });
  }

  function save(event) {
    event.preventDefault();
    const values = draftSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!values.success) return;
    const id = crypto.randomUUID();
    update.command('create', { table:'orders', row:{ ...values.data, id } }, (workspace) => ({
      ...workspace,
      orders: [...workspace.orders, { ...values.data, id, status: 'Draf' }],
    }), { onSuccess: () => navigate('/usaha/pesanan') });
  }

  return <>
    <h1>Tempel pesan WhatsApp</h1>
    <form className="workspace-card workspace-form" onSubmit={preview}>
      <label className="form-field">Pesan pesanan
        <textarea className="message-input" rows={4} placeholder="Tempel pesan di sini" value={message} onChange={(event) => setMessage(event.target.value)} required />
        <span className="form-hint">Isi setelah titik dua. Tulis tanggal seperti 20/12/2026.</span>
      </label>
      <button type="button" className="action action--outline" onClick={() => setMessage('')}>Kosongkan untuk tempel pesan</button>
      <button type="submit" className="action action--primary">Periksa data</button>
    </form>
    {suggestion && <form className="workspace-card workspace-form" key={JSON.stringify(suggestion)} onSubmit={save}>
      <h2>Periksa data pesanan</h2>
      <p>Lengkapi data sebelum membuat draf.</p>
      <label className="form-field">Nama pesanan<input name="name" defaultValue={suggestion.name} required /></label>
      <label className="form-field">Pelanggan<select name="customerId" required><option value="">Pilih pelanggan</option>{data.customers.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label className="form-field">Menu<select name="menuId" required><option value="">Pilih menu</option>{data.menus.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label className="form-field">{data.setup.unit&&data.setup.unit!=='porsi'?'Jumlah ('+data.setup.unit+')':'Porsi'}<input name="portions" type="number" min="1" defaultValue={suggestion.portions} required /></label>
      <label className="form-field">Tanggal pengiriman<input name="due" type="date" defaultValue={suggestion.date} required /></label>
      <button type="submit" className="action action--primary" disabled={update.isPending}>Buat draf</button>
      {update.isError && <p role="alert">Draf belum tersimpan. Periksa koneksi, lalu coba lagi.</p>}
    </form>}
  </>;
}