import { forwardRef } from 'react';

interface SJItem {
  barang_nama?: string;
  satuan: string;
  qty: number;
  harga: number;
  harga_transport: number;
  subtotal: number;
}

interface SuratJalanPrintData {
  no_surat_jalan: string;
  tanggal: string;
  sopir_nama: string;
  no_polisi: string;
  pelanggan_nama: string;
  wilayah_nama: string;
  proyek_nama: string | null;
  total_penjualan: number;
  items?: SJItem[];
}

const fmt = (v: number) =>
  v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const PrintSuratJalan = forwardRef<HTMLDivElement, { data: SuratJalanPrintData; preview?: boolean }>(
  ({ data, preview = false }, ref) => {
    const items = data.items || [];
    const totalBarang = items.reduce(
      (s, i) => s + (i.qty || 0) * (i.harga || 0),
      0
    );
    const totalTransport = items.reduce(
      (s, i) => s + (i.qty || 0) * (i.harga_transport || 0),
      0
    );
    const grandTotal = totalBarang + totalTransport;

    return (
      <div
        ref={ref}
        className={preview ? '' : 'print-area'}
        style={preview ? {} : { display: 'none' }}
      >
        {/* ===== HEADER ===== */}
        <table className="no-border" style={{ width: '100%', marginBottom: '4pt' }}>
          <tbody>
            <tr>
              <td style={{ width: '60%', verticalAlign: 'top' }}>
                <div style={{ fontSize: '16pt', fontWeight: 'bold' }}>
                  SUMBER LEGI
                </div>
                <div style={{ fontSize: '9pt' }}>
                  Material &amp; Logistics
                </div>
              </td>
              <td style={{ width: '40%', verticalAlign: 'top', textAlign: 'right' }}>
                <div style={{ fontSize: '14pt', fontWeight: 'bold' }}>
                  SURAT JALAN
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div
          style={{
            borderTop: '2px solid black',
            borderBottom: '1px solid black',
            padding: '2pt 0',
            marginBottom: '6pt',
          }}
        />

        {/* ===== INFO SECTION ===== */}
        <table className="no-border" style={{ width: '100%', marginBottom: '6pt' }}>
          <tbody>
            <tr>
              <td style={{ width: '12%' }}>No. SJ</td>
              <td style={{ width: '2%' }}>:</td>
              <td style={{ width: '36%', fontWeight: 'bold' }}>
                {data.no_surat_jalan}
              </td>
              <td style={{ width: '12%' }}>Pelanggan</td>
              <td style={{ width: '2%' }}>:</td>
              <td style={{ width: '36%', fontWeight: 'bold' }}>
                {data.pelanggan_nama}
              </td>
            </tr>
            <tr>
              <td>Tanggal</td>
              <td>:</td>
              <td>{data.tanggal}</td>
              <td>Proyek</td>
              <td>:</td>
              <td>{data.proyek_nama || '-'}</td>
            </tr>
            <tr>
              <td>Sopir</td>
              <td>:</td>
              <td>{data.sopir_nama}</td>
              <td>Wilayah</td>
              <td>:</td>
              <td>{data.wilayah_nama}</td>
            </tr>
            <tr>
              <td>No. Polisi</td>
              <td>:</td>
              <td>{data.no_polisi}</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {/* ===== ITEMS TABLE ===== */}
        <table style={{ width: '100%', marginBottom: '6pt' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'center', width: '5%' }}>No</th>
              <th style={{ textAlign: 'left' }}>Nama Barang</th>
              <th style={{ textAlign: 'center', width: '10%' }}>Satuan</th>
              <th style={{ textAlign: 'right', width: '10%' }}>Qty</th>
              <th style={{ textAlign: 'right', width: '15%' }}>Harga (Rp)</th>
              <th style={{ textAlign: 'right', width: '12%' }}>H.Transport</th>
              <th style={{ textAlign: 'right', width: '18%' }}>Subtotal (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((item, idx) => {
                const itemTotal =
                  (item.qty || 0) *
                  ((item.harga || 0) + (item.harga_transport || 0));
                return (
                  <tr key={idx}>
                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td>{item.barang_nama || '-'}</td>
                    <td style={{ textAlign: 'center' }}>{item.satuan}</td>
                    <td style={{ textAlign: 'right' }}>{fmt(item.qty)}</td>
                    <td style={{ textAlign: 'right' }}>{fmt(item.harga)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {fmt(item.harga_transport || 0)}
                    </td>
                    <td style={{ textAlign: 'right' }}>{fmt(itemTotal)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '8pt' }}>
                  Tidak ada barang
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={6}
                style={{ textAlign: 'right', fontWeight: 'bold' }}
              >
                TOTAL :
              </td>
              <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                Rp. {fmt(grandTotal)}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* ===== SIGNATURE SECTION ===== */}
        <table
          className="no-border"
          style={{ width: '100%', marginTop: '20pt' }}
        >
          <tbody>
            <tr>
              <td style={{ textAlign: 'center', width: '33%' }}>Sopir</td>
              <td style={{ textAlign: 'center', width: '34%' }}>Penerima</td>
              <td style={{ textAlign: 'center', width: '33%' }}>Admin</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center', height: '60pt' }}></td>
              <td style={{ textAlign: 'center', height: '60pt' }}></td>
              <td style={{ textAlign: 'center', height: '60pt' }}></td>
            </tr>
            <tr>
              <td
                style={{
                  textAlign: 'center',
                  borderTop: '1px solid black',
                  paddingTop: '2pt',
                }}
              >
                ( .................... )
              </td>
              <td
                style={{
                  textAlign: 'center',
                  borderTop: '1px solid black',
                  paddingTop: '2pt',
                }}
              >
                ( .................... )
              </td>
              <td
                style={{
                  textAlign: 'center',
                  borderTop: '1px solid black',
                  paddingTop: '2pt',
                }}
              >
                ( .................... )
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }
);

PrintSuratJalan.displayName = 'PrintSuratJalan';
export default PrintSuratJalan;
