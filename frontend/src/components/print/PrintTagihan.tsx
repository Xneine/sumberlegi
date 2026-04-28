import { forwardRef } from 'react';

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
const fmtDate = (d: string) => {
  const dt = new Date(d);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${String(dt.getDate()).padStart(2,'0')}-${months[dt.getMonth()]}-${String(dt.getFullYear()).slice(-2)}`;
};

/** Render satu blok setengah halaman (header + proyek + tabel) */
function HalfPage({
  data, proyek, sjList, halfLabel, totalHalaman, grandTotal,
}: {
  data: TagihanPrintData;
  proyek: string;
  sjList: SuratJalanPrint[];
  halfLabel: string;   // misal "Halaman 1A" / "Halaman 1B"
  totalHalaman: number;
  grandTotal: number;
}) {
  const groupTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);

  return (
    <div className="half-page">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 4, borderBottom: '2px solid #000', paddingBottom: 3 }}>
        <h1 style={{ fontSize: 22, fontWeight: 'bold', margin: 0 }}>TAGIHAN - SUMBER LEGI</h1>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <table style={{ fontSize: 13 }}>
            <tbody>
              <tr><td>Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td>{data.tanggal}</td></tr>
            </tbody>
          </table>
        </div>
        <div style={{ border: '1px solid #000', padding: '4px 12px' }}>
          <table style={{ fontSize: 13 }}>
            <tbody>
              <tr><td>Nama Pelanggan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.pelanggan_nama}</td></tr>
              <tr><td>Alamat</td><td style={{ padding: '0 8px' }}>:</td><td>{data.pelanggan_alamat || data.pelanggan_kota || '-'}</td></tr>
              <tr><td>No. Surat Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.no_tagihan}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Jumlah Tagihan grand total */}
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        <span style={{ fontWeight: 'bold', fontSize: 14 }}>Jumlah Tagihan : Rp.</span>
        <span style={{ fontWeight: 'bold', marginLeft: 12, fontSize: 16 }}>{fmt(grandTotal)}</span>
      </div>

      {/* Proyek section */}
      <div style={{ fontWeight: 'bold', marginBottom: 4, borderBottom: '1px solid #000', paddingBottom: 2 }}>
        Proyek : {proyek}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000' }}>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Tanggal</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>No. S.J.</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nopol</th>
            <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nama Barang</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Qty</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Harga (Rp.)</th>
            <th style={{ textAlign: 'center', padding: '2px 4px' }}>Satuan</th>
            <th style={{ textAlign: 'right', padding: '2px 4px' }}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {sjList.map(sj => {
            const items = sj.items || [];
            if (items.length === 0) {
              return (
                <tr key={sj.id}>
                  <td style={{ padding: '1px 4px' }}>{fmtDate(sj.tanggal)}</td>
                  <td style={{ padding: '1px 4px' }}>{sj.no_surat_jalan}</td>
                  <td style={{ padding: '1px 4px' }}>{sj.no_polisi}</td>
                  <td colSpan={5} style={{ padding: '1px 4px', color: '#666' }}>-</td>
                </tr>
              );
            }
            return items.map((item, idx) => {
              const itemTotal = (item.qty || 0) * ((item.harga || 0) + (item.harga_transport || 0));
              return (
                <tr key={`${sj.id}-${idx}`}>
                  {idx === 0 && (
                    <>
                      <td rowSpan={items.length} style={{ padding: '1px 4px', verticalAlign: 'top' }}>{fmtDate(sj.tanggal)}</td>
                      <td rowSpan={items.length} style={{ padding: '1px 4px', verticalAlign: 'top' }}>{sj.no_surat_jalan}</td>
                      <td rowSpan={items.length} style={{ padding: '1px 4px', verticalAlign: 'top' }}>{sj.no_polisi}</td>
                    </>
                  )}
                  <td style={{ padding: '1px 4px' }}>{item.barang_nama}</td>
                  <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(item.qty)}</td>
                  <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(item.harga + (item.harga_transport || 0))}</td>
                  <td style={{ padding: '1px 4px', textAlign: 'center' }}>{item.satuan}</td>
                  <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(itemTotal)}</td>
                </tr>
              );
            });
          })}
        </tbody>
        <tfoot>
          <tr style={{ borderTop: '1px solid #000' }}>
            <td colSpan={6}></td>
            <td style={{ padding: '2px 4px', textAlign: 'right', fontWeight: 'bold' }}>Total Proyek : Rp.</td>
            <td style={{ padding: '2px 4px', textAlign: 'right', fontWeight: 'bold' }}>{fmt(groupTotal)}</td>
          </tr>
        </tfoot>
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

  // Pair up proyeks: [[p0,p1], [p2,p3], ...]
  const pages: Array<[string, SuratJalanPrint[]][]> = [];
  for (let i = 0; i < proyekEntries.length; i += 2) {
    pages.push(proyekEntries.slice(i, i + 2) as [string, SuratJalanPrint[]][]);
  }

  const totalLembar = pages.length;
  // Total "halaman" label = totalProyek (tiap setengah lembar dihitung sebagai satu halaman)
  const totalHalfPages = proyekEntries.length;

  return (
    <div ref={ref} className="print-tagihan">
      <style>{`
        .print-tagihan { display: none; }
        @media print {
          body * {
            visibility: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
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
            font-family: 'Courier New', monospace;
            font-size: 12px;
            color: #000;
            background: #fff;
            z-index: 99999;
          }
          @page { size: 9.5in 11in portrait; margin: 0; }

          /* Satu lembar fisik = 9.5" x 11" */
          .print-page {
            width: 9.5in;
            height: 11in;
            page-break-after: always;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
          }
          .print-page:last-child {
            page-break-after: auto;
          }

          /* Setengah lembar = 9.5" x 5.5" — satu proyek per half */
          .half-page {
            position: relative;
            width: 9.5in;
            height: 5.5in;
            padding: 3mm 6mm 9mm 6mm !important;
            box-sizing: border-box;
            overflow: hidden;
          }

          /* Garis potong di tengah lembar */
          .half-page:first-child {
            border-bottom: 1px dashed #aaa;
          }

          .half-footer {
            position: absolute;
            bottom: 3mm;
            right: 6mm;
            font-size: 10px;
            text-align: right;
          }
        }
      `}</style>

      {/* Render satu .print-page per pasangan proyek */}
      {pages.map((pair, pageIdx) => (
        <div key={pageIdx} className="print-page">
          {pair.map(([proyek, sjList], halfIdx) => {
            // Nomor urut setengah halaman global
            const globalHalfIdx = pageIdx * 2 + halfIdx;
            const lembarNum = pageIdx + 1;
            const halfLetter = halfIdx === 0 ? 'A' : 'B';
            const halfLabel = `Halaman ${lembarNum}${halfLetter}`;
            return (
              <HalfPage
                key={proyek}
                data={data}
                proyek={proyek}
                sjList={sjList}
                halfLabel={halfLabel}
                totalHalaman={totalHalfPages}
                grandTotal={grandTotal}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
});

PrintTagihan.displayName = 'PrintTagihan';
export default PrintTagihan;
