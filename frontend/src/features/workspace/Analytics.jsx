import { FeatureStory } from './FeatureStory.jsx';
import { useState } from 'react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { dateInJakarta } from '../../services/workspace.js';
import { rupiah } from './calculations.js';
import { financialSummary } from './financialSummary.js';
import { useWorkspace } from './useWorkspace.js';

export default function Analytics() {
  const { data, isError } = useWorkspace();
  const today = dateInJakarta();
  const [from, setFrom] = useState(today.slice(0, 7) + '-01');
  const [to, setTo] = useState(today);
  if (!data) return <p role="status">{isError ? 'Analisis gagal dimuat.' : 'Memuat analisis…'}</p>;
  const valid = from && to && from <= to;
  const totals = valid && financialSummary(data, from, to);
  return <><h1>Analisis usaha</h1>
    <div className="workspace-card workspace-grid">
      <label className="form-field">Mulai tanggal<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
      <label className="form-field">Sampai tanggal<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
    </div>
    {!valid ? <p role="alert">Periksa rentang tanggal.</p> : <>
      <section className="workspace-card cash-summary"><h2>Arus kas</h2><p>Semua batang memakai skala yang sama.</p>{[['Kas masuk', totals.income], ['Kas keluar', totals.expense], ['Arus kas bersih', totals.net], ['Nilai pesanan terkonfirmasi', totals.invoiceTotal], ['Piutang pesanan periode ini', totals.receivables]].map(([label, amount]) => (
          <div key={label}>
            <span>{label}</span><strong>{rupiah(amount)}</strong>
            <progress aria-label={label} value={Math.abs(amount)} max={Math.max(1, totals.income, totals.expense, totals.invoiceTotal, totals.receivables)} />
          </div>
        ))}</section>
      <section className="workspace-card"><h2>Arus kas harian</h2>
        {totals.timeline.length ? <><ResponsiveContainer width="100%" height={250}>
          <BarChart data={totals.timeline}><XAxis dataKey="date" /><YAxis width={62} /><Tooltip formatter={(value) => rupiah(value)} /><Legend />
            <Bar name="Kas masuk" dataKey="masuk" fill="#3b5c3d" isAnimationActive={false} /><Bar name="Kas keluar" dataKey="keluar" fill="#a55734" isAnimationActive={false} />
          </BarChart></ResponsiveContainer>
          <details><summary>Rincian per tanggal</summary>{totals.timeline.map((day) => <p key={day.date}>{day.date} · Masuk {rupiah(day.masuk)} · Keluar {rupiah(day.keluar)}</p>)}</details></> : <p>Belum ada transaksi pada periode ini.</p>}
      </section>
      <section className="workspace-card"><h2>Menu terlaris</h2>{totals.menus.length ? totals.menus.map((menu) => <p key={menu.id}>{menu.name} · {menu.portions} porsi</p>) : <p>Belum ada pesanan terkonfirmasi pada periode ini.</p>}</section>
      <FeatureStory topic="analytics" />
    </>}
  </>;
}
