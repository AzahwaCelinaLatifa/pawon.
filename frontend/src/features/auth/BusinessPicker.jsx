import { useState } from 'react';
import { BusinessRow } from './Picker.jsx';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { businessApi, businessKey } from '../../services/businessApi.js';
import { useSession } from '../../stores/session.js';

export function BusinessPicker({ user, joining = false }) {
  const navigate = useNavigate();
  const enter = useSession(state => state.enter);
  const client = useQueryClient();
  const [invitation,setInvitation] = useState('');
  const businesses = useQuery({ queryKey:['businesses',user.id], queryFn:() => businessApi('/businesses'),retry:false });
  const open = useMutation({
    mutationFn: ({path,body}) => businessApi(path,body),
    onSuccess: (business,request) => {
      client.setQueryData(businessKey(business.id), business);
      enter(business);
      navigate(request.path === '/businesses' || (business.profile.role === 'owner' && !business.data.setup.portions) ? '/usaha/onboarding' : '/usaha');
    },
  });
  return <>
    {businesses.isPending && <p role="status">Memuat ruang usaha…</p>}
    {businesses.error && <p role="alert">{businesses.error.message} <button onClick={() => businesses.refetch()}>Coba lagi</button></p>}
    {businesses.data?.length === 0 && <p>{joining ? 'Masukkan kode dari pemilik untuk bergabung.' : 'Belum ada ruang usaha. Buat usaha pertama atau terima undangan tim.'}</p>}
    {businesses.data?.length > 0 && <div className="picker-list">{businesses.data.map(item =>
      <BusinessRow key={item.id} name={item.member} business={item.name} role={{owner:'Pemilik',admin:'Admin',worker:'Pekerja'}[item.role]}
        disabled={open.isPending} onClick={() => open.mutate({ path:'/businesses/' + item.id })} />)}</div>}
    {!joining && <form onSubmit={event => {
      event.preventDefault();
      const name = new FormData(event.currentTarget).get('name');
      open.mutate({path:'/businesses',body:{name}});
    }}>
      <label className="form-field">Nama usaha<input name="name" required maxLength={120} /></label>
      <button disabled={open.isPending} className="action action--primary">Buat ruang usaha</button>
    </form>}
    <details open={joining}><summary>Terima undangan tim</summary><form onSubmit={event => {
      event.preventDefault();
      open.mutate({path:'/invites/accept',body:{token:invitation.trim()}});
    }}>
      <label className="form-field">Kode undangan<input required value={invitation} onChange={event => setInvitation(event.target.value)} /></label>
      <button disabled={open.isPending} className="action action--primary">Gabung tim</button>
    </form></details>
    {open.error && <p role="alert">{open.error.message}</p>}
  </>;
}
