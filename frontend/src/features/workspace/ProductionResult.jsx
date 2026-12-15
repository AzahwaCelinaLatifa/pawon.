import {orderUnit} from './product.js';
import { Link } from 'react-router';
import { recordProduction } from './production.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function ProductionResult({ data, order, task, actor }) {
  const update = useWorkspaceUpdate();
  const unit=orderUnit(data,order);
  const production = order.production ?? { portions: 0, batches: [] };
  const remaining = Math.max(0, order.portions - production.portions);
  const entries = order.reservation.materials;
  const recipe=data.menus.find(m=>m.id===order.menuId);
  return <section><h3>Hasil produksi</h3>
    <p>{order.portions} {unit} · {order.reservation.start?.slice(11)}–{order.reservation.end?.slice(11)} WIB · {order.reservation.equipment}</p>
    {recipe?.instructions&&<details><summary>Petunjuk kerja</summary><p>{recipe.instructions}</p></details>}
    {production.batches.length > 0 && <><p>{production.portions} dari {order.portions} {unit} · {remaining ? remaining + ' '+unit+' perlu diproduksi lagi' : 'Siap dikemas'}</p>
      {production.batches.map((row, index) => <p key={index}>Proses {index + 1} · {row.portions} {unit} · {row.actor} {row.reason} {row.checklist?.join(' · ')}</p>)}</>}
    {task.status === 'Sedang dikerjakan' && <details key={production.batches.length}><summary>{production.batches.length ? 'Catat produksi tambahan' : 'Catat bahan dan hasil'}</summary>
      <form className="workspace-form" onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const result = { checklist:fields.getAll('checklist'), sequence: production.batches.length, portions: Number(fields.get('portions')), reason: fields.get('reason'),
          used: Object.fromEntries(entries.map(({ id }) => [id, Number(fields.get('used-' + id))])) };
        update.command('production', { id:task.id, result }, (current) => recordProduction(current, task.id, actor, result));
      }}>
        <p>Catat jumlah yang benar-benar digunakan.</p>
        {entries.map(({ id, required }) => { const item = data.ingredients.find((row) => row.id === id);
          return <label className="form-field" key={id}>{item?.name} ({item?.unit})<input name={'used-' + id} type="number" min="0" step="any" required defaultValue={production.batches.length ? undefined : required} /></label>; })}
        <label className="form-field">Jumlah yang siap dikemas<input type="number" name="portions" min="0" defaultValue={remaining} required /></label>
        <label className="form-field">Alasan jika hasil kurang atau berlebih<input name="reason" /></label>
        <fieldset className="workspace-form"><legend>Periksa sebelum dikemas</legend>
          {['Jumlah sesuai','Kemasan utuh','Label sesuai'].map(label=><label key={label}><input name="checklist" type="checkbox" value={label}/> {label}</label>)}
        </fieldset>
        <button className="action action--primary" disabled={update.isPending}>Simpan hasil memasak</button>
        {update.error && <p role="alert">{update.error.message}</p>}
      </form></details>}
    {task.status === 'Selesai' && actor.permissions.includes('kitchen') && <Link to="/usaha/pengiriman">Periksa pengemasan</Link>}
  </section>;
}
