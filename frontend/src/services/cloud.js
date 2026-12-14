import { supabaseClient } from './auth.js';
import { businessApi } from './businessApi.js';

export async function uploadPhoto(businessId, menuId, photo) {
  if (!businessId || !photo) return photo;
  if (import.meta.env.VITE_SUPABASE_STORAGE !== 'true') throw new Error('Penyimpanan privat belum diaktifkan.');
  const image = await (await fetch(photo)).blob();
  return (await businessApi('/businesses/'+businessId+'/media/menu/'+menuId,image)).path;
}

export async function photoUrl(businessId,menuId) {
  return (await businessApi('/businesses/'+businessId+'/media/menu/'+menuId)).url;
}

export function watchBusiness(id, invalidate) {
  if (!id || import.meta.env.VITE_SUPABASE_REALTIME !== 'true') return;
  let stopped = false;
  let unsubscribe;
  supabaseClient().then(client => {
    if (stopped) return;
    const channel = client.channel('pawon-' + id)
      .on('postgres_changes', { event:'*', schema:'public', table:'WorkspaceSignal', filter:'id=eq.' + id }, invalidate)
      .subscribe();
    unsubscribe = () => client.removeChannel(channel);
  }).catch(() => { /* The periodic refresh remains active. */ });
  return () => { stopped = true; unsubscribe?.(); };
}
