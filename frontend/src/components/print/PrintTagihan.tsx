import { forwardRef } from 'react';

interface SJItem {
  barang_nama: string; satuan: string; qty: number; harga: number; harga_transport: number; subtotal: number;
}
interface SuratJalanPrint {
  id: number; no_surat_jalan: string; tanggal: string; no_polisi: string; sopir_nama: string;
  wilayah_nama: string; proyek_nama: string | null; items: SJItem[];
  total_penjualan: number;
}
interface TagihanPrintData {
  no_tagihan: string; tanggal: string; pelanggan_nama: string;
  pelanggan_alamat: string; pelanggan_kota: string;
  surat_jalan: SuratJalanPrint[];
}

const fmt = (v: number) => v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const fmtDate = (d: string) => {
  const dt = new Date(d);
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  return `${String(dt.getDate()).padStart(2,'0')}-${months[dt.getMonth()]}-${String(dt.getFullYear()).slice(-2)}`;
};

const PrintTagihan = forwardRef<HTMLDivElement, { data: TagihanPrintData }>(({ data }, ref) => {
  // Group SJ by wilayah → proyek
  const byWilayah: Record<string, Record<string, SuratJalanPrint[]>> = {};
  for (const sj of data.surat_jalan) {
    const w = sj.wilayah_nama || 'Lainnya';
    const p = sj.proyek_nama || 'Tanpa Proyek';
    if (!byWilayah[w]) byWilayah[w] = {};
    if (!byWilayah[w][p]) byWilayah[w][p] = [];
    byWilayah[w][p].push(sj);
  }

  const wilayahEntries = Object.entries(byWilayah);
  const totalPages = wilayahEntries.length;
  const grandTotal = data.surat_jalan.reduce((s, sj) => s + sj.total_penjualan, 0);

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
            font-size: 11px;
            color: #000;
            background: #fff;
            z-index: 99999;
          }
          @page {
            size: 9.5in 5.5in portrait;
            margin: 0;
          }
          .print-page {
            position: relative;
            width: 9.5in;
            height: 5.5in;
            page-break-after: always;
            padding: 4mm 7mm 10mm 7mm !important;
            margin: 0 !important;
            box-sizing: border-box;
            overflow: hidden;
          }
          .print-page:last-child {
            page-break-after: auto;
          }
          .page-footer {
            position: absolute;
            bottom: 3mm;
            right: 7mm;
            font-size: 9px;
            text-align: right;
          }
          .wilayah-header {
            font-weight: bold;
            font-size: 12px;
            border-bottom: 2px solid #000;
            padding-bottom: 2px;
            margin-bottom: 3px;
          }
          .proyek-section {
            margin-bottom: 4px;
          }
          .proyek-label {
            font-weight: bold;
            font-size: 11px;
            border-bottom: 1px dashed #555;
            padding-bottom: 1px;
            margin-bottom: 2px;
            margin-top: 4px;
          }
          .data-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
          }
          .data-table th {
            border-bottom: 1px solid #000;
            padding: 1px 3px;
            text-align: left;
          }
          .data-table td {
            padding: 1px 3px;
            vertical-align: top;
          }
          .data-table tfoot td {
            border-top: 1px solid #000;
            font-weight: bold;
          }
          .subtotal-row td {
            border-top: 1px dashed #777;
            font-weight: bold;
          }
        }
      `}</style>

      {/* One page per wilayah */}
      {wilayahEntries.map(([wilayah, proyekMap], pageIdx) => {
        const wilayahTotal = Object.values(proyekMap).flat().reduce((s, sj) => s + sj.total_penjualan, 0);

        return (
          <div key={pageIdx} className="print-page">
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 4, borderBottom: '2px solid #000', paddingBottom: 3 }}>
              <h1 style={{ fontSize: 18, fontWeight: 'bold', margin: 0 }}>TAGIHAN - SUMBER LEGI</h1>
            </div>

            {/* Meta row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11 }}>
              <div>
                <table><tbody>
                  <tr><td>Tagihan</td><td style={{ padding: '0 6px' }}>:</td><td>{fmtDate(data.tanggal)}</td></tr>
                  <tr><td>No. Tagihan</td><td style={{ padding: '0 6px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.no_tagihan}</td></tr>
                </tbody></table>
              </div>
              <div style={{ border: '1px solid #000', padding: '3px 10px' }}>
                <table><tbody>
                  <tr><td>Pelanggan</td><td style={{ padding: '0 6px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.pelanggan_nama}</td></tr>
                  <tr><td>Alamat</td><td style={{ padding: '0 6px' }}>:</td><td>{data.pelanggan_alamat || data.pelanggan_kota || '-'}</td></tr>
                </tbody></table>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10 }}>Jumlah Tagihan</div>
                <div style={{ fontWeight: 'bold', fontSize: 14 }}>Rp. {fmt(grandTotal)}</div>
              </div>
            </div>

            {/* Wilayah header */}
            <div className="wilayah-header">
              📍 Wilayah : {wilayah}
              <span style={{ float: 'right', fontSize: 11 }}>Total Wilayah : Rp. {fmt(wilayahTotal)}</span>
            </div>

            {/* Proyek groups */}
            {Object.entries(proyekMap).map(([proyek, sjList]) => {
              const proyekTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);
              return (
                <div key={proyek} className="proyek-section">
                  <div className="proyek-label">
                    Proyek : {proyek}
                    <span style={{ float: 'right', fontWeight: 'normal', fontSize: 10 }}>Rp. {fmt(proyekTotal)}</span>
                  </div>

                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '65px' }}>Tanggal</th>
                        <th style={{ width: '80px' }}>No. S.J.</th>
                        <th style={{ width: '65px' }}>Nopol</th>
                        <th>Nama Barang</th>
                        <th style={{ textAlign: 'right', width: '40px' }}>Qty</th>
                        <th style={{ textAlign: 'center', width: '45px' }}>Sat.</th>
                        <th style={{ textAlign: 'right', width: '80px' }}>Harga (Rp.)</th>
                        <th style={{ textAlign: 'right', width: '85px' }}>Subtotal (Rp.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sjList.map(sj => {
                        const items = sj.items || [];
                        if (items.length === 0) {
                          return (
                            <tr key={sj.id}>
                              <td>{fmtDate(sj.tanggal)}</td>
                              <td>{sj.no_surat_jalan}</td>
                              <td>{sj.no_polisi}</td>
                              <td colSpan={4} style={{ color: '#666' }}>-</td>
                              <td style={{ textAlign: 'right' }}>{fmt(sj.total_penjualan)}</td>
                            </tr>
                          );
                        }
                        return items.map((item, idx) => {
                          const itemTotal = (item.qty || 0) * ((item.harga || 0) + (item.harga_transport || 0));
                          return (
                            <tr key={`${sj.id}-${idx}`}>
                              {idx === 0 && (
                                <>
                                  <td rowSpan={items.length}>{fmtDate(sj.tanggal)}</td>
                                  <td rowSpan={items.length}>{sj.no_surat_jalan}</td>
                                  <td rowSpan={items.length}>{sj.no_polisi}</td>
                                </>
                              )}
                              <td>{item.barang_nama}</td>
                              <td style={{ textAlign: 'right' }}>{fmt(item.qty)}</td>
                              <td style={{ textAlign: 'center' }}>{item.satuan}</td>
                              <td style={{ textAlign: 'right' }}>{fmt(item.harga + (item.harga_transport || 0))}</td>
                              <td style={{ textAlign: 'right' }}>{fmt(itemTotal)}</td>
                            </tr>
                          );
                        });
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="subtotal-row">
                        <td colSpan={6}></td>
                        <td style={{ textAlign: 'right' }}>Total Proyek : Rp.</td>
                        <td style={{ textAlign: 'right' }}>{fmt(proyekTotal)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              );
            })}

            {/* Page footer */}
            <div className="page-footer">
              Hal. {pageIdx + 1} / {totalPages}
            </div>
          </div>
        );
      })}
    </div>
  );
});

PrintTagihan.displayName = 'PrintTagihan';
export default PrintTagihan;
