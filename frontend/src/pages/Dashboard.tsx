import { Users, Package, MapPin, FileText, TrendingUp, ArrowRight } from 'lucide-react';
import { suratJalanData } from '../data/dummyData';
import Badge from '../components/ui/Badge';

const stats = [
  { label: 'Total Pelanggan', value: 9, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { label: 'Total Barang', value: 20, icon: Package, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { label: 'Total Wilayah', value: 15, icon: MapPin, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { label: 'Transaksi Bulan Ini', value: 47, icon: FileText, color: 'text-amber-400', bg: 'bg-amber-500/10' },
];

const ritasePerWilayah = [
  { wilayah: 'JEMBER', ritase: 45 },
  { wilayah: 'MANGLI', ritase: 32 },
  { wilayah: 'AMBULU', ritase: 28 },
  { wilayah: 'WIROLEGI', ritase: 21 },
  { wilayah: 'PATRANG', ritase: 18 },
];

export default function Dashboard() {
  const maxRitase = Math.max(...ritasePerWilayah.map(r => r.ritase));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">Ringkasan data operasional terkini</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon size={20} className={stat.color} />
              </div>
              <TrendingUp size={16} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar Chart — Ritase per Wilayah */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Ritase per Wilayah</h2>
              <p className="text-xs text-slate-400 mt-0.5">Top 5 wilayah aktif</p>
            </div>
          </div>
          <div className="space-y-4">
            {ritasePerWilayah.map((item) => (
              <div key={item.wilayah} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300 font-medium">{item.wilayah}</span>
                  <span className="text-amber-400 font-semibold">{item.ritase}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-700"
                    style={{ width: `${(item.ritase / maxRitase) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Surat Jalan */}
        <div className="lg:col-span-3 bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Surat Jalan Terbaru</h2>
              <p className="text-xs text-slate-400 mt-0.5">5 transaksi terakhir</p>
            </div>
            <button className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer">
              Lihat Semua <ArrowRight size={12} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">No SJ</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">Tanggal</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">Sopir</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">Pelanggan</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">Wilayah</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {suratJalanData.map((sj) => (
                  <tr key={sj.id} className="hover:bg-slate-700/40 transition-colors">
                    <td className="py-2.5 text-amber-400 font-medium">{sj.noSJ}</td>
                    <td className="py-2.5 text-slate-300">{sj.tanggal}</td>
                    <td className="py-2.5 text-slate-300">{sj.sopir}</td>
                    <td className="py-2.5 text-slate-300">{sj.pelanggan}</td>
                    <td className="py-2.5 text-slate-300">{sj.wilayah}</td>
                    <td className="py-2.5">
                      <Badge variant={sj.status === 'Selesai' ? 'success' : sj.status === 'Proses' ? 'warning' : 'danger'}>
                        {sj.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
