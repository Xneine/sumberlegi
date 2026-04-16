import { useState, useEffect } from 'react';
import { Package, Truck, Users, FileText } from 'lucide-react';
import { api } from '../api';

interface Stats { barang: number; mobil: number; pelanggan: number; suratJalan: number; }

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ barang: 0, mobil: 0, pelanggan: 0, suratJalan: 0 });

  useEffect(() => {
    (async () => {
      try {
        const [b, m, p, sj] = await Promise.all([
          api.list<any>(api.barang),
          api.list<any>(api.mobil),
          api.list<any>(api.pelanggan),
          api.list<any>(api.suratJalan),
        ]);
        setStats({ barang: b.length, mobil: m.length, pelanggan: p.length, suratJalan: sj.length });
      } catch(e) { console.error(e); }
    })();
  }, []);

  const cards = [
    { label: 'Total Barang', value: stats.barang, icon: Package, color: 'from-blue-500 to-blue-700' },
    { label: 'Total Mobil', value: stats.mobil, icon: Truck, color: 'from-emerald-500 to-emerald-700' },
    { label: 'Total Pelanggan', value: stats.pelanggan, icon: Users, color: 'from-amber-500 to-amber-700' },
    { label: 'Surat Jalan', value: stats.suratJalan, icon: FileText, color: 'from-purple-500 to-purple-700' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center`}>
              <c.icon size={22} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{c.value}</p>
              <p className="text-xs text-gray-500 dark:text-slate-500">{c.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 p-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-2">Selamat Datang</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Gunakan menu <span className="text-amber-400 font-medium">Master</span> untuk mengelola data barang, mobil, pelanggan, dsb.
          Gunakan menu <span className="text-amber-400 font-medium">Transaksi</span> untuk membuat surat jalan dan surat tagihan.
        </p>
      </div>
    </div>
  );
}
