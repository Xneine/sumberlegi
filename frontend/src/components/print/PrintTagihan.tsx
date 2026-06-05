import { forwardRef } from 'react';
import { createPortal } from 'react-dom';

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

/**
 * Flatten all items for a project into printable rows.
 * Each row = one line in the table.
 */
interface PrintRow {
  tanggal?: string;   // only on first item of SJ
  noSJ?: string;
  nopol?: string;
  barangNama: string;
  qty: number;
  harga: number;
  satuan: string;
  subtotal: number;
  sjRowSpan?: number; // only on first item of SJ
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

/**
 * Maximum rows that fit in a half-page.
 * Header area takes ~120px, footer ~20px, table header ~25px, total row ~25px.
 * Available height for table body: ~5.5in = 396px at 72dpi, but at print resolution
 * each row is ~18px. So roughly 17-18 rows fit comfortably.
 * We use a conservative estimate.
 */
const MAX_ROWS_PER_HALF = 12;

interface HalfPageData {
  proyek: string;
  rows: PrintRow[];
  showTotal: boolean;  // only on the last half-page of a project
  groupTotal: number;
  isFirstOfProyek: boolean; // show "Proyek : xxx" label
}

/** Render one half-page block (header + proyek + table rows) */
function HalfPage({
  data, half, halfLabel, totalHalaman, grandTotal,
}: {
  data: TagihanPrintData;
  half: HalfPageData;
  halfLabel: string;
  totalHalaman: number;
  grandTotal: number;
}) {
  return (
    <div className="half-page">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 4, borderBottom: '2px solid #000', paddingBottom: 3 }}>
        <h1 style={{ fontSize: 22, fontWeight: 'bold', margin: 0 }}>TAGIHAN - SUMBER LEGI</h1>
      </div>

