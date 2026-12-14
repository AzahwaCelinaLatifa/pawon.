import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ActionLink, BrandLink } from '../../components/ui/PublicControls.jsx';
import { authClient, authError } from '../../services/auth.js';
import { BusinessPicker } from './BusinessPicker.jsx';
import { AccountFrame } from './AccountFrame.jsx';
import { Picker } from './Picker.jsx';
import { useSession } from '../../stores/session.js';
import { useQueryClient } from '@tanstack/react-query';

export function VerifyAccount() {
  const client = useQueryClient();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        if (!params.get('code')) throw new Error();
        const auth = await authClient();
        const { error } = await auth.exchangeCodeForSession(params.get('code'));
        if (error) throw error;
        if (active) {
          useSession.getState().end();
          client.clear();
          const flow = params.get('alur');
          navigate(flow === 'pemulihan' ? '/akun/sandi' : flow === 'pendaftaran-tim' ? '/akun?undangan=1' : '/akun', { replace: true });
        }
      } catch {
        if (active) setError(['pendaftaran','pendaftaran-tim'].includes(params.get('alur'))
          ? 'Tidak bisa masuk otomatis. Jika email sudah dikonfirmasi, masuk dengan email dan kata sandi pendaftaran.'
          : 'Tautan tidak dapat diverifikasi. Gunakan tautan terbaru di browser yang sama dengan tempat kamu meminta pemulihan.');
      }
    }
    verify();
    return () => { active = false; };
  }, [params, navigate, client]);
  return <main className="auth-panel"><BrandLink /><h1>Verifikasi akun</h1><p role="status">{error || 'Memeriksa tautan…'}</p>{error && <ActionLink to="/masuk">Ke halaman masuk</ActionLink>}</main>;
}

export function AccountSession({ reset = false }) {
  const client = useQueryClient();
  const [params] = useSearchParams();
  const joining = !reset && params.get('undangan') === '1';
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [updated, setUpdated] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    authClient().then((auth) => auth.getUser()).then(({ data }) => {
      if (!active) return;
      if (data.user) setUser(data.user);
      else navigate(joining ? '/masuk?undangan=1' : '/masuk', { replace: true });
    }).catch(() => { if (active) navigate('/masuk', { replace: true }); });
    return () => { active = false; };
  }, [navigate, joining]);
  async function changePassword(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = values.get('password');
    if (password !== values.get('confirm')) {
      setMessage('Kedua kata sandi harus sama.');
      event.currentTarget.elements.confirm.focus();
      return;
    }
    setMessage('');
    setSaving(true);
    try {
      const auth = await authClient();
      const { error } = await auth.updateUser({ password });
      if (error) throw error;
      setUpdated(true);
      await signOut();
    } catch (error) { setMessage(authError(error)); }
    finally { setSaving(false); }
  }
  async function signOut() {
    try {
      const auth = await authClient();
      const { error } = await auth.signOut({ scope: 'local' });
      if (error) throw error;
      useSession.getState().end();
      client.clear();
      navigate('/masuk', { replace: true });
    } catch (error) { setMessage(authError(error)); }
  }
  if (user && !reset) return <Picker description={user.email}>
    <BusinessPicker user={user} joining={joining} />
    <div className="picker-actions">
      <Link className="picker-link" to="/akun/sandi">Atur kata sandi baru</Link>
      <button type="button" className="picker-link" onClick={signOut}>Keluar</button>
    </div>
    {message && <p role="alert">{message}</p>}
  </Picker>;
  if (!user) return <main className="auth-panel"><p role="status">Memeriksa akun…</p></main>;
  return <AccountFrame screen="reset" title="Buat kata sandi baru" description="Gunakan kata sandi yang belum pernah kamu pakai di akun ini." back={false}>
    {updated ? <>
      <p role="status">Kata sandi sudah disimpan.</p>
      <button type="button" className="action action--primary" onClick={signOut} disabled={saving}>Keluar untuk masuk kembali</button>
    </> : <form onSubmit={changePassword}>
      <div className="form-field">
        <label htmlFor="new-password">Kata sandi baru</label>
        <input id="new-password" name="password" type="password" minLength={8} required autoComplete="new-password" placeholder="Masukkan kata sandi" />
      </div>
      <div className="form-field">
        <label htmlFor="repeat-password">Ulangi kata sandi</label>
        <input id="repeat-password" name="confirm" type="password" minLength={8} required autoComplete="new-password" placeholder="Ketik ulang kata sandi" />
      </div>
      <button type="submit" className="action action--primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan dan masuk kembali'}</button>
    </form>}
    {message && <p role="alert">{message}</p>}
  </AccountFrame>;
}
