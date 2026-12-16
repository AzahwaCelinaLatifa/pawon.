import { useEffect, useState } from 'react';
import { businessApi } from '../../services/businessApi.js';
import { prepareProof } from './prepareProof.js';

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
    if (method==='DELETE' && !window.confirm('Hapus bukti pembayaran ini permanen?')) return;
    if (method==='PUT' && !window.confirm('Ganti bukti pembayaran yang tersimpan?')) return;
    setBusy(true);
    setMessage('');
    setUrl('');
    try {
      const result = await businessApi(path,file ? await prepareProof(file) : undefined,method);
      if (method==='GET') setUrl(result.url);
      else setMessage(method==='DELETE'?'Bukti dihapus.':'Bukti tersimpan.');
    } catch (error) {setMessage(error.message);}
    finally {setBusy(false);}
  }
  return <details onToggle={e=>{if(!e.currentTarget.open)setUrl('');}}>
    <summary>Bukti pembayaran</summary>
    <fieldset disabled={busy} className="workspace-form">
      <div className="workspace-actions">
        <button type="button" className="action action--soft" onClick={()=>submit('GET')}>Lihat bukti</button>
        <label className="action action--outline" style={{ cursor: 'pointer' }}>Unggah bukti<input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file = e.target.files[0];
          if (file) submit('POST',file);
          e.target.value='';
        }} /></label>
        {profile.role==='owner' && <>
          <label className="action action--outline" style={{ cursor: 'pointer' }}>Ganti bukti<input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={e=>{
            const file=e.target.files[0];
            if (file) submit('PUT',file);
            e.target.value='';
          }} /></label>
          <button type="button" className="action action--rust" onClick={()=>submit('DELETE')}>Hapus bukti</button>
        </>}
      </div>
      <span className="form-hint">Format gambar JPG, PNG, atau WebP maksimal 1 MB.</span>
      {url && <img alt="Bukti pembayaran" referrerPolicy="no-referrer" src={url} style={{ maxWidth: '100%', borderRadius: 12 }}/>}
      {message && <p role="status">{message}</p>}
    </fieldset>
  </details>;
}
