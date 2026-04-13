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

const PrintTagihan = forwardRef<HTMLDivElement, { data: TagihanPrintData }>(({ data }, ref) => {
  // Group SJ by proyek
  const groups: Record<string, SuratJalanPrint[]> = {};
  for (const sj of data.surat_jalan) {
    const key = sj.proyek_nama || 'Lainnya';
    if (!groups[key]) groups[key] = [];
    groups[key].push(sj);
  }

  const grandTotal = data.surat_jalan.reduce((s, sj) => s + sj.total_penjualan, 0);

  return (
    <div ref={ref} className="print-tagihan">
      <style>{`
        .print-tagihan { display: none; }
        @media print {
          body * { visibility: hidden !important; }
          .print-tagihan, .print-tagihan * { visibility: visible !important; }
          .print-tagihan {
            display: block !important;
            position: fixed; left: 0; top: 0; width: 100%;
            padding: 15mm 15mm;
            font-family: 'Courier New', monospace;
            font-size: 10px;
            color: #000;
            background: #fff;
            z-index: 99999;
          }
          @page { size: A4 landscape; margin: 0; }
        }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 8, borderBottom: '2px solid #000', paddingBottom: 6 }}>
        <h1 style={{ fontSize: 18, fontWeight: 'bold', margin: 0 }}>TAGIHAN - SUMBER LEGI</h1>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <table style={{ fontSize: 11 }}>
            <tbody>
              <tr><td>Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td>{data.tanggal}</td></tr>
            </tbody>
          </table>
        </div>
        <div style={{ border: '1px solid #000', padding: '4px 12px' }}>
          <table style={{ fontSize: 11 }}>
            <tbody>
              <tr><td>Nama Pelanggan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.pelanggan_nama}</td></tr>
              <tr><td>Alamat</td><td style={{ padding: '0 8px' }}>:</td><td>{data.pelanggan_alamat || data.pelanggan_kota || '-'}</td></tr>
              <tr><td>No. Surat Tagihan</td><td style={{ padding: '0 8px' }}>:</td><td style={{ fontWeight: 'bold' }}>{data.no_tagihan}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 'bold' }}>Jumlah Tagihan : Rp.</span>
        <span style={{ fontWeight: 'bold', marginLeft: 12, fontSize: 14 }}>{fmt(grandTotal)}</span>
      </div>

      {/* Items grouped by proyek */}
      {Object.entries(groups).map(([proyek, sjList]) => {
        const groupTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);
        return (
          <div key={proyek} style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 4, borderBottom: '1px solid #000', paddingBottom: 2 }}>
              Proyek : {proyek}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #000' }}>
                  <th style={{ textAlign: 'left', padding: '2px 4px' }}>Tanggal</th>
                  <th style={{ textAlign: 'left', padding: '2px 4px' }}>No. S.J.</th>
                  <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nopol</th>
                  <th style={{ textAlign: 'left', padding: '2px 4px' }}>Nama Barang</th>
                  <th style={{ textAlign: 'right', padding: '2px 4px' }}>Qty</th>
                  <th style={{ textAlign: 'center', padding: '2px 4px' }}>Satuan</th>
                  <th style={{ textAlign: 'right', padding: '2px 4px' }}>H. Barang</th>
                  <th style={{ textAlign: 'right', padding: '2px 4px' }}>H. Transport</th>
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
                        <td colSpan={6} style={{ padding: '1px 4px', color: '#666' }}>-</td>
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
                        <td style={{ padding: '1px 4px', textAlign: 'center' }}>{item.satuan}</td>
                        <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(item.harga)}</td>
                        <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(item.harga_transport || 0)}</td>
                        <td style={{ padding: '1px 4px', textAlign: 'right' }}>{fmt(itemTotal)}</td>
                      </tr>
                    );
                  });
                })}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '1px solid #000' }}>
                  <td colSpan={7}></td>
                  <td style={{ padding: '2px 4px', textAlign: 'right', fontWeight: 'bold' }}>Total Proyek : Rp.</td>
                  <td style={{ padding: '2px 4px', textAlign: 'right', fontWeight: 'bold' }}>{fmt(groupTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        );
      })}
    </div>
  );
});

PrintTagihan.displayName = 'PrintTagihan';
export default PrintTagihan;
