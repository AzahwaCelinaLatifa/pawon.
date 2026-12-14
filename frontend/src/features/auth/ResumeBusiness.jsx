import mark from '../../assets/imgSimbolP.svg';
import wordmark from '../../assets/imgTulisanPawon.svg';
import './splash.css';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { businessApi, businessKey } from '../../services/businessApi.js';
import { useSession } from '../../stores/session.js';

export function ResumeBusiness({children}) {
  const client = useQueryClient();
  const [id] = useState(() => /^\/(usaha|keluar)(\/|$)/.test(window.location.pathname) && sessionStorage.getItem('pawon.activeBusiness'));
  const [status,setStatus] = useState(id ? 'loading' : 'ready');
  useEffect(() => {
    if (!id) return;
    let active = true;
    businessApi('/businesses/' + encodeURIComponent(id)).then(business => {
      if (!active) return;
      client.setQueryData(businessKey(id), business);
      useSession.getState().enter(business);
      setStatus('ready');
    }).catch(error => {
      if (!active) return;
      if ([401,403].includes(error.status)) {
        useSession.getState().end();
        client.clear();
        window.location.replace('/akun');
      } else setStatus('failed');
    });
    return () => { active = false; };
  },[id,client]);
  if (status === 'loading') return (
    <main className="splash" role="status">
      <span className="brand"><img className="brand-mark" src={mark} alt="" /><img className="brand-wordmark" src={wordmark} alt="PAWON" /></span>
      <p>Dapur tertata, usaha berdaya.</p>
      <span className="sr-only">Memeriksa akses ruang usaha…</span>
    </main>
  );
  if (status === 'failed') return <main className="auth-panel"><p role="alert">Ruang usaha belum dapat dimuat.</p>
    <button className="action action--primary" onClick={() => window.location.reload()}>Coba lagi</button>
    <a href="/akun">Kembali ke akun</a></main>;
  return children;
}