      <div className="tagihan-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <div>
          <table style={{ fontSize: 14 }}>
            <tbody>
              <tr><td>Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td>{data.tanggal.split('-').reverse().join('-')}</td></tr>
            </tbody>
          </table>
        </div>
        <div>
          <div style={{ border: '1px solid #000', padding: '4px 12px' }}>
            <table style={{ fontSize: 14 }}>
              <tbody>
                <tr><td>Nama Pelanggan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.pelanggan_nama}</td></tr>
                <tr><td>Alamat</td><td style={{ padding: '0 8px' }}>:</td><td>{data.pelanggan_alamat || data.pelanggan_kota || '-'}</td></tr>
                <tr><td>No. Surat Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.no_tagihan}</td></tr>
              </tbody>
            </table>
          </div>
          {/* Jumlah Tagihan grand total - below customer box */}
          <div style={{ textAlign: 'right', marginTop: 4 }}>
            <span style={{ fontWeight: 'bold', fontSize: 15 }}>Jumlah Tagihan : Rp.</span>
            <span style={{ fontWeight: 'bold', marginLeft: 12, fontSize: 15 }}>{fmtMoney(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Proyek section */}
      <div style={{ fontWeight: 'bold', marginBottom: 4, borderBottom: '1px solid #000', paddingBottom: 2 }}>
        Proyek : {half.proyek}
      </div>

      <table className="tagihan-items" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <colgroup>
          <col style={{ width: '12%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '12%' }} />
          <col style={{ width: '26%' }} />
          <col style={{ width: '8%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '9%' }} />
          <col style={{ width: '11%' }} />
        </colgroup>
        <thead>
          <tr style={{ borderBottom: '1px solid #000' }}>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Tanggal</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>No. S.J.</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nopol</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nama Barang</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Qty</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Harga</th>
            <th style={{ textAlign: 'center', padding: '2px 4px' }}>Satuan</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {half.rows.map((row, idx) => (
            <tr key={idx}>
              {row.sjRowSpan !== undefined && (
                <>
                  <td style={{ padding: '2px 4px', verticalAlign: 'top' }}>{row.tanggal}</td>
                  <td style={{ padding: '2px 4px', verticalAlign: 'top' }}>{row.noSJ}</td>
                  <td style={{ padding: '2px 4px', verticalAlign: 'top' }}>{row.nopol}</td>
                </>
              )}
              {row.sjRowSpan === undefined && (
                <>
                  <td style={{ padding: '2px 4px' }}></td>
                  <td style={{ padding: '2px 4px' }}></td>
                  <td style={{ padding: '2px 4px' }}></td>
                </>
              )}
              <td style={{ padding: '2px 4px' }}>{row.barangNama}</td>
              <td style={{ padding: '2px 4px', textAlign: 'right' }}>{row.qty ? fmt(row.qty) : ''}</td>
              <td style={{ padding: '2px 4px', textAlign: 'right' }}>{row.harga ? fmtMoney(row.harga) : ''}</td>
              <td style={{ padding: '2px 4px', textAlign: 'center' }}>{row.satuan !== '-' ? shortSatuan(row.satuan) : ''}</td>
              <td style={{ padding: '2px 4px', textAlign: 'right' }}>{row.subtotal ? fmtMoney(row.subtotal) : ''}</td>
            </tr>
          ))}
        </tbody>
        {half.showTotal && (
          <tfoot>
            <tr style={{ borderTop: '1px solid #000' }}>
              <td colSpan={3}></td>
              <td colSpan={3} style={{ padding: '6px 4px 2px', textAlign: 'right', fontWeight: 'bold' }}>Total Proyek : Rp.</td>
              <td colSpan={2} style={{ padding: '6px 4px 2px', textAlign: 'right', fontWeight: 'bold' }}>{fmtMoney(half.groupTotal)}</td>
            </tr>
          </tfoot>
        )}
      </table>

      {/* Half-page footer */}
      <div className="half-footer">
        <span>{halfLabel} dari {totalHalaman}</span>
      </div>
    </div>
  );
}

const PrintTagihan = forwardRef<HTMLDivElement, { data: TagihanPrintData }>(({ data }, ref) => {
  // Group SJ by proyek
  const groups: Record<string, SuratJalanPrint[]> = {};
  for (const sj of data.surat_jalan) {
    const key = sj.proyek_nama || 'Lainnya';
    if (!groups[key]) groups[key] = [];
    groups[key].push(sj);
  }

  const proyekEntries = Object.entries(groups);
  const grandTotal = data.surat_jalan.reduce((s, sj) => s + sj.total_penjualan, 0);

  // Build half-page list with pagination per project
  const halfPages: HalfPageData[] = [];

  for (const [proyek, sjList] of proyekEntries) {
    const allRows = flattenRows(sjList);
    const groupTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);

    if (allRows.length === 0) {
      halfPages.push({
        proyek, rows: [], showTotal: true, groupTotal, isFirstOfProyek: true,
      });
      continue;
    }

    // Split rows into chunks that fit a half-page.
    // We need to be careful: don't break in the middle of a multi-item SJ group.
    // But since we removed rowSpan and use empty cells instead, we CAN split anywhere.
    // However, it's nicer to not split a SJ group across pages when possible.
    // For simplicity and correctness, we split purely by row count, but ensure
    // continuation rows (no sjRowSpan) get the SJ info re-printed at page top.
    let remaining = [...allRows];
    let isFirst = true;

    while (remaining.length > 0) {
      const isLastChunk = remaining.length <= MAX_ROWS_PER_HALF;
      // Reserve 1 row for total if this is the last chunk
      const maxRows = isLastChunk ? MAX_ROWS_PER_HALF : MAX_ROWS_PER_HALF;
      const chunk = remaining.slice(0, maxRows);
      remaining = remaining.slice(maxRows);

      // If the first row of a continuation chunk has no SJ info, we need to add it
      // so the reader knows which SJ it belongs to
      if (!isFirst && chunk.length > 0 && chunk[0].sjRowSpan === undefined) {
        // Find the last SJ header before this chunk
        const allBefore = allRows.slice(0, allRows.length - remaining.length - chunk.length);
        let lastSJHeader: PrintRow | null = null;
        for (let i = allBefore.length - 1; i >= 0; i--) {
          if (allBefore[i].sjRowSpan !== undefined) {
            lastSJHeader = allBefore[i];
            break;
          }
        }
        if (lastSJHeader) {
          chunk[0] = {
            ...chunk[0],
            tanggal: lastSJHeader.tanggal,
            noSJ: lastSJHeader.noSJ,
            nopol: lastSJHeader.nopol,
            sjRowSpan: 1, // mark as SJ header row
          };
        }
      }

      halfPages.push({
        proyek,
        rows: chunk,
        showTotal: remaining.length === 0, // show total only on last chunk
        groupTotal,
        isFirstOfProyek: isFirst,
      });
      isFirst = false;
    }
  }

  const totalHalfPages = halfPages.length;

  // Pair half-pages into one physical print page: top 50% and bottom 50%.
  const physicalPages: HalfPageData[][] = [];
  for (let i = 0; i < halfPages.length; i += 2) {
    physicalPages.push(halfPages.slice(i, i + 2));
  }

  const printMarkup = (
    <div ref={ref} className="print-tagihan">
      <style>{`
        .print-tagihan { display: none; }
        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
          }
          body > :not(.print-tagihan) {
            display: none !important;
          }
          .print-tagihan,
          .print-tagihan * {
            visibility: visible !important;
          }
          .print-tagihan {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0 !important;
            padding: 0 !important;
            font-family: Arial, 'Liberation Sans', Helvetica, sans-serif;
            font-size: 14px;
            color: #000;
            background: #fff;
            z-index: 99999;
          }
          @page { size: 9.5in 11in portrait; margin: 0; }

          /*
            One browser print page = one physical sheet.
            Use viewport height so the split follows the selected printer paper size
            instead of being scaled down from a hard-coded 9.5in x 11in layout.
          */
          .print-page {
            width: 9.5in;
            max-width: 100vw;
            height: 100vh;
            display: flex;
            flex-direction: column;
            page-break-after: always;
            break-after: page;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box;
            overflow: hidden;
          }
          .print-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          /* Each invoice occupies exactly half of the physical printed sheet. */
          .half-page {
            position: relative;
            width: 9.5in;
            max-width: 100%;
            height: 50%;
            min-height: 50%;
            max-height: 50%;
            flex: 0 0 50%;
            padding: 8mm 12mm 8mm 10mm !important;
            box-sizing: border-box;
            overflow: hidden;
          }

          .tagihan-items {
            table-layout: fixed;
            line-height: 1.18;
          }

          .tagihan-meta {
            margin-bottom: 12px !important;
          }

          .tagihan-items th,
          .tagihan-items td {
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: clip !important;
            word-break: normal !important;
            overflow-wrap: normal !important;
          }

          .tagihan-items th,
          .tagihan-items tbody td {
            padding: 2px 4px !important;
          }

          .tagihan-items tfoot td {
            padding: 6px 4px 2px !important;
          }

          .half-page:first-child {
            border-bottom: 1px dashed #aaa;
          }

          .half-footer {
            position: absolute;
            bottom: 3mm;
            right: 12mm;
            font-size: 10px;
            text-align: right;
          }
        }
      `}</style>

      {/* Render two invoice halves per physical print page. */}
      {physicalPages.map((pair, pageIdx) => (
        <div key={pageIdx} className="print-page">
          {pair.map((half, halfIdx) => {
            const globalHalfIdx = pageIdx * 2 + halfIdx;
            return (
              <HalfPage
                key={`${half.proyek}-${globalHalfIdx}`}
                data={data}
                half={half}
                halfLabel={`Halaman ${globalHalfIdx + 1}`}
                totalHalaman={totalHalfPages}
                grandTotal={grandTotal}
              />
            );
          })}
        </div>
      ))}
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(printMarkup, document.body);
});

PrintTagihan.displayName = 'PrintTagihan';
export default PrintTagihan;
