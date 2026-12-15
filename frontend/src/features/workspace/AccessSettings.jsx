import { useState } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { optionalPermissions, useSession } from '../../stores/session.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

const FULL_PERMISSION_CATALOG = [
  { key: 'tasks_self', label: 'Tugas, jadwal pribadi, dan lapor kendala', roles: ['worker', 'admin', 'owner'], locked: true, badge: 'Bawaan peran' },
  { key: 'orders', label: 'Pesanan dan data pelanggan', roles: ['admin', 'owner'], locked: true, badge: 'Bawaan Admin' },
  { key: 'kitchen', label: 'Dapur, lihat menu dan resep, stok, pengiriman', roles: ['admin', 'owner'], locked: true, badge: 'Bawaan Admin' },
  { key: 'menu', label: optionalPermissions.menu, roles: ['owner'], optionalForAdmin: true },
  { key: 'tools', label: optionalPermissions.tools, roles: ['owner'], optionalForAdmin: true },
  { key: 'finance', label: optionalPermissions.finance, roles: ['owner'], optionalForAdmin: true },
  { key: 'confirm', label: optionalPermissions.confirm, roles: ['owner'], optionalForAdmin: true },
  { key: 'team_settings', label: 'Kelola anggota, izin, dan pengaturan usaha', roles: ['owner'], locked: true, badge: 'Khusus Pemilik' },
];

export function AccessSettings({ workspace }) {
  const profile = useSession((state) => state.profile);
  const update = useWorkspaceUpdate();
  const demoMode = !profile?.businessId;
  const granted = workspace.adminPermissions ?? [];

  const [memberName, setMemberName] = useState('');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [notice, setNotice] = useState('');

  function toggleAdminPermission(permission, enabled) {
    setNotice('');
    const next = enabled ? [...new Set([...granted, permission])] : granted.filter((item) => item !== permission);
    update.command('permissions', { permissions: next }, (current) => ({
      ...current,
      adminPermissions: next,
    }));
  }

  function addDemoMember(event) {
    event.preventDefault();
    const trimmed = memberName.trim();
    if (!trimmed) return;
    const roleLabel = selectedRole === 'admin' ? 'Admin' : 'Pekerja';
    const row = { id: crypto.randomUUID(), name: trimmed, role: roleLabel, author: profile.name };
    update.command('create', { table: 'team', row }, (current) => ({
      ...current,
      team: [...(current.team ?? []), row],
    }), {
      onSuccess: () => {
        setMemberName('');
        setNotice(`${trimmed} (${roleLabel}) ditambahkan dengan hak akses peran ${roleLabel}.`);
      },
    });
  }

  return (
    <section className="workspace-card access-manager">
      <div className="access-manager-head">
        <span className="access-manager-icon" aria-hidden="true"><ShieldCheck size={20} /></span>
        <div>
          <h2>Atur anggota &amp; hak akses</h2>
          <p className="form-hint">Pilih peran untuk mengatur izin.</p>
        </div>
      </div>

      <form className="workspace-form" onSubmit={addDemoMember}>
        {demoMode && (
          <label className="form-field">
            Nama anggota
            <input
              value={memberName}
              onChange={(event) => setMemberName(event.target.value)}
              placeholder="Contoh: Budi Santoso"
              required
            />
            <span className="form-hint">Isi identitas anggota tim yang ingin diberi akses dapur.</span>
          </label>
        )}

        <ChoiceField
          label="Pilih peran anggota"
          name="access-role"
          value={selectedRole}
          onChange={(event) => {
            setSelectedRole(event.target.value);
            setNotice('');
          }}
          options={[
            { value: 'worker', label: 'Pekerja' },
            { value: 'admin', label: 'Admin' },
          ]}
        />

        <div className="access-matrix" role="group" aria-label="Daftar pilihan hak akses">
          <div className="access-matrix-head">
            <strong>Pilihan hak akses ({selectedRole === 'admin' ? 'Admin' : 'Pekerja'})</strong>
            <span>{selectedRole === 'admin' ? 'Izin dasar Admin sudah aktif. Centang izin tambahan bila diperlukan.' : 'Izin Pekerja mencakup tugas dapur dan jadwal pribadi.'}</span>
          </div>
          {FULL_PERMISSION_CATALOG.map((item) => {
            const isOptionalAdmin = item.optionalForAdmin && selectedRole === 'admin';
            const checked = isOptionalAdmin
              ? granted.includes(item.key)
              : item.roles.includes(selectedRole);
            const disabled = !isOptionalAdmin || update.isPending;
            return (
              <label key={item.key} className={'access-option ' + (checked ? 'is-checked' : '') + (disabled && !isOptionalAdmin ? ' is-locked' : '')}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={(event) => {
                    if (isOptionalAdmin) toggleAdminPermission(item.key, event.target.checked);
                  }}
                />
                <span className="access-option-label">{item.label}</span>
                {item.badge && !isOptionalAdmin && (
                  <span className="access-pill">
                    {item.key === 'team_settings' && <Lock size={12} aria-hidden="true" />}
                    {item.roles.includes(selectedRole) ? item.badge : (item.key === 'team_settings' ? 'Khusus Pemilik' : 'Khusus Admin')}
                  </span>
                )}
                {item.optionalForAdmin && selectedRole === 'worker' && (
                  <span className="access-pill">Khusus Admin/Pemilik</span>
                )}
                {isOptionalAdmin && (
                  <span className="access-pill access-pill--editable">{checked ? 'Aktif' : 'Opsional'}</span>
                )}
              </label>
            );
          })}
        </div>

        {demoMode && (
          <button type="submit" className="action action--primary" disabled={update.isPending}>
            Tambahkan anggota tim
          </button>
        )}
      </form>

      {notice && <p className="form-hint" role="status">{notice}</p>}
      {update.isError && <p className="form-error" role="alert">Izin belum tersimpan.</p>}
    </section>
  );
}
