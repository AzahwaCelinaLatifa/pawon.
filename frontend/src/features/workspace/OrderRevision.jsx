import { reviseDraft } from './orderRecipe.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function OrderRevision({ workspace, order }) {
  const update = useWorkspaceUpdate();
  const menu = workspace.menus.find(({ id }) => id === order.menuId);
  if (!menu || order.status !== 'Draf') return null;

  function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const variations = Object.fromEntries(menu.ingredients.flatMap((_, index) => fields.has('variation-' + index) ? [[index, fields.get('variation-' + index)]] : []));
    const revision = { portions: Number(fields.get('portions')), due: fields.get('due'), payerId: fields.get('payerId'), notes: fields.get('notes').trim(), variations };
    update.command('revise', { id:order.id, revision }, (current) => reviseDraft(current, order.id, revision));
  }

  return <details className="workspace-card"><summary>Revisi dan variasi pesanan</summary>
    <form className="workspace-form" onSubmit={save}>
      <label className="form-field">Jumlah {menu.unit||'porsi'} revisi<input name="portions" type="number" min="1" defaultValue={order.portions} required /></label>
      <label className="form-field">Tanggal penyerahan revisi<input name="due" type="date" defaultValue={order.due} required /></label>
      <label className="form-field">Penanggung tagihan<select name="payerId" defaultValue={order.payerId ?? ''}>
        <option value="">Pelanggan pada pesanan</option>
        {workspace.customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      {menu.ingredients.map((line, index) => {
        const ingredient = workspace.ingredients.find(({ id }) => id === line.id);
        if (!ingredient) return null;
        return <label className="form-field" key={index}>Variasi {ingredient.name}<select name={'variation-' + index} defaultValue={order.variations?.[index] ?? 'normal'}>
          <option value="normal">Normal</option><option value="half">Setengah</option><option value="none">Tanpa bahan ini</option>
          {workspace.ingredients.filter((item) => item.id !== line.id && item.unit === ingredient.unit).map((item) => <option key={item.id} value={'replace:' + item.id}>Ganti dengan {item.name}</option>)}
        </select></label>;
      })}
      <label className="form-field">Catatan kemasan dan kebutuhan diet<textarea name="notes" className="message-input" defaultValue={order.notes} /></label>
      <button className="action action--primary" disabled={update.isPending}>Simpan revisi draf</button>
      {update.error && <p role="alert">{update.error.message}</p>}
      {update.isSuccess && <p role="status">Revisi draf tersimpan.</p>}
    </form>
  </details>;
}

