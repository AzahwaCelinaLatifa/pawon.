import {useState} from 'react';
import {Link} from 'react-router';
import {closeCosts,variance,workingCapital} from './economics.js';
import {CostInputs} from './CheckPanel.jsx';
import {rupiah} from './calculations.js';
import {useWorkspaceUpdate} from './useWorkspace.js';
import {dailyActions} from './dailyActions.js';
import {useSession} from '../../stores/session.js';

export function CapitalSummary({data}) {
  const cash=workingCapital(data);
  return <section className="workspace-card workspace-form">
    <h2>Modal kerja</h2>
    <dl><div><dt>Kas tersedia</dt><dd>{cash.balance==null?'Belum diisi':rupiah(cash.balance)}</dd></div>
      <div><dt>Alokasi produksi</dt><dd>{rupiah(cash.reserved)}</dd></div>
      <div><dt>Utang bahan dan pengeluaran terjadwal</dt><dd>{rupiah(cash.credit+cash.commitments)}</dd></div>
      <div><dt>Dana bebas</dt><dd>{cash.free==null?'Belum diketahui':rupiah(cash.free)}</dd></div>
    </dl>
    {cash.free<0&&<p role="status">Kas kurang {rupiah(-cash.free)}. Periksa tagihan sebelum menerima pesanan baru.</p>}
    <Link className="action action--soft" to="/usaha/harga">Hitung harga jual</Link>
  </section>;
}

function ActualCosts({order,linked}) {
  const update=useWorkspaceUpdate();
  const [costs,setCosts]=useState(order.actual?.costs??{});
  return <form className="workspace-form" onSubmit={event=>{
    event.preventDefault();
    update.command('actual',{id:order.id,costs},current=>closeCosts(current,order.id,costs));
  }}>
    <p>Masukkan total aktual selain bahan, termasuk biaya terkait {rupiah(linked)} yang sudah dicatat. Isi 0 jika tidak ada. Ini tidak menambah transaksi kas.</p>
    <CostInputs values={costs} change={(key,value)=>setCosts({...costs,[key]:value})}/>
    <button className="action action--primary" disabled={update.isPending}>Simpan biaya aktual</button>
    {update.isSuccess&&<p role="status">Biaya aktual disimpan.</p>}
    {update.error&&<p role="alert">{update.error.message}</p>}
  </form>;
}

export function Insights({data,from,to,today}) {
  const profile=useSession(s=>s.profile);
  const prices=dailyActions(data,profile,today).filter(item=>item.id.startsWith('price-'));
  const orders=data.orders.filter(o=>o.due>=from&&o.due<=to&&['Dikonfirmasi','Dibatalkan'].includes(o.status));
  const results=orders.map(order=>({order,report:variance(order),linked:data.payments.filter(p=>p.expenseFor===order.id&&p.due<=today).reduce((s,p)=>s+p.amount,0)}));
  const delivered=results.filter(r=>r.order.fulfillment?.stage==='Diserahkan');
  const closed=delivered.filter(r=>r.report?.final);
  return <div className="check-layout">
    {/* Arus kas (elemen setelah bagian ini) memakai dua baris, agar kartu di bawah bisa naik */}
    <style>{'@media (min-width: 960px) { .check-layout:has(.cost-review) + * { grid-row: span 2; align-self: start; } }'}</style>
    <section className="workspace-card cost-review"><h2>Keuntungan per pesanan</h2>
      <p>Pendapatan dihitung saat diserahkan, termasuk piutang.</p>
      <strong>Pendapatan {rupiah(delivered.reduce((s,r)=>s+r.order.invoice,0))}</strong>
      <p>{closed.length?'Laba aktual '+rupiah(closed.reduce((s,r)=>s+r.report.profit,0))+' dari '+closed.length+' pesanan.':'Belum ada laba final.'} {delivered.length-closed.length} belum lengkap.</p>
      {results.map(({order,report,linked})=>order.status==='Dibatalkan'?
        linked>0&&<p key={order.id}>{order.name} dibatalkan · pengeluaran terkait {rupiah(linked)}. Periksa biaya yang bisa dipulihkan.</p>:
        <details key={order.id}><summary>{order.name} · {report?.final?'Laba '+rupiah(report.profit):'Belum final'}</summary>
          <p>Estimasi laba {report?rupiah(report.estimated):'belum lengkap'} · {order.due}</p>
          {report?.final&&<b>Selisih laba {rupiah(report.delta)}</b>}
          {report?.changes.map((c,i)=><p key={i}>{c.label} · biaya {c.delta>0?'naik':'turun'} {rupiah(Math.abs(c.delta))}</p>)}
          {order.fulfillment?.stage==='Diserahkan'?<>
            {!report?.final&&<p>Tanpa biaya dan harga bahan saat produksi, laba masih perkiraan.</p>}
            <ActualCosts order={order} linked={linked}/>
          </>:<Link to="/usaha/pengiriman">Periksa penyerahan</Link>}
        </details>)}
      <Link to="/usaha/keuangan">Periksa pembayaran dan pengeluaran</Link>
    </section>
    <div className="check-results">
      <CapitalSummary data={data}/>
      {prices.length>0&&<section className="home-block attention"><h2>Periksa laba dari harga jual</h2>
        {prices.map(p=><Link key={p.id} to={p.url}><span>{p.title}<small>{p.detail}</small></span>›</Link>)}
      </section>}
    </div>
  </div>;
}