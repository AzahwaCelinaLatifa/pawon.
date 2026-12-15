import { financialSummary } from './financialSummary.js';
import { balanceDue, netPaid } from './invoices.js';
import { rupiah } from './calculations.js';

// Menetralkan awalan karakter formula agar sel teks aman saat dibuka di Excel/Google Sheets.
function safeSpreadsheetText(value) {
  const text = String(value ?? '');
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function escapeCsvCell(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  const text = safeSpreadsheetText(value);
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function columnLetters(index) {
  let n = index + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function buildWorksheetXml(rows) {
  const body = rows.map((row, rIndex) => {
    const cells = row.map((cell, cIndex) => {
      const ref = columnLetters(cIndex) + (rIndex + 1);
      const style = rIndex === 0 ? ' s="1"' : '';
      if (typeof cell === 'number' && Number.isFinite(cell)) {
        return `<c r="${ref}"${style}><v>${cell}</v></c>`;
      }
      const text = safeSpreadsheetText(cell);
      return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`;
    }).join('');
    return `<row r="${rIndex + 1}">${cells}</row>`;
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + `<sheetData>${body}</sheetData></worksheet>`;
}

// Tabel CRC-32 untuk pengemasan ZIP STORE (.xlsx) tanpa dependensi eksternal.
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
    const crc = crc32(dataBytes);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    localParts.push(local, dataBytes);
    centralParts.push(central);
    offset += local.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const totalLength = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    output.set(part, cursor);
    cursor += part.length;
  }
  return output;
}

export function buildFinancialReportData(workspace, { from = '', to = '' } = {}) {
  const businessName = workspace?.setup?.name || 'Usaha PAWON';
  const allPayments = workspace?.payments ?? [];
  const allOrders = workspace?.orders ?? [];
  const customers = workspace?.customers ?? [];
  const menus = workspace?.menus ?? [];

  const inRange = (date) => (!from || date >= from) && (!to || date <= to);
  const payments = allPayments.filter((row) => !row.due || inRange(row.due));
  const orders = allOrders.filter((row) => !row.due || inRange(row.due));

  const effectiveFrom = from || (payments[0]?.due ?? orders[0]?.due ?? 'Semua');
  const effectiveTo = to || 'Terbaru';
  const summary = from && to
    ? financialSummary(workspace, from, to)
    : financialSummary(workspace, '0000-01-01', '9999-12-31');

  const openingCash = Number.isFinite(workspace?.setup?.cash) ? workspace.setup.cash : 0;
  const totalIncomeAll = allPayments.filter((p) => p.type === 'Pemasukan').reduce((s, p) => s + p.amount, 0);
  const totalExpenseAll = allPayments.filter((p) => p.type !== 'Pemasukan').reduce((s, p) => s + p.amount, 0);

  const summaryRows = [
    ['Metrik Laporan PAWON', 'Nilai', 'Keterangan'],
    ['Nama Usaha', businessName, 'Laporan penjualan & keuangan'],
    ['Periode Laporan', `${effectiveFrom} s.d. ${effectiveTo}`, 'Zona waktu WIB'],
    ['Kas Awal Usaha (Rp)', openingCash, rupiah(openingCash)],
    ['Kas Masuk Periode (Rp)', summary.income, rupiah(summary.income)],
    ['Kas Keluar Periode (Rp)', summary.expense, rupiah(summary.expense)],
    ['Arus Kas Bersih Periode (Rp)', summary.net, rupiah(summary.net)],
    ['Saldo Kas Berjalan (Rp)', openingCash + totalIncomeAll - totalExpenseAll, rupiah(openingCash + totalIncomeAll - totalExpenseAll)],
    ['Omzet Pesanan Terkonfirmasi (Rp)', summary.invoiceTotal, rupiah(summary.invoiceTotal)],
    ['Sisa Piutang Periode (Rp)', summary.receivables, rupiah(summary.receivables)],
    ['Perkiraan Laba Periode (Rp)', summary.estimatedProfit ?? 0, summary.estimatedProfit == null ? 'Belum lengkap' : rupiah(summary.estimatedProfit)],
  ];

  const salesRows = [
    ['Tanggal Kirim', 'Nama Pesanan', 'Pelanggan', 'Menu', 'Jenis', 'Porsi', 'Status', 'Tagihan (Rp)', 'Sudah Dibayar (Rp)', 'Sisa Piutang (Rp)'],
    ...orders.map((order) => {
      const customer = customers.find((c) => c.id === order.customerId)?.name || '—';
      const menu = menus.find((m) => m.id === order.menuId)?.name || '—';
      const paid = netPaid(workspace, order);
      const invoice = Number.isFinite(order.invoice) ? order.invoice : 0;
      const dueBalance = order.status === 'Dikonfirmasi' && Number.isFinite(order.invoice)
        ? Math.max(0, balanceDue(workspace, order))
        : 0;
      return [
        order.due || '',
        order.name || '',
        customer,
        menu,
        order.kind || 'Khusus',
        Number(order.portions || 0),
        order.status || '',
        invoice,
        paid,
        dueBalance,
      ];
    }),
  ];

  const cashRows = [
    ['Tanggal', 'Keterangan Transaksi', 'Jenis', 'Kategori / Tahap', 'Metode', 'Nominal (Rp)'],
    ...payments.map((row) => [
      row.due || '',
      row.name || '',
      row.type || '',
      row.kind || (row.type === 'Pengeluaran' ? 'Pengeluaran' : 'Pemasukan'),
      row.method || '—',
      Number(row.amount || 0),
    ]),
  ];

  return { businessName, summaryRows, salesRows, cashRows };
}

export function buildCsvReport(workspace, range = {}) {
  const { summaryRows, salesRows, cashRows } = buildFinancialReportData(workspace, range);
  const sections = [
    ['RINGKASAN KEUANGAN'],
    ...summaryRows,
    [],
    ['PENJUALAN & TAGIHAN'],
    ...salesRows,
    [],
    ['RIWAYAT ARUS KAS'],
    ...cashRows,
  ];
  const lines = sections.map((row) => row.map(escapeCsvCell).join(','));
  return '\uFEFF' + lines.join('\r\n');
}

export function buildXlsxReport(workspace, range = {}) {
  const { summaryRows, salesRows, cashRows } = buildFinancialReportData(workspace, range);
  const sheets = [
    { name: 'Ringkasan', rows: summaryRows },
    { name: 'Penjualan', rows: salesRows },
    { name: 'Arus Kas', rows: cashRows },
  ];

  const stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF26422B"/><name val="Calibri"/></font></fonts>'
    + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEBF2E6"/></patternFill></fill></fills>'
    + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'
    + '</styleSheet>';

  const workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    + '<sheets>'
    + sheets.map((s, i) => `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')
    + '</sheets></workbook>';

  const workbookRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
    + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
    + '</Relationships>';

  const rootRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    + '</Relationships>';

  const contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    + sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
    + '</Types>';

  return buildZipStore([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: rootRelsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: stylesXml },
    ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, content: buildWorksheetXml(s.rows) })),
  ]);
}

export function downloadFinancialSpreadsheet(workspace, format = 'xlsx', range = {}) {
  const safeName = (workspace?.setup?.name || 'pawon')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'pawon';
  const suffix = range.from && range.to ? `${range.from}-${range.to}` : 'lengkap';
  const filename = `laporan-keuangan-${safeName}-${suffix}.${format}`;
  const blob = format === 'csv'
    ? new Blob([buildCsvReport(workspace, range)], { type: 'text/csv;charset=utf-8' })
    : new Blob([buildXlsxReport(workspace, range)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
