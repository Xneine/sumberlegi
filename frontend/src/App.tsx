import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import WilayahPage from './pages/master/Wilayah';
import BarangPage from './pages/master/Barang';
import PelangganPage from './pages/master/Pelanggan';
import HargaBeliMuatanPage from './pages/master/HargaBeliMuatan';
import HargaJualMuatanPage from './pages/master/HargaJualMuatan';
import SuratJalanPage from './pages/transaksi/SuratJalan';
import Placeholder from './pages/master/Placeholder';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Dashboard */}
          <Route path="/" element={<Dashboard />} />

          {/* Master */}
          <Route path="/master/wilayah" element={<WilayahPage />} />
          <Route path="/master/barang" element={<BarangPage />} />
          <Route path="/master/pelanggan" element={<PelangganPage />} />
          <Route path="/master/harga-beli-muatan" element={<HargaBeliMuatanPage />} />
          <Route path="/master/harga-jual-muatan" element={<HargaJualMuatanPage />} />
          <Route path="/master/mobil-armada" element={<Placeholder title="Mobil / Armada" />} />
          <Route path="/master/sopir" element={<Placeholder title="Sopir" />} />
          <Route path="/master/proyek" element={<Placeholder title="Proyek" />} />
          <Route path="/master/sparepart" element={<Placeholder title="Sparepart" />} />

          {/* Transaksi */}
          <Route path="/transaksi/surat-jalan" element={<SuratJalanPage />} />
          <Route path="/transaksi/pembelian-sparepart" element={<Placeholder title="Pembelian Sparepart" />} />
          <Route path="/transaksi/pemakaian-sparepart" element={<Placeholder title="Pemakaian Sparepart" />} />
          <Route path="/transaksi/surat-tagihan" element={<Placeholder title="Surat Tagihan" />} />
          <Route path="/transaksi/pembayaran-tagihan" element={<Placeholder title="Pembayaran Tagihan" />} />
          <Route path="/transaksi/pemakaian-solar" element={<Placeholder title="Pemakaian Solar" />} />
          <Route path="/transaksi/biaya-lain" element={<Placeholder title="Biaya Lain-lain" />} />
          <Route path="/transaksi/gaji-sopir" element={<Placeholder title="Gaji Sopir" />} />

          {/* Laporan */}
          <Route path="/laporan/ritase" element={<Placeholder title="Laporan Ritase" />} />
          <Route path="/laporan/keuangan" element={<Placeholder title="Laporan Keuangan" />} />
          <Route path="/laporan/solar" element={<Placeholder title="Laporan Solar" />} />

          {/* Utilitas */}
          <Route path="/utilitas/pengaturan" element={<Placeholder title="Pengaturan Sistem" />} />
          <Route path="/utilitas/backup" element={<Placeholder title="Backup Data" />} />

          {/* Koreksi */}
          <Route path="/koreksi/data" element={<Placeholder title="Koreksi Data" />} />
          <Route path="/koreksi/transaksi" element={<Placeholder title="Koreksi Transaksi" />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
