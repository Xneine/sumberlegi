import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import WilayahPage from './pages/master/Wilayah';
import BarangPage from './pages/master/Barang';
import MobilPage from './pages/master/Mobil';
import SopirPage from './pages/master/Sopir';
import PelangganPage from './pages/master/Pelanggan';
import ProyekPage from './pages/master/Proyek';
import SparepartPage from './pages/master/Sparepart';
import HargaJualPage from './pages/master/HargaJual';
import SuratJalanPage from './pages/transaksi/SuratJalan';
import SuratTagihanPage from './pages/transaksi/SuratTagihan';

export default function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />

          {/* Master */}
          <Route path="/master/barang" element={<BarangPage />} />
          <Route path="/master/mobil" element={<MobilPage />} />
          <Route path="/master/sopir" element={<SopirPage />} />
          <Route path="/master/pelanggan" element={<PelangganPage />} />
          <Route path="/master/proyek" element={<ProyekPage />} />
          <Route path="/master/sparepart" element={<SparepartPage />} />
          <Route path="/master/wilayah" element={<WilayahPage />} />
          <Route path="/master/harga-jual" element={<HargaJualPage />} />

          {/* Transaksi */}
          <Route path="/transaksi/surat-jalan" element={<SuratJalanPage />} />
          <Route path="/transaksi/surat-tagihan" element={<SuratTagihanPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}
