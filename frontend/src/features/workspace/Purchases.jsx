import { Link } from 'react-router';
import { receivePurchase, settlePurchase } from './purchases.js';
import { useSession } from '../../stores/session.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { rupiah } from './calculations.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

export function Purchases({ workspace }) {
  const update = useWorkspaceUpdate();
  const canPay = useSession((state) => state.profile.permissions.includes('finance'));
  function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const purchase = { id: crypto.randomUUID(), ingredientId: values.ingredientId, quantity: Number(values.quantity), price: Number(values.price), terms: canPay ? values.terms : 'credit', received: false };
    const receiveNow=values.receiveNow==='on';
    update.command('create', {table:'purchases',row:purchase,receiveNow},current=>{
      const next={...current,purchases:[...(current.purchases??[]),purchase]};
      return receiveNow?receivePurchase(next,purchase.id):next;
    }, {onSuccess:()=>form.reset()});
  }
  return <section className="workspace-card"><h2>Pembelian bahan</h2>
    <details><summary>Catat pembelian</summary><form className="workspace-form" onSubmit={save}>
      <label className="form-field">Bahan dan satuan<select name="ingredientId" required><option value="">Pilih bahan</option>{workspace.ingredients.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.unit})</option>)}</select></label>
      <label className="form-field">Jumlah pembelian<input name="quantity" type="number" min="0.001" step="any" placeholder="Contoh: 1000" required /><span className="form-hint">Gunakan satuan yang tercantum pada nama bahan.</span></label>
      <label className="form-field">Harga per satuan (Rp)<input name="price" type="number" min="0" step="any" placeholder="Contoh: 16" required /><span className="form-hint">Masukkan harga untuk 1 gram, 1 ml, atau 1 buah.</span></label>
      {canPay && <ChoiceField label="Pembayaran" name="terms" defaultValue="credit" options={[
        { value:'credit', label:'Belum dibayar' },
        { value:'cash', label:'Tunai saat diterima' },
      ]} required />}
      <label><input type="checkbox" name="receiveNow"/> Bahan sudah tiba, langsung tambah ke stok</label>
      <button className="action action--primary" disabled={update.isPending}>Simpan pembelian</button>
    </form></details>
    {(workspace.purchases ?? []).map((row) => <div className="workspace-card" key={row.id}>
      <strong>{workspace.ingredients.find(({ id }) => id === row.ingredientId)?.name}</strong>
      <p>{row.quantity} {workspace.ingredients.find(i=>i.id===row.ingredientId)?.unit} · {canPay&&rupiah(row.quantity * row.price)+' · '}{row.received ? 'Sudah diterima' : 'Menunggu penerimaan'}</p>
      {!row.received && <button className="action action--outline" disabled={update.isPending} onClick={() => update.command('receive', { id:row.id }, (current) => receivePurchase(current, row.id))}>Terima bahan</button>}
      {row.received && row.terms && <p>{row.paid ? 'Pembelian lunas' : 'Pembelian belum dibayar'}</p>}
      {row.received && row.terms === 'credit' && !row.paid && canPay && <button className="action action--outline" disabled={update.isPending} onClick={() => update.command('settle', { id:row.id }, (current) => settlePurchase(current, row.id))}>Catat pelunasan</button>}
    </div>)}
    {canPay && <Link className="action action--soft" to="/usaha/keuangan">Buka keuangan</Link>}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}
