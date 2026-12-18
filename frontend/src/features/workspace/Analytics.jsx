import {Insights} from './Insights.jsx';
import {useSearchParams} from 'react-router';
import { useState } from 'react';
import { BarChart, Bar, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Download } from 'lucide-react';
import { dateInJakarta } from '../../services/workspace.js';
import { rupiah } from './calculations.js';
import { financialSummary } from './financialSummary.js';
import { downloadFinancialSpreadsheet } from './exportSpreadsheet.js';
import { useWorkspace } from './useWorkspace.js';

// Dua kolom yang tingginya tidak saling mengikuti, sehingga tidak ada celah di tengah
const layoutStyles = `
.analytics-board { grid-column: 1 / -1; width: 100%; min-width: 0; container-type: inline-size; }
.analytics-columns { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.analytics-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.analytics-col > * { width: 100%; min-width: 0; margin: 0; }
.analytics-col .check-layout { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; align-items: stretch; margin: 0; }
.analytics-col .check-results { position: static; display: grid; gap: 16px; }
.analytics-col .check-layout .workspace-card { margin: 0; }
@container (min-width: 900px) {
  .analytics-columns { grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); }
}
`;

function formatCompactRupiah(value) {
  if (value === 0) return 'Rp0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return sign + 'Rp' + Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(abs);
}

function niceAxisLimit(value) {
  if (value <= 0) return 1000;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = magnitude / 2;
  return Math.ceil(value / step) * step;
}

