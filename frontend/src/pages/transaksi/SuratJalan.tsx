import { useState, useMemo } from 'react';
import { Plus, Eye, Pencil, Trash2, Search, Calendar } from 'lucide-react';
import { suratJalanData as initialData, sopirData, wilayahData, type SuratJalan } from '../../data/dummyData';
import Table, { type Column } from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmModal from '../../components/shared/ConfirmModal';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';

const ITEMS_PER_PAGE = 10;

export default function SuratJalanPage() {
  const [data, setData] = useState<SuratJalan[]>(initialData);
  const [search, setSearch] = useState('');
  const [filterSopir, setFilterSopir] = useState('');
  const [filterWilayah, setFilterWilayah] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [detailItem, setDetailItem] = useState<SuratJalan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SuratJalan | null>(null);

  const filtered = useMemo(() => {
    return data.filter((sj) => {
      const matchSearch =
        sj.noSJ.toLowerCase().includes(search.toLowerCase()) ||
        sj.pelanggan.toLowerCase().includes(search.toLowerCase()) ||
        sj.barang.toLowerCase().includes(search.toLowerCase());
      const matchSopir = !filterSopir || sj.sopir === filterSopir;
      const matchWilayah = !filterWilayah || sj.wilayah === filterWilayah;
      const matchDateFrom = !filterDateFrom || sj.tanggal >= filterDateFrom;
      const matchDateTo = !filterDateTo || sj.tanggal <= filterDateTo;
      return matchSearch && matchSopir && matchWilayah && matchDateFrom && matchDateTo;
    });
  }, [data, search, filterSopir, filterWilayah, filterDateFrom, filterDateTo]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleDelete = () => {
    if (deleteTarget) {
      setData((prev) => prev.filter((sj) => sj.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'Selesai') return 'success';
    if (status === 'Proses') return 'warning';
    return 'danger';
  };

  const columns: Column<SuratJalan>[] = [
    {
      key: 'noSJ',
      label: 'No SJ',
      sortable: true,
      render: (item) => <span className="text-amber-400 font-semibold">{item.noSJ}</span>,
    },
    { key: 'tanggal', label: 'Tanggal', sortable: true },
    { key: 'sopir', label: 'Sopir', sortable: true },
    { key: 'pelanggan', label: 'Pelanggan', sortable: true },
    { key: 'proyek', label: 'Proyek', render: (item) => <span className="text-slate-400 text-xs">{item.proyek}</span> },
    { key: 'barang', label: 'Barang' },
    {
      key: 'wilayah',
      label: 'Wilayah',
      render: (item) => <Badge variant="info">{item.wilayah}</Badge>,
    },
    {
      key: 'ritase',
      label: 'Ritase',
      className: 'text-center',
      render: (item) => <span className="font-medium">{item.ritase}</span>,
    },
    {
      key: 'volume',
      label: 'Volume',
      className: 'text-center',
      render: (item) => <span className="font-medium">{item.volume > 0 ? item.volume.toFixed(1) : '-'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (item) => <Badge variant={statusVariant(item.status)}>{item.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Aksi',
      className: 'w-36',
      render: (item) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setDetailItem(item); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors cursor-pointer"
            title="Detail"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-700 transition-colors cursor-pointer"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteTarget(item); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors cursor-pointer"
            title="Hapus"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Surat Jalan</h1>
          <p className="text-sm text-slate-400 mt-1">Kelola transaksi surat jalan</p>
        </div>
        <Button>
          <Plus size={16} />
          Buat Surat Jalan
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Tanggal Dari</label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => { setFilterDateFrom(e.target.value); setCurrentPage(1); }}
                className="pl-9 pr-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Tanggal Sampai</label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => { setFilterDateTo(e.target.value); setCurrentPage(1); }}
                className="pl-9 pr-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Sopir</label>
            <select
              value={filterSopir}
              onChange={(e) => { setFilterSopir(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              <option value="">Semua Sopir</option>
              {sopirData.map((s) => (
                <option key={s.id} value={s.nama}>{s.nama}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-medium">Wilayah</label>
            <select
              value={filterWilayah}
              onChange={(e) => { setFilterWilayah(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            >
              <option value="">Semua Wilayah</option>
              {wilayahData.filter((w) => w.status === 'Aktif').map((w) => (
                <option key={w.id} value={w.nama}>{w.nama}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-slate-400 font-medium block mb-1">Pencarian</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari No SJ, pelanggan, barang..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-700 border border-slate-600 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState title="Surat Jalan tidak ditemukan" message="Coba ubah filter atau kata kunci pencarian." />
      ) : (
        <>
          <Table columns={columns} data={paginated} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={`Detail ${detailItem?.noSJ || ''}`}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setDetailItem(null)}>Tutup</Button>}
      >
        {detailItem && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'No Surat Jalan', value: detailItem.noSJ },
              { label: 'Tanggal', value: detailItem.tanggal },
              { label: 'Sopir', value: detailItem.sopir },
              { label: 'Pelanggan', value: detailItem.pelanggan },
              { label: 'Proyek', value: detailItem.proyek },
              { label: 'Barang', value: detailItem.barang },
              { label: 'Wilayah', value: detailItem.wilayah },
              { label: 'Ritase', value: String(detailItem.ritase) },
              { label: 'Volume (M³)', value: detailItem.volume > 0 ? detailItem.volume.toFixed(1) : '-' },
              { label: 'Status', value: detailItem.status },
            ].map((field) => (
              <div key={field.label} className="space-y-1">
                <p className="text-xs text-slate-500 uppercase tracking-wider">{field.label}</p>
                <p className="text-sm text-white font-medium">
                  {field.label === 'Status' ? (
                    <Badge variant={statusVariant(field.value)}>{field.value}</Badge>
                  ) : (
                    field.value
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={`Yakin ingin menghapus surat jalan "${deleteTarget?.noSJ}"? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}
