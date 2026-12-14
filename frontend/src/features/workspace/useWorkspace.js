import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { workspaceKey, workspaceService } from '../../services/workspace.js';
import { businessApi, businessKey } from '../../services/businessApi.js';
import { useSession } from '../../stores/session.js';

export function useWorkspace() {
  const id = useSession(state => state.profile?.businessId);
  const demo = useSession(state => state.profile?.demo === true);
  return useQuery({
    enabled: Boolean(id || demo),
    queryKey: id ? businessKey(id) : workspaceKey,
    queryFn: id ? async () => {
      const result = await businessApi('/businesses/' + id);
      const session = useSession.getState();
      if (session.profile?.businessId === id && (session.profile.role !== result.profile.role ||
        session.profile.permissions.join() !== result.profile.permissions.join())) session.enter(result);
      return result;
    } : workspaceService.read,
    select: id ? result => result.data : undefined,
    refetchInterval: id ? 30000 : false,
    retry: false,
  });
}

export function useWorkspaceUpdate() {
  const client = useQueryClient();
  const id = useSession(state => state.profile?.businessId);
  const key = id ? businessKey(id) : workspaceKey;
  const mutation = useMutation({
    mutationFn: async (change) => {
      const active = useSession.getState().profile;
      if (!active || active.businessId !== id || (!id && !active.demo)) throw new Error('Pilih ruang usaha terlebih dahulu.');
      if (!id) return workspaceService.update(change);
      if (typeof change === 'function') throw new Error('Perubahan ini hanya tersedia dalam demo.');
      await client.cancelQueries({queryKey:key});
      return businessApi('/businesses/' + id + '/commands', change);
    },
    onSuccess: (workspace) => {
      const next = client.setQueryData(key, current => id && current?.revision > workspace.revision ? current : workspace);
      if (id && useSession.getState().profile?.businessId === id) useSession.getState().enter(next);
    },
    onError: error => {
      if (id && [401,403,409].includes(error.status)) client.invalidateQueries({queryKey:key});
    },
  });
  function command(operation,payload,local,{requestId,...options} = {}) {
    const change = id ? { operation, payload, revision:client.getQueryData(key)?.revision, requestId:requestId ?? crypto.randomUUID() } : local;
    mutation.mutate(change,options);
  }
  return { ...mutation, command };
}
