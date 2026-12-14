import { useChallenge } from './Challenge.jsx';
import { useEffect, useState } from 'react';
import { accessArt } from './AccessArt.js';
import { Heritage } from './Heritage.jsx';
import { AccountFrame } from './AccountFrame.jsx';
import { authClient, authError, callbackUrl } from '../../services/auth.js';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../stores/session.js';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { loginSchema, registrationSchema } from './schemas.js';
import { ActionLink, BrandLink } from '../../components/ui/PublicControls.jsx';
import loginArt from '../../assets/page2/masuk-mobile.webp';
import loginArtWide from '../../assets/page2/masuk-desktop.webp';
import registerArt from '../../assets/page2/daftar-mobile.webp';
import registerArtWide from '../../assets/page2/daftar-desktop.webp';
import overviewArt from '../../assets/page2/landing-mobile.webp';
import overviewArtWide from '../../assets/page2/landing-desktop.webp';
import ownerArt from '../../assets/page2/pemilik-mobile.webp';
import ownerArtWide from '../../assets/page2/pemilik-desktop.webp';
import passwordArt from '../../assets/page2/sandi-mobile.webp';
import passwordArtWide from '../../assets/page2/sandi-desktop.webp';
import arrow from '../../assets/arrow-light.svg';

const forms = {
  login: {
    schema: loginSchema,
    title: 'Selamat datang kembali.',
    description: 'Masuk untuk melanjutkan aktivitas dapurmu.',
    photos: [
      { mobile:loginArt, wide:loginArtWide },
      { mobile:overviewArt, wide:overviewArtWide },
      { mobile:passwordArt, wide:passwordArtWide },
    ],
    button: 'Masuk',
  },
  register: {
    schema: registrationSchema,
    title: 'Mulai usaha dapurmu.',
    description: 'Buat akun pemilik untuk menata usaha katering.',
    photos: [
      { mobile:registerArt, wide:registerArtWide },
      { mobile:ownerArt, wide:ownerArtWide },
      { mobile:overviewArt, wide:overviewArtWide },
    ],
    button: 'Buat akun',
  },
};

function AuthPhotoSlider({ photos, activePhoto, setActivePhoto }) {
  return <div className="auth-photo-slider" aria-label="Foto PAWON">
    {photos.map((photo, index) => <picture key={photo.mobile}
      className={'auth-photo-slide' + (index === activePhoto ? ' is-active' : '')} aria-hidden={index !== activePhoto}>
      <source media="(min-width: 1024px)" srcSet={photo.wide} />
      <img className="auth-image" src={photo.mobile} alt="" />
    </picture>)}
    <div className="auth-photo-indicators" role="group" aria-label="Pilih foto">
      {photos.map((photo, index) => <button key={photo.mobile} type="button" aria-label={'Foto ' + (index + 1)}
        aria-pressed={index === activePhoto} onClick={() => setActivePhoto(index)} />)}
    </div>
  </div>;
}

function Field({ name, label, error, ...input }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input {...input} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? name + '-error' : undefined} />
      {error && <p id={name + '-error'} className="form-error" role="alert">{error.message}</p>}
    </div>
  );
}

