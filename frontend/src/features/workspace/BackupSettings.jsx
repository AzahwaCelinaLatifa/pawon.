import { useState } from 'react';
import { dateInJakarta } from '../../services/workspace.js';
import { decodeBackup, encodeBackup } from '../../services/demoBackup.js';
import { useWorkspaceUpdate } from './useWorkspace.js';

export function BackupSettings({ workspace }) {
  const update = useWorkspaceUpdate();
  const [error, setError] = useState('');
  function download() {
    const url = URL.createObjectURL(new Blob([encodeBackup(workspace)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pawon-demo-' + dateInJakarta() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function restore(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    try {
      const file = new FormData(form).get('backup');
      if (!file?.size || file.size > 50 * 1024 * 1024) throw new Error('Pilih berkas cadangan JSON hingga 50 MB.');
      const snapshot = decodeBackup(await file.text());
      if (!window.confirm('Ganti data demo di browser ini dengan data cadangan?')) return;
      update.mutate(() => snapshot, { onSuccess: () => form.reset() });
    } catch (error) { setError(error.message); }
  }
  return <section className="workspace-card"><h2>Cadangan data demo</h2>
    <button className="action action--outline" onClick={download}>Unduh cadangan JSON</button>
    <form className="workspace-form" onSubmit={restore}>
      <label className="form-field">Berkas cadangan<input name="backup" type="file" accept=".json,application/json" required /></label>
      <button className="action action--outline" disabled={update.isPending}>Pulihkan cadangan</button>
    </form>
    {(error || update.isError) && <p role="alert">{error || 'Cadangan belum dapat dipulihkan.'}</p>}
    {update.isSuccess && <p role="status">Cadangan berhasil dipulihkan.</p>}
  </section>;
}
