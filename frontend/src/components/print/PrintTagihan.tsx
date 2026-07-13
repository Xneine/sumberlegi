interface SJItem {
  barang_nama: string; satuan: string; qty: number; harga: number; harga_transport: number; subtotal: number;
}
interface SuratJalanPrint {
  id: number; no_surat_jalan: string; tanggal: string; no_polisi: string;
  wilayah_nama: string; proyek_nama: string | null; items: SJItem[];
  total_penjualan: number;
}
interface TagihanPrintData {
  no_tagihan: string; tanggal: string; pelanggan_nama: string;
  pelanggan_alamat: string; pelanggan_kota: string;
  surat_jalan: SuratJalanPrint[];
}

const fmt = (v: number) => v.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtMoney = (v: number) => v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const fmtDate = (d: string) => {
  const parts = d.split('-');
  if (parts.length !== 3) return d;
  const monthIndex = Number(parts[1]) - 1;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const month = months[monthIndex];
  if (!month) return d;
  return `${parts[2].padStart(2,'0')}-${month}-${parts[0].slice(-2)}`;
};
const shortSatuan = (s: string) => {
  if (s.toLowerCase() === 'ritase') return 'RIT';
  return s;
};

// ESC/P control codes for dot-matrix (draft mode, 10 CPI / 6 LPI).
const ESC_RESET = '\x1B@';
const ESC_LINE_SPACING_1_6 = '\x1B2';
const ESC_BOLD_ON = '\x1BE';
const ESC_BOLD_OFF = '\x1BF';
const FORM_FEED = '\x0C';
const NL = '\r\n';

const PAGE_WIDTH = 80;
// Body area of a half-page is a fixed 16-line slot (lines 17-32 of 33). 2 of those
// lines are always reserved for the "Total Proyek" block so a chunk's line budget
// never depends on whether it turns out to be the group's last chunk.
const BODY_LINES = 16;
const MAX_ROWS_PER_HALF = BODY_LINES - 2;

const COL = { tanggal: 9, noSJ: 11, nopol: 10, barang: 12, qty: 6, harga: 9, satuan: 6, subtotal: 10 };

const padRight = (text: string, width: number): string => {
  const t = text.length > width ? text.slice(0, width) : text;
  return t + ' '.repeat(width - t.length);
};
const padLeft = (text: string, width: number): string => {
  const t = text.length > width ? text.slice(0, width) : text;
  return ' '.repeat(width - t.length) + t;
};
const centerText = (text: string, width: number): string => {
  const t = text.length > width ? text.slice(0, width) : text;
  const total = width - t.length;
  const left = Math.floor(total / 2);
  return ' '.repeat(left) + t + ' '.repeat(total - left);
};
const bold = (text: string): string => `${ESC_BOLD_ON}${text}${ESC_BOLD_OFF}`;

/** Bordered "| label : value |" line, padded/truncated to PAGE_WIDTH. Padding is
 * computed on the plain text so the invisible bold escape codes don't skew it. */
function boxLine(label: string, value: string, isBold: boolean): string {
  const innerWidth = PAGE_WIDTH - 2;
  const prefix = ` ${label.padEnd(18)}: `;
  const maxValueLen = Math.max(0, innerWidth - prefix.length);
  const clippedValue = value.length > maxValueLen ? value.slice(0, maxValueLen) : value;
  const plain = prefix + clippedValue;
  const padCount = innerWidth - plain.length;
  const content = (isBold ? prefix + bold(clippedValue) : plain) + ' '.repeat(padCount);
  return '|' + content + '|';
}

function formatColumns(vals: {
  tanggal: string; noSJ: string; nopol: string; barang: string;
  qty: string; harga: string; satuan: string; subtotal: string;
}): string {
  return [
    padRight(vals.tanggal, COL.tanggal),
    padRight(vals.noSJ, COL.noSJ),
    padRight(vals.nopol, COL.nopol),
    padRight(vals.barang, COL.barang),
    padLeft(vals.qty, COL.qty),
    padLeft(vals.harga, COL.harga),
    centerText(vals.satuan, COL.satuan),
    padLeft(vals.subtotal, COL.subtotal),
  ].join(' ');
}

