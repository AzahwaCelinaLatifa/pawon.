import { useEffect, useRef, useState } from 'react';

const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
let loading;
function loadWidget() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) loading = new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    function failed() {
      clearTimeout(timeout);
      script.onload=script.onerror=null;
      loading=null;
      script.remove();
      reject(new Error('CAPTCHA'));
    }
    // Jika jaringan menahan skrip, percobaan berikutnya harus membuat permintaan baru.
    const timeout=setTimeout(failed,15000);
    script.onload=()=>{
      if (!window.turnstile) return failed();
      clearTimeout(timeout);
      resolve(window.turnstile);
    };
    script.onerror=failed;
    document.head.append(script);
  });
  return loading;
}

export function useChallenge() {
  const [token,setToken]=useState('');
  const [attempt,setAttempt]=useState(0);
  function reset() {
    setToken('');
    setAttempt(number=>number+1);
  }
  return {token:token || undefined,blocked:Boolean(sitekey && !token),reset,
    widget:sitekey ? <Challenge key={attempt} onToken={setToken} retry={reset}/> : null};
}

function Challenge({onToken,retry}) {
  const ref=useRef(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let live=true, id;
    function fail() {
      clearTimeout(timer);
      if (live) {onToken('');setFailed(true);}
    }
    const timer=setTimeout(fail,30000);
    loadWidget().then(api=>{
      if (!live) return;
      id=api.render(ref.current,{sitekey,size:'flexible',
        callback:value=>{clearTimeout(timer);if(live){setFailed(false);onToken(value);}},
        'expired-callback':fail,'timeout-callback':fail,'error-callback':fail});
    }).catch(fail);
    return ()=>{live=false;clearTimeout(timer);if(id!=null)window.turnstile?.remove(id);};
  },[onToken]);
  return <div><div ref={ref}/>{failed && <>
    <p className="form-error" role="status">Verifikasi belum selesai. Coba lagi atau gunakan jaringan lain.</p>
    <button type="button" onClick={retry}>Ulangi verifikasi keamanan</button>
  </>}</div>;
}
