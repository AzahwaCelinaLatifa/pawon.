import { useWorkspaceUpdate } from './useWorkspace.js';
import { optionalPermissions } from '../../stores/session.js';

export function AccessSettings({ workspace }) {
  const update = useWorkspaceUpdate();
  const granted = workspace.adminPermissions ?? [];
  function toggle(permission, enabled) {
    update.command('permissions', { permissions:enabled ? [...granted,permission] : granted.filter(item => item !== permission) }, (current) => {
      const permissions = new Set(current.adminPermissions ?? []);
      if (enabled) permissions.add(permission);
      else permissions.delete(permission);
      return { ...current, adminPermissions: [...permissions] };
    });
  }
  return <fieldset className="workspace-card"><legend>Hak akses tambahan admin</legend>
    {Object.entries(optionalPermissions).map(([permission, label]) => <label key={permission}>
      <input type="checkbox" checked={granted.includes(permission)} disabled={update.isPending}
        onChange={(event) => toggle(permission, event.target.checked)} /> {label}
    </label>)}
    {update.isError && <p role="alert">Izin belum tersimpan.</p>}
  </fieldset>;
}