interface PrintRow {
  tanggal?: string;   // only set on the first item of a SJ (or a re-printed continuation header)
  noSJ?: string;
  nopol?: string;
  barangNama: string;
  qty: number;
  harga: number;
  satuan: string;
  subtotal: number;
  sjRowSpan?: number; // presence marks this row as carrying the SJ header info
}

function flattenRows(sjList: SuratJalanPrint[]): PrintRow[] {
  const rows: PrintRow[] = [];
  for (const sj of sjList) {
    const items = sj.items || [];
    if (items.length === 0) {
      rows.push({
        tanggal: fmtDate(sj.tanggal),
        noSJ: sj.no_surat_jalan,
        nopol: sj.no_polisi,
        barangNama: '-',
        qty: 0, harga: 0, satuan: '-', subtotal: 0,
        sjRowSpan: 1,
      });
    } else {
      items.forEach((item, idx) => {
        const itemTotal = (item.qty || 0) * ((item.harga || 0) + (item.harga_transport || 0));
        rows.push({
          ...(idx === 0 ? {
            tanggal: fmtDate(sj.tanggal),
            noSJ: sj.no_surat_jalan,
            nopol: sj.no_polisi,
            sjRowSpan: items.length,
          } : {}),
          barangNama: item.barang_nama,
          qty: item.qty,
          harga: item.harga + (item.harga_transport || 0),
          satuan: item.satuan,
          subtotal: itemTotal,
        });
      });
    }
  }
  return rows;
}

interface HalfPageData {
  proyek: string;
  rows: PrintRow[];
  showTotal: boolean;
  groupTotal: number;
}

function buildHalfPages(data: TagihanPrintData): HalfPageData[] {
  const groups: Record<string, SuratJalanPrint[]> = {};
  for (const sj of data.surat_jalan) {
    const key = sj.proyek_nama || 'Lainnya';
    if (!groups[key]) groups[key] = [];
    groups[key].push(sj);
  }

  const halfPages: HalfPageData[] = [];

  for (const [proyek, sjList] of Object.entries(groups)) {
    const allRows = flattenRows(sjList);
    const groupTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);

    if (allRows.length === 0) {
      halfPages.push({ proyek, rows: [], showTotal: true, groupTotal });
      continue;
    }

    let remaining = [...allRows];
    let isFirst = true;
    let consumed = 0;

    while (remaining.length > 0) {
      const chunk = remaining.slice(0, MAX_ROWS_PER_HALF);
      remaining = remaining.slice(MAX_ROWS_PER_HALF);

      // Continuation chunk starting mid-SJ: re-print the SJ header so the sheet is readable on its own.
      if (!isFirst && chunk[0].sjRowSpan === undefined) {
        const allBefore = allRows.slice(0, consumed);
        for (let i = allBefore.length - 1; i >= 0; i--) {
          const header = allBefore[i];
          if (header.sjRowSpan !== undefined) {
            chunk[0] = { ...chunk[0], tanggal: header.tanggal, noSJ: header.noSJ, nopol: header.nopol, sjRowSpan: 1 };
            break;
          }
        }
      }

      consumed += chunk.length;
      halfPages.push({ proyek, rows: chunk, showTotal: remaining.length === 0, groupTotal });
      isFirst = false;
    }
  }

  return halfPages;
}

function formatItemRow(row: PrintRow): string {
  const hasHeader = row.sjRowSpan !== undefined;
  return formatColumns({
    tanggal: hasHeader ? (row.tanggal || '') : '',
    noSJ: hasHeader ? (row.noSJ || '') : '',
    nopol: hasHeader ? (row.nopol || '') : '',
    barang: row.barangNama,
    qty: row.qty ? fmt(row.qty) : '',
    harga: row.harga ? fmtMoney(row.harga) : '',
    satuan: row.satuan !== '-' ? shortSatuan(row.satuan) : '',
    subtotal: row.subtotal ? fmtMoney(row.subtotal) : '',
  });
}

