import { ChefHat, ShieldCheck, Store } from 'lucide-react';

const ROLE_ALIASES = {
  owner: 'owner',
  pemilik: 'owner',
  admin: 'admin',
  worker: 'worker',
  pekerja: 'worker',
};

const ROLE_ICONS = { owner: Store, admin: ShieldCheck, worker: ChefHat };

export function normalizeRoleKey(role) {
  return ROLE_ALIASES[String(role || '').trim().toLowerCase()] || 'worker';
}

export function RoleAvatar({ role, size = 40, className = '' }) {
  const key = normalizeRoleKey(role);
  const RoleIcon = ROLE_ICONS[key];
  return (
    <span
      className={`role-avatar role-avatar--${key} ${className}`.trim()}
      style={{ '--avatar-size': `${size}px` }}
      aria-hidden="true"
    >
      <RoleIcon aria-hidden="true" />
    </span>
  );
}
