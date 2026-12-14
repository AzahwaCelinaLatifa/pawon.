import { useChallenge } from './Challenge.jsx';
import { acceptDemoInvite, findDemoInvite } from '../../services/demoInvites.js';
import { useWorkspace, useWorkspaceUpdate } from '../workspace/useWorkspace.js';
import { useSession } from '../../stores/session.js';
import { useState } from 'react';
import { authClient, authError, callbackUrl } from '../../services/auth.js';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router';
import { recoverySchema } from './schemas.js';
import { ActionLink } from '../../components/ui/PublicControls.jsx';
import { AccountFrame } from './AccountFrame.jsx';
import arrow from '../../assets/arrow-light.svg';

export function RecoveryPage() {
  const challenge = useChallenge();
  const [sent, setSent] = useState(false);
  const [instructions, setInstructions] = useState(false);
  const { register, setError, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(recoverySchema) });
  if (sent) return <AccountFrame screen="sent" title="Periksa emailmu" description="Jika emailmu terdaftar, tautan untuk membuat kata sandi baru akan dikirim ke alamat itu.">
    <button type="button" className="action action--rust" aria-expanded={instructions} onClick={() => setInstructions(value=>!value)}>Buka tautan pemulihan</button>
    {instructions && <p>Buka pesan pemulihan dari PAWON di kotak masuk atau folder spam. Pilih tautan di email itu menggunakan browser yang sama.</p>}
  </AccountFrame>;
  return (
    <AccountFrame screen="recover" title="Lupa kata sandi?" description="Masukkan email akunmu untuk menerima tautan pemulihan.">
      <form noValidate onSubmit={handleSubmit(async ({ email }) => {
        if (challenge.blocked) return;
        setSent(false);
        try {
          const auth = await authClient();
          const { error } = await auth.resetPasswordForEmail(email, { captchaToken:challenge.token, redirectTo: callbackUrl('pemulihan') });
          if (error && (error.status===429 || error.status>=500 || error.code==='captcha_failed')) throw error;
          setSent(true);
        } catch (error) { setError('root', { message: authError(error) }); }
        finally { challenge.reset(); }
      })}>
        <div className="form-field">
          <label htmlFor="recovery-email">Email</label>
          <input id="recovery-email" type="email" autoComplete="email" placeholder="nama@contoh.id" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'recovery-error' : undefined} {...register('email')} />
          {errors.email && <p className="form-error" id="recovery-error" role="alert">{errors.email.message}</p>}
        </div>
        {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
        {challenge.widget}
        <button className="action action--rust" type="submit" disabled={isSubmitting || challenge.blocked}>{isSubmitting ? 'Mengirim…' : 'Kirim tautan'}</button>
      </form>
    </AccountFrame>
  );
}

function DemoInvite({ token }) {
  const { data } = useWorkspace();
  const update = useWorkspaceUpdate();
  const select = useSession((state) => state.select);
  const navigate = useNavigate();
  if (!data) return <p role="status">Memeriksa undangan demo…</p>;
  let invitation;
  try { invitation = findDemoInvite(data, token); } catch { return <InvalidInvite />; }
  return <AccountFrame screen={invitation.role === 'admin' ? 'admin' : 'invite'} title={'Undangan ' + data.setup.name}
    description={'Kamu diundang sebagai ' + (invitation.role === 'admin' ? 'admin' : 'pekerja') + ' di ruang demo.'}>
    <button className="action action--primary" disabled={update.isPending} onClick={() => update.mutate((current) => acceptDemoInvite(current, token), {
      onSuccess: () => { select(invitation.role); navigate('/usaha', { replace: true }); },
    })}>Terima undangan demo</button>
    {update.error && <p role="alert">{update.error.message}</p>}
  </AccountFrame>;
}

function InvalidInvite() {
  return <AccountFrame screen="invalid" title="Undangan tidak berlaku"
    description="Minta pemilik mengirim undangan baru ke alamat email yang benar." />;
}

export function InvitePage() {
  const [params] = useSearchParams();
  const token = params.get('demo');
  const demo = useSession(state => state.profile?.demo === true);
  if (token) return demo ? <DemoInvite token={token} /> : <InvalidInvite />;
  if (params.get('status') === 'tidak-berlaku') return <InvalidInvite />;
  const admin = demo && params.get('peran') === 'admin';
  const preview = demo && (params.get('contoh') === '1' || admin);
  const description = admin ? 'Dewi, kamu diundang sebagai admin. Masuk dengan email undangan untuk bergabung.'
    : preview ? 'Sari, kamu diundang sebagai pekerja. Gunakan email yang menerima undangan untuk melihat tugas dan melaporkan kendala.'
    : 'Gunakan email yang menerima undangan. Setelah masuk, masukkan kode undangan dari pemilik untuk bergabung.';
  return <AccountFrame screen={admin ? 'admin' : 'invite'} title={preview ? 'Undangan Dapur Bu Rina' : 'Terima undangan'} description={description}>
    <ActionLink to="/akun?undangan=1"><span>{admin || !preview ? 'Terima undangan' : 'Terima undangan pekerja'}</span><img src={arrow} alt="" /></ActionLink>
    {!preview && <ActionLink variant="outline" to="/daftar?undangan=1">Buat akun</ActionLink>}
    {demo && !admin && <ActionLink variant="outline" to={preview ? '/undangan?peran=admin' : '/undangan?contoh=1'}>{preview ? 'Pratinjau undangan admin' : 'Pratinjau undangan pekerja'}</ActionLink>}
    <ActionLink variant="outline" to="/undangan?status=tidak-berlaku">Undangan tidak bisa dibuka?</ActionLink>
  </AccountFrame>;
}
