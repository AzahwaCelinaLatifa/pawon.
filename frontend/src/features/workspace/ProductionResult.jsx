import { Link } from 'react-router';
import { recordProduction } from './production.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function ProductionResult({ data, order, task, actor }) {
  const update = useWorkspaceUpdate();
  const production = order.production ?? { portions: 0, batches: [] };
  const remaining = Math.max(0, order.portions - production.portions);
  const entries = order.reservation.materials;
  return <section><h3>Hasil memasak</h3>
    {production.batches.length > 0 && <><p>{production.portions} dari {order.portions} porsi · {remaining ? remaining + ' porsi perlu diproduksi lagi' : 'Siap dikemas'}</p>
      {production.batches.map((row, index) => <p key={index}>Batch {index + 1} · {row.portions} porsi · {row.actor} {row.reason}</p>)}</>}
    {task.status === 'Sedang dikerjakan' && <details key={production.batches.length}><summary>{production.batches.length ? 'Catat produksi tambahan' : 'Catat bahan dan hasil'}</summary>
      <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const result = { sequence: production.batches.length, portions: Number(fields.get('portions')), reason: fields.get('reason'),
          used: Object.fromEntries(entries.map(({ id }) => [id, Number(fields.get('used-' + id))])) };
        update.command('production', { id:task.id, result }, (current) => recordProduction(current, task.id, actor, result));
      }}>
        <p>Catat jumlah yang benar-benar digunakan.</p>
        {entries.map(({ id, required }) => { const item = data.ingredients.find((row) => row.id === id);
          return <label className="form-field" key={id}>{item?.name} ({item?.unit})<input name={'used-' + id} type="number" min="0" step="any" required defaultValue={production.batches.length ? undefined : required} /></label>; })}
        <label className="form-field">Hasil layak dikemas<input type="number" name="portions" min="0" defaultValue={remaining} required /></label>
        <label className="form-field">Alasan jika hasil kurang atau berlebih<input name="reason" /></label>
        <button className="action action--primary" disabled={update.isPending}>Simpan hasil memasak</button>
        {update.error && <p role="alert">{update.error.message}</p>}
      </form></details>}
    {task.status === 'Selesai' && <Link to="/usaha/pengiriman">Periksa pengemasan</Link>}
  </section>;
}
