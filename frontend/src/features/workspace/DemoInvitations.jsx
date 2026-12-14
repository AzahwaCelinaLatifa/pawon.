import { useState } from 'react';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

export function DemoInvitations({ workspace }) {
  const update = useWorkspaceUpdate();
  const [role, setRole] = useState('worker');
  const [message, setMessage] = useState('');

  function create(event) {
    event.preventDefault();
    const invitation = { id: crypto.randomUUID(), token: crypto.randomUUID(), role, expiresAt: Date.now() + 86400000 };
    update.mutate((current) => ({ ...current, demoInvitations: [invitation, ...(current.demoInvitations ?? [])] }));
  }

  async function copy(token) {
    try {
      await navigator.clipboard.writeText(new URL('/undangan?demo=' + token, window.location.origin).href);
      setMessage('Tautan demo disalin.');
    } catch { setMessage('Tautan belum dapat disalin.'); }
  }

  return <section className="workspace-card">
    <h2>Undang anggota demo</h2>
    <p>Tautan berlaku 24 jam di tab demo ini dan bisa dipakai sekali.</p>
    <form className="workspace-form" onSubmit={create}>
      <ChoiceField label="Peran undangan" name="role" value={role} onChange={(event) => setRole(event.target.value)} options={[
        { value:'worker', label:'Pekerja' },
        { value:'admin', label:'Admin' },
      ]} required />
      <button className="action action--primary" disabled={update.isPending}>Buat tautan demo</button>
    </form>
    {(workspace.demoInvitations ?? []).map((item) => {
      const status = item.revokedAt ? 'Dicabut' : item.acceptedAt ? 'Dipakai' : item.expiresAt <= Date.now() ? 'Kedaluwarsa' : 'Aktif';
      return <div className="workspace-card" key={item.id}>
        <strong>{item.role === 'admin' ? 'Admin' : 'Pekerja'} · {status}</strong>
        {status === 'Aktif' && <div className="workspace-actions">
          <button className="action action--outline" onClick={() => copy(item.token)}>Salin tautan undangan</button>
          <button className="action action--outline" disabled={update.isPending} onClick={() => update.mutate((current) => ({
            ...current, demoInvitations: current.demoInvitations.map((entry) => entry.id === item.id && !entry.acceptedAt ? { ...entry, revokedAt: Date.now() } : entry),
          }))}>Cabut undangan</button>
        </div>}
      </div>;
    })}
    {message && <p role="status">{message}</p>}
    {update.isError && <p role="alert">Perubahan undangan belum tersimpan.</p>}
  </section>;
}