export default function Analytics() {
  const { data, isError } = useWorkspace();
  const today = dateInJakarta();
  const [params]=useSearchParams();
  const selected=params.get('tanggal')||today;
  const [from,setFrom]=useState(selected.slice(0,7)+'-01');
  const [to,setTo]=useState(selected);
  const [cashView, setCashView] = useState('summary');
  const [exportNotice, setExportNotice] = useState('');
  if (!data) return <p role="status">{isError ? 'Analisis belum dimuat. Muat ulang halaman untuk mencoba lagi.' : 'Memuat analisis…'}</p>;
  const valid = from && to && from <= to;
  const totals = valid && financialSummary(data, from, to);
  const cashBars = totals ? [
    { label: 'Kas masuk', amount: totals.income, fill: '#3b5c3d' },
    { label: 'Kas keluar', amount: -totals.expense, fill: '#a55734' },
    { label: 'Arus kas bersih', amount: totals.net, fill: totals.net < 0 ? '#a55734' : '#b08a40' },
    { label: 'Nilai pesanan', amount: totals.invoiceTotal, fill: '#557a56' },
    { label: 'Piutang', amount: totals.receivables, fill: '#c6843c' },
  ] : [];
  const rawCashLimit = Math.max(1, ...cashBars.map(({ amount }) => Math.abs(amount)));
  const cashLimit = niceAxisLimit(rawCashLimit);
  const hasNegative = cashBars.some(({ amount }) => amount < 0);
  const summaryDomain = hasNegative ? [-cashLimit, cashLimit] : [0, cashLimit];
  const summaryTicks = hasNegative
    ? [-cashLimit, -cashLimit / 2, 0, cashLimit / 2, cashLimit]
    : [0, cashLimit / 2, cashLimit];
  const dailyLimit = totals ? niceAxisLimit(Math.max(1, ...totals.timeline.flatMap(({ masuk, keluar }) => [masuk, keluar]))) : 1;
  const hasCashValues = cashBars.some(({ amount }) => amount !== 0);
  const dailyChartHeight = totals ? Math.min(520, Math.max(240, totals.timeline.length * 44 + 64)) : 240;
  const dailyBarSize = totals ? Math.min(16, Math.max(7, 220 / Math.max(1, totals.timeline.length))) : 12;

  return <><h1>Analisis usaha</h1>
    <div className="workspace-card workspace-grid">
      <label className="form-field">Mulai tanggal<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
      <label className="form-field">Sampai tanggal<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
      <div className="analytics-export-box">
        <span><strong>Ekspor laporan periode</strong><small className="form-hint">Unduh ringkasan penjualan, tagihan, dan arus kas dalam spreadsheet.</small></span>
        <div className="workspace-actions">
          <button type="button" className="action action--primary" disabled={!valid} onClick={() => {
            const file = downloadFinancialSpreadsheet(data, 'xlsx', { from, to });
            setExportNotice(`Laporan ${file} siap diunduh.`);
          }}><Download size={16} aria-hidden="true" />Unduh Excel (.xlsx)</button>
          <button type="button" className="action action--outline" disabled={!valid} onClick={() => {
            const file = downloadFinancialSpreadsheet(data, 'csv', { from, to });
            setExportNotice(`Laporan ${file} siap diunduh.`);
          }}>Unduh CSV</button>
        </div>
        {exportNotice && <p className="form-hint" role="status">{exportNotice}</p>}
      </div>
    </div>
    {!valid ? <p role="alert">Periksa rentang tanggal.</p> : <div className="analytics-board">
      <style>{layoutStyles}</style>
      <div className="analytics-columns">
        <div className="analytics-col">
          <div><Insights data={data} from={from} to={to} today={today}/></div>
          <section className="workspace-card cash-summary"><h2>Dari omzet ke laba</h2><p>Perkiraan memakai biaya saat konfirmasi.</p>
            {[
              ['Omzet', totals.invoiceTotal],
              ['Perkiraan biaya', totals.estimatedOrderCount === totals.orderCount ? totals.estimatedCost : null],
              ['Perkiraan laba', totals.estimatedProfit],
              ['Laba dari harga jual (%)', totals.estimatedMargin == null ? null : totals.estimatedMargin.toFixed(1) + '%'],
            ].map(([label, amount]) => (
              <div key={label}>
                <span>{label}</span><strong>{amount == null ? 'Belum tersedia' : label === 'Laba dari harga jual (%)' ? amount : rupiah(amount)}</strong>
                {typeof amount === 'number' && <progress aria-label={label} value={Math.abs(amount)} max={Math.max(1, totals.invoiceTotal)} />}
              </div>
            ))}
            {totals.estimatedOrderCount < totals.orderCount && <p>Biaya belum lengkap. Laba dan persentase laba belum bisa dihitung.</p>}
            <p>Belum termasuk biaya aktual produksi. Arus kas dicatat terpisah dari laba.</p>
          </section>
        </div>
        <div className="analytics-col">
          <section className="workspace-card cash-chart" data-cash-view={cashView}>
            <header><h2>Arus kas</h2>
              <label className="cash-chart-filter">Tampilan
                <select aria-label="Tampilan arus kas" value={cashView} onChange={(event) => setCashView(event.target.value)}>
                  <option value="summary">Ringkasan</option><option value="daily">Per tanggal</option>
                </select>
              </label>
            </header>
            <p>Semua batang menggunakan skala yang sama.</p>
            {hasCashValues && <div className="cash-chart-pills">
              <span className="cash-chart-pill"><i style={{ background: '#3b5c3d' }} />Masuk<strong>{rupiah(totals.income)}</strong></span>
              <span className="cash-chart-pill"><i style={{ background: '#a55734' }} />Keluar<strong>{rupiah(totals.expense)}</strong></span>
              <span className="cash-chart-pill"><i style={{ background: totals.net < 0 ? '#a55734' : '#b08a40' }} />Bersih<strong>{rupiah(totals.net)}</strong></span>
            </div>}
            {cashView === 'summary' && hasCashValues ? (
              <div className="cash-chart-canvas" style={{ height: 264 }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={cashBars} layout="vertical" margin={{ top: 8, right: 20, left: 4, bottom: 8 }} barCategoryGap="24%">
                    <CartesianGrid stroke="#e5dfd1" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={summaryDomain} ticks={summaryTicks} tickFormatter={formatCompactRupiah} tick={{ fill: '#566253', fontSize: 12 }} axisLine={{ stroke: '#d6d1c2' }} tickLine={false} />
                    <YAxis type="category" dataKey="label" width={118} tick={{ fill: '#203b30', fontSize: 13, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <ReferenceLine x={0} stroke="#b6bfa9" strokeWidth={1.5} />
                    <Tooltip cursor={{ fill: '#f4f6ef' }} formatter={(value) => [rupiah(Number(value)), 'Nominal']} />
                    <Bar dataKey="amount" barSize={20} radius={6} isAnimationActive={false}>
                      {cashBars.map((item) => <Cell key={item.label} fill={item.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : cashView === 'daily' && totals.timeline.length && hasCashValues ? (
              <div className="cash-chart-canvas" style={{ height: dailyChartHeight }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={totals.timeline} layout="vertical" barGap={4} margin={{ top: 8, right: 20, left: 4, bottom: 8 }}>
                    <CartesianGrid stroke="#e5dfd1" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, dailyLimit]} tickFormatter={formatCompactRupiah} tick={{ fill: '#566253', fontSize: 12 }} axisLine={{ stroke: '#d6d1c2' }} tickLine={false} />
                    <YAxis type="category" dataKey="date" width={68} tickFormatter={(date) => date.slice(8) + '/' + date.slice(5, 7)} tick={{ fill: '#203b30', fontSize: 13, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <ReferenceLine x={0} stroke="#b6bfa9" strokeWidth={1.5} />
                    <Tooltip cursor={{ fill: '#f4f6ef' }} formatter={(value) => rupiah(Number(value))} />
                    <Legend verticalAlign="bottom" />
                    <Bar name="Kas masuk" dataKey="masuk" barSize={dailyBarSize} radius={[0, 6, 6, 0]} fill="#3b5c3d" isAnimationActive={false} />
                    <Bar name="Kas keluar" dataKey="keluar" barSize={dailyBarSize} radius={[0, 6, 6, 0]} fill="#a55734" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="cash-chart-empty">
                <svg width="44" height="36" viewBox="0 0 44 36" fill="none" aria-hidden="true">
                  <rect x="2" y="20" width="8" height="14" rx="3" fill="#d8e2d0" />
                  <rect x="14" y="10" width="8" height="24" rx="3" fill="#b7cab0" />
                  <rect x="26" y="4" width="8" height="30" rx="3" fill="#3b5c3d" fillOpacity="0.45" />
                </svg>
                <p>Belum ada arus kas pada periode ini.</p>
                <small>Catat transaksi di Keuangan untuk melihat grafik.</small>
              </div>
            )}
          </section>
          <section className="workspace-card"><h2>Menu terlaris</h2>{totals.menus.length ? totals.menus.map((menu) => <p key={menu.id}>{menu.name} · {menu.portions} {data.menus.find(m=>m.id===menu.id)?.unit||'porsi'}</p>) : <p>Belum ada pesanan terkonfirmasi pada periode ini.</p>}</section>
        </div>
      </div>
    </div>}
  </>;
}