import { useMutation, useQuery } from '@tanstack/react-query';
import { businessApi } from '../../services/businessApi.js';
import { useWorkspaceUpdate } from './useWorkspace.js';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';

export function MemberInvites({ businessId, team }) {
  const update = useWorkspaceUpdate();
  const path = '/businesses/' + businessId + '/invites';
  const pending = useQuery({ queryKey:['invites',businessId],queryFn:() => businessApi(path),retry:false });
  const invite = useMutation({ mutationFn: body => businessApi(path, body),onSuccess:() => pending.refetch() });
  const revoke = useMutation({
    mutationFn:email => businessApi(path + '/revoke',{email}),
    onSuccess:() => { invite.reset(); pending.refetch(); },
  });
  return <section className="workspace-card"><h2>Anggota dan undangan</h2>
    <form className="workspace-form" onSubmit={event => {
      event.preventDefault();
      invite.mutate(Object.fromEntries(new FormData(event.currentTarget)));
    }}>
      <label className="form-field">Email anggota<input name="email" type="email" required /></label>
      <ChoiceField label="Peran" name="role" defaultValue="worker" options={[
        { value:'worker', label:'Pekerja' },
        { value:'admin', label:'Admin' },
      ]} required />
      <button className="action action--primary" disabled={invite.isPending}>Buat kode undangan</button>
    </form>
    {invite.data && <label className="form-field">Kode sekali pakai untuk email ini · berlaku 24 jam<input readOnly onFocus={event => event.target.select()} value={invite.data.token} /></label>}
    {invite.error && <p role="alert">{invite.error.message}</p>}
    {pending.data?.map(item => <div key={item.email}>
      <p>{item.email} · {item.role === 'admin' ? 'Admin' : 'Pekerja'}</p>
      <button className="action action--outline" disabled={revoke.isPending} onClick={() => revoke.mutate(item.email)}>Batalkan undangan</button>
    </div>)}
    {(pending.error || revoke.error) && <p role="alert">{(pending.error || revoke.error).message}</p>}
    {team.filter(member => member.role !== 'owner').map(member => <section key={member.id}>
      <ChoiceField label={'Peran ' + member.name} name={'role-' + member.id} value={member.role}
        disabled={update.isPending} options={[
          { value:'worker', label:'Pekerja' },
          { value:'admin', label:'Admin' },
        ]} onChange={event=>{
          const role=event.target.value;
          if (window.confirm('Ubah peran ' + member.name + ' menjadi ' + (role==='admin'?'Admin':'Pekerja') + '?'))
            update.command('memberRole',{userId:member.id,role});
        }} />
      <button className="action action--outline" disabled={update.isPending} onClick={() => {
      if (window.confirm('Nonaktifkan akses ' + member.name + '? Anggota tidak bisa masuk ke ruang usaha.')) update.command('deactivate',{userId:member.id});
    }}>Nonaktifkan {member.name}</button></section>)}
    {update.error && <p role="alert">{update.error.message}</p>}
  </section>;
}