export function AuthPage({ mode }) {
  const [params] = useSearchParams();
  const joining = params.get('undangan') === '1';
  const form = joining && mode === 'register'
    ? { ...forms.register, title:'Buat akun untuk bergabung.', description:'Gunakan email yang menerima undangan dari pemilik usaha.' }
    : forms[mode];
  const mobile = accessArt[mode];
  const desktop = accessArt[mode+'Wide'];
  const client = useQueryClient();
  const navigate = useNavigate();
  const challenge = useChallenge();
  const [notice, setNotice] = useState('');
  const [activePhoto, setActivePhoto] = useState(0);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(form.schema) });
  const isRegistration = mode === 'register';
  const photoCount = form.photos.length;
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActivePhoto((current) => (current + 1) % photoCount), 4500);
    return () => window.clearInterval(timer);
  }, [photoCount]);

  useEffect(() => {
    const session = useSession.getState();
    if (session.profile?.demo) {
      session.end();
      client.clear();
    }
  }, [client]);

  async function submit(values) {
    if (challenge.blocked) return;
    setNotice('');
    try {
      const auth = await authClient();
      const credentials = { email: values.email, password: values.password };
      const response = isRegistration
        ? await auth.signUp({ ...credentials, options: { captchaToken:challenge.token, emailRedirectTo: callbackUrl(joining ? 'pendaftaran-tim' : 'pendaftaran'), data: { name: values.name } } })
        : await auth.signInWithPassword({...credentials,options:{captchaToken:challenge.token}});
      if (response.error) throw response.error;
      if (response.data.session) {
        useSession.getState().end();
        client.clear();
        navigate(joining ? '/akun?undangan=1' : '/akun');
      }
      else if (isRegistration) setNotice(values.email);
    } catch (error) {
      setError('root', { message: authError(error) });
    } finally {
      challenge.reset();
    }
  }

  if (notice) {
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
    return <AccountFrame screen="sent" title="Konfirmasi akunmu" back={false}
      description={<>Periksa email di <strong className="break-all">{notice}</strong> dan klik tautan konfirmasi.</>}>
      <p>{local
        ? 'PAWON masih berjalan di laptop ini. Buka email di browser yang sama. Jika sudah mengonfirmasi lewat HP dan halaman tidak terbuka, kembali ke laptop ini untuk masuk.'
        : 'Buka tautan di browser yang dipakai untuk mendaftar. Jika sudah mengonfirmasi di perangkat lain, masuk di sini.'}</p>
      <ActionLink to={joining ? '/masuk?undangan=1' : '/masuk'}>Masuk setelah konfirmasi</ActionLink>
      <button type="button" className="action account-return" onClick={() => setNotice('')}>Perbaiki alamat email</button>
    </AccountFrame>;
  }

  return (
    <main className={isRegistration ? "auth auth--register" : "auth auth--login"}>
      <div className="access-backdrop" aria-hidden="true">
        <div className="account-pattern"><Heritage parts={desktop.tiles} /></div>
      </div>
      <header className="auth-banner">
        <div><BrandLink artwork={mobile} /></div>
        <AuthPhotoSlider photos={form.photos} activePhoto={activePhoto} setActivePhoto={setActivePhoto} />
      </header>
      <section className="auth-panel">
        <div className="access-watermark" aria-hidden="true">
          <div><Heritage parts={mobile.watermark} /></div>
          <div><Heritage parts={desktop.watermark} /></div>
        </div>
        <div className="auth-desktop-brand"><BrandLink artwork={desktop} /></div>
        <h1>{form.title}</h1>
        <p className="auth-description">{form.description}</p>
        <form noValidate onSubmit={handleSubmit(submit)}>
          {isRegistration && <Field label="Nama lengkap" placeholder={joining ? "Nama lengkap" : "Nama pemilik usaha"} autoComplete="name" error={errors.name} {...register('name')} />}
          <Field label="Email" type="email" autoComplete="email" placeholder="nama@contoh.id" error={errors.email} {...register('email')} />
          <Field label="Kata sandi" type="password" autoComplete={isRegistration ? 'new-password' : 'current-password'} placeholder="Masukkan kata sandi" error={errors.password} {...register('password')} />
          {!isRegistration && <Link className="password-link" to="/lupa-kata-sandi">Lupa kata sandi?</Link>}
          {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
          {challenge.widget}
          <button disabled={isSubmitting || challenge.blocked} type="submit" className="action action--primary">{form.button}<img alt="" src={arrow} /></button>
        </form>
        <nav className="auth-links" aria-label="Pilihan akses akun">
          {!isRegistration && <ActionLink variant="outline" to="/undangan">{'Gabung dengan undangan'}</ActionLink>}
          <ActionLink variant="outline" to={(isRegistration ? '/masuk' : '/daftar') + (joining ? '?undangan=1' : '')}>{isRegistration ? 'Sudah punya akun?  Masuk' : joining ? 'Belum punya akun?  Buat akun' : 'Pemilik baru?  Daftar usaha'}</ActionLink>
          {!isRegistration && <Link className="action action--soft demo-entry" to="/demo">Jelajahi mode demo</Link>}
        </nav>
      </section>
    </main>
  );
}