/** Always returns exactly 33 lines, so consecutive half-pages land on a fixed
 * physical offset (line 1 and line 34) regardless of how many item rows they hold. */
function buildHalfPageLines(
  data: TagihanPrintData,
  half: HalfPageData,
  globalHalfIdx: number,
  totalHalfPages: number,
  grandTotal: number,
): string[] {
  const lines: string[] = [];

  lines.push(bold(centerText('TAGIHAN - SUMBER LEGI', PAGE_WIDTH)));
  lines.push('='.repeat(PAGE_WIDTH));
  lines.push('');
  lines.push(`Tagihan : ${data.tanggal.split('-').reverse().join('-')}`);
  lines.push('');
  lines.push('+' + '-'.repeat(PAGE_WIDTH - 2) + '+');
  lines.push(boxLine('Nama Pelanggan', data.pelanggan_nama, true));
  lines.push(boxLine('Alamat', data.pelanggan_alamat || data.pelanggan_kota || '-', false));
  lines.push(boxLine('No. Surat Tagihan', data.no_tagihan, true));
  lines.push('+' + '-'.repeat(PAGE_WIDTH - 2) + '+');
  lines.push(padLeft(`Jumlah Tagihan : Rp. ${fmtMoney(grandTotal)}`, PAGE_WIDTH));
  lines.push('');
  lines.push(bold(`Proyek : ${half.proyek}`));
  lines.push('-'.repeat(PAGE_WIDTH));
  lines.push(bold(formatColumns({
    tanggal: 'Tanggal', noSJ: 'No. S.J.', nopol: 'Nopol', barang: 'Nama Barang',
    qty: 'Qty', harga: 'Harga', satuan: 'Satuan', subtotal: 'Subtotal',
  })));
  lines.push('-'.repeat(PAGE_WIDTH));
  // 16 fixed lines pushed so far.

  const itemLines = half.rows.map(formatItemRow);
  for (const line of itemLines) lines.push(line);
  for (let i = itemLines.length; i < MAX_ROWS_PER_HALF; i++) lines.push('');

  if (half.showTotal) {
    lines.push('-'.repeat(PAGE_WIDTH));
    lines.push(bold(padLeft(`Total Proyek : Rp. ${fmtMoney(half.groupTotal)}`, PAGE_WIDTH)));
  } else {
    lines.push('');
    lines.push('');
  }
  // 16 + MAX_ROWS_PER_HALF-worth of body + 2 reserved lines = 32 lines so far.

  lines.push(padLeft(`Halaman ${globalHalfIdx + 1} dari ${totalHalfPages}`, PAGE_WIDTH));
  // 33 lines total.

  return lines;
}

/** Produces the raw ESC/P byte string for a whole invoice, ready to be sent
 * verbatim to a dot-matrix printer port (e.g. via `copy /b` on Windows). */
export function generateRawTagihan(data: TagihanPrintData): string {
  const halfPages = buildHalfPages(data);
  const grandTotal = data.surat_jalan.reduce((s, sj) => s + sj.total_penjualan, 0);
  const totalHalfPages = halfPages.length;

  let output = ESC_RESET + ESC_LINE_SPACING_1_6;

  for (let i = 0; i < halfPages.length; i += 2) {
    const pair = halfPages.slice(i, i + 2);
    pair.forEach((half, halfIdx) => {
      const globalIdx = i + halfIdx;
      const lines = buildHalfPageLines(data, half, globalIdx, totalHalfPages, grandTotal);
      output += lines.join(NL) + NL;
    });
    output += FORM_FEED;
  }

  return output;
}

export type { TagihanPrintData };
