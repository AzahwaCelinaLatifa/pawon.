import { useEffect, useState } from 'react';
import { businessApi } from '../../services/businessApi.js';

export function PaymentProof({profile,paymentId}) {
  const [url,setUrl] = useState('');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const path = '/businesses/'+profile.businessId+'/media/proof/'+encodeURIComponent(paymentId);
  useEffect(()=>{
    if (!url) return;
    const timer = setTimeout(()=>setUrl(''),55000);
    return ()=>clearTimeout(timer);
  },[url]);
  async function submit(method,file) {
    if (method==='DELETE' && !window.confirm('Hapus bukti pembayaran ini secara permanen?')) return;
    if (method==='PUT' && !window.confirm('Ganti berkas bukti yang tersimpan?')) return;
    setBusy(true);
    setMessage('');
    setUrl('');
    try {
      const result = await businessApi(path,file,method);
      if (method==='GET') setUrl(result.url);
      else setMessage(method==='DELETE'?'Bukti dihapus.':'Bukti tersimpan.');
    } catch (error) {setMessage(error.message);}
    finally {setBusy(false);}
  }
  return <details onToggle={e=>{if(!e.currentTarget.open)setUrl('');}}>
    <summary>Bukti pembayaran</summary>
    <fieldset disabled={busy} className="workspace-form">
      <button type="button" onClick={()=>submit('GET')}>Lihat bukti</button>
      {url && <img alt="Bukti pembayaran" referrerPolicy="no-referrer" src={url}/>}
      <label>Unggah bukti<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
        const file = e.target.files[0];
        if (file) submit('POST',file);
        e.target.value='';
      }} /></label>
      {profile.role==='owner' && <>
        <label>Ganti bukti<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file=e.target.files[0];
          if (file) submit('PUT',file);
          e.target.value='';
        }} /></label>
        <button type="button" onClick={()=>submit('DELETE')}>Hapus bukti</button>
      </>}
      <p role="status">{message}</p>
    </fieldset>
  </details>;
}
