import { forwardRef } from 'react';

interface SJItem {
  barang_nama: string;
  satuan: string;
  qty: number;
  harga: number;
  harga_transport: number;
  subtotal: number;
}
interface SuratJalanPrint {
  id: number;
  no_surat_jalan: string;
  tanggal: string;
  no_polisi: string;
  wilayah_nama: string;
  proyek_nama: string | null;
  items: SJItem[];
  total_penjualan: number;
}
interface TagihanPrintData {
  no_tagihan: string;
  tanggal: string;
  pelanggan_nama: string;
  pelanggan_alamat: string;
  pelanggan_kota: string;
  surat_jalan: SuratJalanPrint[];
}

const fmt = (v: number) =>
  v.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const fmtDate = (d: string) => {
  const dt = new Date(d);
  const months = [
    'Jan','Feb','Mar','Apr','May','Jun',
    'Jul','Aug','Sep','Oct','Nov','Dec',
  ];
  return `${String(dt.getDate()).padStart(2, '0')}-${months[dt.getMonth()]}-${String(dt.getFullYear()).slice(-2)}`;
};

const PrintTagihan = forwardRef<HTMLDivElement, { data: TagihanPrintData; preview?: boolean }>(
  ({ data, preview = false }, ref) => {
    // Group SJ by proyek
    const groups: Record<string, SuratJalanPrint[]> = {};
    for (const sj of data.surat_jalan) {
      const key = sj.proyek_nama || 'Lainnya';
      if (!groups[key]) groups[key] = [];
      groups[key].push(sj);
    }

    const proyekEntries = Object.entries(groups);
    const totalPages = proyekEntries.length;
    const grandTotal = data.surat_jalan.reduce(
      (s, sj) => s + sj.total_penjualan,
      0
    );

    return (
      <div
        ref={ref}
        className={preview ? '' : 'print-area'}
        style={preview ? {} : { display: 'none' }}
      >
        {/* One page per proyek */}
        {proyekEntries.map(([proyek, sjList], pageIdx) => {
          const groupTotal = sjList.reduce(
            (s, sj) => s + sj.total_penjualan,
            0
          );
          return (
            <div
              key={pageIdx}
              className={pageIdx < totalPages - 1 ? 'print-page-break' : ''}
              style={{ position: 'relative', padding: '0' }}
            >
              {/* ===== HEADER ===== */}
              <table
                className="no-border"
                style={{ width: '100%', marginBottom: '2pt' }}
              >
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
                    <td
                      style={{
                        width: '40%',
                        verticalAlign: 'top',
                        textAlign: 'right',
                      }}
                    >
                      <div style={{ fontSize: '14pt', fontWeight: 'bold' }}>
                        SURAT TAGIHAN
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
                  marginBottom: '4pt',
                }}
              />

              {/* ===== INFO SECTION ===== */}
              <table
                className="no-border"
                style={{ width: '100%', marginBottom: '4pt' }}
              >
                <tbody>
                  <tr>
                    <td style={{ width: '15%' }}>No. Tagihan</td>
                    <td style={{ width: '2%' }}>:</td>
                    <td style={{ width: '33%', fontWeight: 'bold' }}>
                      {data.no_tagihan}
                    </td>
                    <td style={{ width: '15%' }}>Pelanggan</td>
                    <td style={{ width: '2%' }}>:</td>
                    <td style={{ width: '33%', fontWeight: 'bold' }}>
                      {data.pelanggan_nama}
                    </td>
                  </tr>
                  <tr>
                    <td>Tanggal</td>
                    <td>:</td>
                    <td>{data.tanggal}</td>
                    <td>Alamat</td>
                    <td>:</td>
                    <td>
                      {data.pelanggan_alamat || data.pelanggan_kota || '-'}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Jumlah Tagihan = grand total */}
              <div
                style={{
                  textAlign: 'center',
                  marginBottom: '6pt',
                  fontWeight: 'bold',
                  fontSize: '11pt',
                }}
              >
                Jumlah Tagihan : Rp. {fmt(grandTotal)}
              </div>

              {/* Proyek section */}
              <div
                style={{
                  fontWeight: 'bold',
                  marginBottom: '4pt',
                  borderBottom: '1px solid black',
                  paddingBottom: '2pt',
                }}
              >
                Proyek : {proyek}
              </div>

              {/* ===== ITEMS TABLE ===== */}
              <table style={{ width: '100%', marginBottom: '4pt' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Tanggal</th>
                    <th style={{ textAlign: 'left' }}>No. S.J.</th>
                    <th style={{ textAlign: 'left' }}>Nopol</th>
                    <th style={{ textAlign: 'left' }}>Nama Barang</th>
                    <th style={{ textAlign: 'right' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Harga (Rp.)</th>
                    <th style={{ textAlign: 'center' }}>Satuan</th>
                    <th style={{ textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {sjList.map((sj) => {
                    const items = sj.items || [];
                    if (items.length === 0) {
                      return (
                        <tr key={sj.id}>
                          <td>{fmtDate(sj.tanggal)}</td>
                          <td>{sj.no_surat_jalan}</td>
                          <td>{sj.no_polisi}</td>
                          <td colSpan={5} style={{ textAlign: 'center' }}>
                            -
                          </td>
                        </tr>
                      );
                    }
                    return items.map((item, idx) => {
                      const itemTotal =
                        (item.qty || 0) *
                        ((item.harga || 0) + (item.harga_transport || 0));
                      return (
                        <tr key={`${sj.id}-${idx}`}>
                          {idx === 0 && (
                            <>
                              <td
                                rowSpan={items.length}
                                style={{ verticalAlign: 'top' }}
                              >
                                {fmtDate(sj.tanggal)}
                              </td>
                              <td
                                rowSpan={items.length}
                                style={{ verticalAlign: 'top' }}
                              >
                                {sj.no_surat_jalan}
                              </td>
                              <td
                                rowSpan={items.length}
                                style={{ verticalAlign: 'top' }}
                              >
                                {sj.no_polisi}
                              </td>
                            </>
                          )}
                          <td>{item.barang_nama}</td>
                          <td style={{ textAlign: 'right' }}>
                            {fmt(item.qty)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {fmt(
                              item.harga + (item.harga_transport || 0)
                            )}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {item.satuan}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {fmt(itemTotal)}
                          </td>
                        </tr>
                      );
                    });
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={6}></td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 'bold',
                      }}
                    >
                      Total Proyek :
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 'bold',
                      }}
                    >
                      Rp. {fmt(groupTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* ===== SIGNATURE SECTION ===== */}
              <table
                className="no-border"
                style={{ width: '100%', marginTop: '16pt' }}
              >
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'center', width: '33%' }}>
                      Hormat Kami
                    </td>
                    <td style={{ textAlign: 'center', width: '34%' }}>
                      Diperiksa
                    </td>
                    <td style={{ textAlign: 'center', width: '33%' }}>
                      Diterima
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'center', height: '50pt' }}></td>
                    <td style={{ textAlign: 'center', height: '50pt' }}></td>
                    <td style={{ textAlign: 'center', height: '50pt' }}></td>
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

              {/* Page footer */}
              <div
                style={{
                  marginTop: '8pt',
                  textAlign: 'right',
                  fontSize: '8pt',
                }}
              >
                Halaman {pageIdx + 1} dari {totalPages}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

PrintTagihan.displayName = 'PrintTagihan';
export default PrintTagihan;
