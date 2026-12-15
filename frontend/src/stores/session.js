import { demoWorkspaceStorageKey } from '../services/workspace.js';
import { create } from 'zustand';

const ownerPermissions = ['orders', 'kitchen', 'menu', 'tools', 'finance', 'team', 'settings','confirm'];
const profiles = {
  owner: { name: 'Bu Rina', label: 'Pemilik', permissions: ownerPermissions },
  admin: { name: 'Dewi', label: 'Admin', permissions: ['orders', 'kitchen'] },
  worker: { name: 'Sari', label: 'Pekerja', permissions: [] },
};

export const optionalPermissions = { menu: 'Kelola menu dan resep', tools: 'Kalkulator dan pemeriksaan dapur', finance: 'Keuangan, harga dan analisis', confirm:'Konfirmasi pesanan rutin' };

function resolveProfile(role) {
  if (!Object.hasOwn(profiles, role)) return null;
  const profile = { ...profiles[role], role, demo:true };
  if (role === 'admin') {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(demoWorkspaceStorageKey) || '{}'); } catch { saved = {}; }
    const extra = Object.keys(optionalPermissions).filter((permission) => Array.isArray(saved?.adminPermissions) && saved.adminPermissions.includes(permission));
    profile.permissions = [...profiles.admin.permissions, ...extra];
  }
  return profile;
}

export const demoProfiles = Object.entries(profiles);

function clearDemo() {
  sessionStorage.removeItem('pawon.demo.v2.role');
  sessionStorage.removeItem('pawon.demo.setup-draft');
  sessionStorage.removeItem(demoWorkspaceStorageKey);
}

export const useSession = create((set) => ({
  profile: (() => {
    const role = sessionStorage.getItem('pawon.demo.v2.role');
    return sessionStorage.getItem('pawon.activeBusiness') ? null : resolveProfile(role);
  })(),
  enter: (business) => {
    clearDemo();
    sessionStorage.setItem('pawon.activeBusiness',business.id);
    set({ profile: { ...business.profile, businessId: business.id } });
  },
  select: (role) => {
    if (!Object.hasOwn(profiles, role)) return;
    sessionStorage.removeItem('pawon.activeBusiness');
    sessionStorage.setItem('pawon.demo.v2.role', role);
    set({ profile: resolveProfile(role) });
  },
  end: () => {
    sessionStorage.removeItem('pawon.activeBusiness');
    clearDemo();
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith('pawon.setup.')) sessionStorage.removeItem(key);
    }
    set({ profile: null });
  },
}));




