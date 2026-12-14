import { BrandLink } from '../../components/ui/PublicControls.jsx';
import { ChoiceField } from '../../components/ui/ChoiceField.jsx';
import back from '../../assets/arrow-back.svg';
import { rupiah } from './calculations.js';
import './wizard.css';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Picker, BusinessRow } from '../auth/Picker.jsx';
import { demoProfiles, useSession } from '../../stores/session.js';
import { useWorkspace, useWorkspaceUpdate } from './useWorkspace.js';

const setupSchema = z.object({
  name: z.string().trim().min(1, 'Masukkan nama usaha.'),
  orderType: z.string().min(1, 'Pilih jenis pesanan.'),
  owner: z.string().optional(),
  firstMenu: z.string().trim().max(240),
  mode: z.enum(['solo', 'team']),
  dashboardMode: z.enum(['simple', 'full']),
  opens: z.string().min(1),
  closes: z.string().min(1),
  equipment: z.string(),
  workers: z.coerce.number().int().positive('Masukkan jumlah orang.'),
  portions: z.coerce.number().int().positive('Masukkan kapasitas per hari.'),
  dailyReserve: z.coerce.number().int().nonnegative(),
  dailyCutoff: z.string(),
  cash: z.coerce.number().min(0, 'Modal minimal Rp0.'),
});

export function DemoPicker() {
  const select = useSession((state) => state.select);
  const navigate = useNavigate();
  function choose(role) {
    select(role);
    navigate('/usaha');
  }
  const descriptions = { owner:'Kelola usaha dan keputusan dapur', admin:'Kelola operasional dan pesanan', worker:'Lihat jadwal dan tugas dapur' };
  return <Picker demo description="Coba tampilan tiap peran.">
    <div className="picker-list">
      {demoProfiles.map(([role, profile]) => <BusinessRow key={role} name={profile.name} role={profile.label}
        business={descriptions[role]} onClick={() => choose(role)} />)}
    </div>
    <p>Peran akun ditentukan oleh pemilik atau undangan.</p>
  </Picker>;
}

const headings = [
  ['Kenali usaha Anda','Profil usaha'],
  ['Siapkan dapur bersama','Waktu dan alat'],
  ['Menu dan modal awal','Data awal'],
  ['Periksa data usaha','Mode Tim'],
];

