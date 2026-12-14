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
  const [message, setMessage] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  if (isError) return <p role="alert">Data usaha gagal dimuat.</p>;
  if (!data) return <p role="status">Memuat data usaha…</p>;

  function preview(event) {
    event.preventDefault();
    if (message.trim()) setSuggestion(parseOrderMessage(message));
  }

  function save(event) {
    event.preventDefault();
    const values = draftSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!values.success) return;
    update.command('create', { table:'orders', row:{ ...values.data, id:crypto.randomUUID() } }, (workspace) => ({
      ...workspace,
      orders: [...workspace.orders, { ...values.data, id: crypto.randomUUID(), status: 'Draf' }],
    }), { onSuccess: () => navigate('/usaha/pesanan') });
  }

  return <>
    <h1>Tempel pesan WhatsApp</h1>
    <p className="feature-subtitle">Tempel pesan WhatsApp, lalu periksa hasilnya.</p>
    <form className="workspace-card workspace-form" onSubmit={preview}>
      <label className="form-field">Pesan pesanan<textarea className="message-input" rows={3} value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
      <button type="submit" className="action action--primary">Tinjau isian</button>
    </form>
    {suggestion && <form className="workspace-card workspace-form" key={JSON.stringify(suggestion)} onSubmit={save}>
      <h2>Periksa data pesanan</h2>
      <p>Lengkapi data sebelum membuat draf.</p>
      <label className="form-field">Nama pesanan<input name="name" defaultValue={suggestion.name} required /></label>
      <label className="form-field">Pelanggan<select name="customerId" required><option value="">Pilih pelanggan</option>{data.customers.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label className="form-field">Menu<select name="menuId" required><option value="">Pilih menu</option>{data.menus.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label className="form-field">Porsi<input name="portions" type="number" min="1" defaultValue={suggestion.portions} required /></label>
      <label className="form-field">Tanggal pengiriman<input name="due" type="date" defaultValue={suggestion.date} required /></label>
      <button type="submit" className="action action--primary" disabled={update.isPending}>Buat draf</button>
      {update.isError && <p role="alert">Draf belum tersimpan.</p>}
    </form>}
  </>;
}
