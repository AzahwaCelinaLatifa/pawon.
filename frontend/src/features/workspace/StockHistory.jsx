import { Link } from 'react-router';
import { correctStock, reservedStock } from './purchases.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function StockHistory({ workspace, item, actor }) {
  const update = useWorkspaceUpdate();
  const reserved = reservedStock(workspace, item.id);
  const physical = item.stock + reserved;
  const history = workspace.movements.filter((row) => row.ingredientId === item.id);
  return <details><summary>Riwayat stok {item.name}</summary>
    <p>{physical} {item.unit} di dapur · {reserved} disiapkan untuk pesanan · {item.stock} tersedia</p>
    {history.map((row) => <p key={row.id}>{row.name} · {row.quantity ?? (row.before + ' → ' + row.after)} {item.unit} · {row.reason || new Date(row.at).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })}</p>)}
    <details><summary>Perbarui jumlah stok</summary><form className="workspace-form" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      update.command('stock', { id:item.id, before:physical, actual:Number(values.get('actual')), reason:values.get('reason') }, (current) => correctStock(current, item.id, physical, Number(values.get('actual')), values.get('reason'), actor), { onSuccess: () => form.reset() });
    }}>
      <p>Stok tercatat {physical} {item.unit}</p>
      <label className="form-field">Jumlah stok saat ini ({item.unit})<input type="number" name="actual" step="any" min={reserved} placeholder={'Minimal ' + reserved} required /><span className="form-hint">Jumlah tidak boleh kurang dari {reserved} {item.unit} yang disiapkan untuk pesanan.</span></label>
      <label className="form-field">Alasan<input list={'waste-'+item.id} name="reason" placeholder="Contoh: Penimbangan ulang stok dapur" required /></label>
      <datalist id={'waste-'+item.id}><option>Bahan rusak</option><option>Bahan terbuang</option><option>Selisih penimbangan</option></datalist>
      <button className="action action--primary" disabled={update.isPending}>Simpan koreksi</button>
      {update.error && <p role="alert">{update.error.message}</p>}
    </form></details><Link className="action action--soft" to="/usaha/belanja">Catat bahan yang tiba</Link>
  </details>;
}