function SetupForm({ setup, firstMenu }) {
  const businessId = useSession(state => state.profile?.businessId);
  const [params] = useSearchParams();
  const override = ['solo','team'].includes(params.get('mode')) && setup.portions ? params.get('mode') : null;
  const draftKey = businessId ? 'pawon.setup.' + businessId : 'pawon.demo.setup-draft';
  const [saved] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(draftKey)); } catch { return null; }
  });
  const [current,setCurrent] = useState(override ? 1 : saved?.step >= 0 && saved.step <= 3 ? saved.step : 0);
  const [solo,setSolo] = useState((override || saved?.values?.mode || setup.mode) === 'solo');
  const update = useWorkspaceUpdate();
  const navigate = useNavigate();
  const {register,handleSubmit,trigger,getValues,setValue,watch,formState:{errors}} = useForm({
    resolver:zodResolver(setupSchema),
    defaultValues:{dashboardMode:'simple', dailyReserve:0,dailyCutoff:'',firstMenu,...setup,...saved?.values,
      mode:solo ? 'solo' : 'team',workers:solo ? 1 : saved?.values?.workers || setup.workers},
  });
  useEffect(() => {
    const persist = values => sessionStorage.setItem(draftKey,JSON.stringify({values,step:current}));
    persist(getValues());
    const subscription = watch(persist);
    return () => subscription.unsubscribe();
  },[current,watch,getValues,draftKey]);
  const values = getValues();
  const hours = [values.opens,values.closes].map(t => t?.replace(':','.')).join('–');
  const caption = solo && current ? 'Mode Mandiri' : headings[current][1];
  const title = solo && current === 1 ? 'Siapkan dapur sendiri' : headings[current][0];
  const move = step => { setCurrent(step); window.scrollTo(0,0); };
  async function choose(mode) {
    if (!await trigger(['name','orderType'])) return;
    setSolo(mode === 'solo');
    setValue('mode',mode);
    if (mode === 'solo') setValue('workers',1);
    move(1);
  }
  async function proceed() {
    const fields = current === 1 ? ['opens','closes','equipment','workers','portions','dailyReserve','dailyCutoff'] : ['firstMenu','cash'];
    if (await trigger(fields)) move(current + 1);
  }
  function finish(alternate) {
    if (solo) setValue('dashboardMode',alternate ? 'full' : 'simple');
    handleSubmit(data => update.command('setup', data, workspace => ({...workspace,setup:data}), {
      onSuccess:() => {
        sessionStorage.removeItem(draftKey);
        navigate(alternate && !solo ? '/usaha/anggota' : '/usaha',{replace:true});
      },
    }), issues => {
      move(issues.name || issues.orderType ? 0 : issues.cash || issues.firstMenu ? 2 : 1);
    })();
  }
  function field(name,label,type = 'text') {
    return <label className="wizard-field">{label}
      <input type={type} {...register(name)} />
      {errors[name] && <span role="alert">{errors[name].message}</span>}
    </label>;
  }
  return <main className="wizard">
    <aside><BrandLink /><button onClick={() => move(0)}>Profil usaha</button></aside>
    <section>
      <header><button type="button" aria-label="Kembali" onClick={() => current ? move(current - 1) : navigate('/usaha/pengaturan')}>
        <img src={back} alt="" /></button><BrandLink /></header>
      <form key={current} onSubmit={e => e.preventDefault()} noValidate>
        <h1>{title}</h1><p>{'Langkah ' + (current + 1) + ' dari 4 · ' + caption}</p>
        {current === 0 && <>
          {field('name','Nama usaha')}
          <ChoiceField className="wizard-choice" label="Jenis pesanan" name="orderType" options={[
            { value:'Harian dan acara', label:'Harian dan acara' },
            { value:'Harian', label:'Harian' },
            { value:'Acara', label:'Acara' },
          ]} registration={register('orderType')} defaultValue={values.orderType} error={errors.orderType?.message} />
          <div className="wizard-hint"><b>Siapa yang mengelola dapur?</b>Pilihan ini bisa diubah nanti.</div>
          <button onClick={() => choose('solo')} type="button">Saya bekerja sendiri</button>
          <button onClick={() => choose('team')} type="button" className="secondary">Saya dibantu tim</button>
        </>}
        {current === 1 && <>
          <div className="wizard-field">{solo ? 'Jam yang tersedia' : 'Jam kerja'}
            <div className="wizard-time"><input aria-label="Jam mulai kerja" type="time" {...register('opens')} />–
              <input aria-label="Jam selesai kerja" type="time" {...register('closes')} /></div>
            {(errors.opens || errors.closes) && <span role="alert">Lengkapi jam kerja.</span>}
          </div>
          {field('equipment','Peralatan')}
          {solo ? <p className="wizard-hint">Sisihkan waktu untuk belanja, memasak, mengemas dan mengantar.</p> : field('workers','Orang yang tersedia','number')}
          <details open={!setup.portions || Boolean(errors.portions || errors.dailyReserve)}>
            <summary>Kapasitas dan pesanan harian</summary>
            {field('portions','Kapasitas harian (porsi)','number')}
            {field('dailyReserve','Cadangan pesanan harian (porsi)','number')}
            {field('dailyCutoff','Jam tutup pesanan harian (WIB)','time')}
            {!solo && <ChoiceField className="wizard-choice" label="Tampilan beranda" name="dashboardMode" options={[
              { value:'simple', label:'Sederhana' },
              { value:'full', label:'Lengkap' },
            ]} registration={register('dashboardMode')} defaultValue={values.dashboardMode} error={errors.dashboardMode?.message} />}
          </details>
          <button onClick={proceed} type="button">Lanjutkan</button>
        </>}
        {current === 2 && <>
          {field('firstMenu','Menu pertama')}
          {field('cash','Kas yang tersedia','number')}
          <button type="button" onClick={proceed}>Periksa data usaha</button>
        </>}
        {current === 3 && <>
          <div className="wizard-summary"><strong>{values.name}</strong>
            <p>{solo ? 'Dikelola sendiri pukul ' + hours + '.' : [Number(values.workers) === 3 ? 'Tiga orang' : values.workers + ' orang',values.equipment === '2 kompor dan 1 meja kemas' ? 'Dua kompor' : values.equipment,hours].filter(Boolean).join(' · ')}</p>
          </div>
          {!solo && <div className="wizard-value"><b>Menu</b>{values.firstMenu || '—'}</div>}
          <div className="wizard-value"><b>Kas awal</b>{rupiah(Number(values.cash)).replace(/\s/g,'')}</div>
          {update.error && <p role="alert">{update.error.message}</p>}
          <button type="button" disabled={update.isPending} onClick={() => finish(false)}>{solo ? 'Mulai dengan tampilan sederhana' : 'Mulai kelola usaha'}</button>
          <button type="button" disabled={update.isPending} className="secondary" onClick={() => finish(true)}>{solo ? 'Gunakan tampilan lengkap' : 'Undang anggota'}</button>
        </>}
      </form>
    </section>
  </main>;
}

export function Setup() {
  const profile = useSession(state => state.profile);
  const workspace = useWorkspace();
  if (!profile?.permissions.includes('settings')) return <Navigate to="/usaha" replace />;
  if (workspace.isError) return <p role="alert">Data usaha gagal dimuat. <Link className="action action--outline" to="/akun">Kembali ke akun</Link></p>;
  if (!workspace.data) return <p role="status">Memuat pengaturan usaha…</p>;
  return <SetupForm setup={workspace.data.setup} firstMenu={workspace.data.menus[0]?.name ?? ''} />;
}





