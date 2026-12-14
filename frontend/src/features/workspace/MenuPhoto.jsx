import { useQuery } from '@tanstack/react-query';
import { photoUrl } from '../../services/cloud.js';
import { useSession } from '../../stores/session.js';

export function MenuPhoto({ menu }) {
  const businessId = useSession(state=>state.profile?.businessId);
  const local = !businessId && typeof menu.photo==='string' && menu.photo.startsWith('data:image/webp;base64,');
  const image = useQuery({
    queryKey:['menu-image',businessId,menu.id,local ? null : menu.photo],
    enabled:Boolean(businessId),
    queryFn:() => photoUrl(businessId,menu.id),
    refetchInterval:240000,
    staleTime:220000,
    gcTime:0,
    retry:1,
  });
  if (!local && (!businessId || image.isError)) return <span>Foto belum dapat dimuat.</span>;
  if (!local && !image.data) return <span role="status">Memuat foto…</span>;
  return <img className="menu-photo" src={local ? menu.photo : image.data} alt={menu.name} />;
}
