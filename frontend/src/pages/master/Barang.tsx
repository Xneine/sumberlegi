import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { barangData as initialData, type Barang } from '../../data/dummyData';
import Table, { type Column } from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input, { Textarea } from '../../components/ui/Input';
import Toggle from '../../components/ui/Toggle';
import Modal from '../../components/ui/Modal';
import ConfirmModal from '../../components/shared/ConfirmModal';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';

const ITEMS_PER_PAGE = 10;
const JENIS_OPTIONS = ['ALL', 'PASIR', 'BATU', 'BATA MERAH'] as const;
const SATUAN_OPTIONS = ['Ritase', 'M3', 'Biji', 'Harian'];

export default function BarangPage() {
  const [data, setData] = useState<Barang[]>(initialData);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Barang | null>(null);
  const [form, setForm] = useState({
    nama: '',
    jenis: '' as Barang['jenis'] | '',
    satuan: [] as string[],
    hargaHarian: 0,
    keterangan: '',
    status: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Barang | null>(null);

  // Filter & paginate
  const filtered = useMemo(() => {
    return data.filter((b) => {
      const matchSearch = b.nama.toLowerCase().includes(search.toLowerCase());
      const matchJenis = filterJenis === 'ALL' || b.jenis === filterJenis;
      return matchSearch && matchJenis;
    });
  }, [data, search, filterJenis]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const openAdd = () => {
    setEditItem(null);
    setForm({ nama: '', jenis: '', satuan: [], hargaHarian: 0, keterangan: '', status: true });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEdit = (item: Barang) => {
    setEditItem(item);
    setForm({
      nama: item.nama,
      jenis: item.jenis,
      satuan: [...item.satuan],
      hargaHarian: item.hargaHarian || 0,
      keterangan: item.keterangan,
      status: item.status === 'Aktif',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nama.trim()) newErrors.nama = 'Nama barang wajib diisi';
    if (!form.jenis) newErrors.jenis = 'Jenis barang wajib dipilih';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const item: Barang = {
      id: editItem?.id ?? Math.max(...data.map((b) => b.id), 0) + 1,
      nama: form.nama.trim(),
      jenis: form.jenis as Barang['jenis'],
      satuan: form.satuan,
      hargaHarian: form.satuan.includes('Harian') ? form.hargaHarian : undefined,
      keterangan: form.keterangan.trim(),
      status: form.status ? 'Aktif' : 'Nonaktif',
    };

    if (editItem) {
      setData((prev) => prev.map((b) => (b.id === editItem.id ? item : b)));
    } else {
      setData((prev) => [...prev, item]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setData((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const toggleSatuan = (s: string) => {
    setForm((prev) => ({
      ...prev,
      satuan: prev.satuan.includes(s) ? prev.satuan.filter((x) => x !== s) : [...prev.satuan, s],
    }));
  };

  const columns: Column<Barang>[] = [
    {
      key: 'no',
      label: 'No',
      className: 'w-16',
      render: (_, i) => <span className="text-slate-400">{(currentPage - 1) * ITEMS_PER_PAGE + i + 1}</span>,
    },
    { key: 'nama', label: 'Nama Barang', sortable: true },
    {
      key: 'jenis',
      label: 'Jenis',
      sortable: true,
      render: (item) => (
        <Badge variant={item.jenis === 'PASIR' ? 'info' : item.jenis === 'BATU' ? 'neutral' : 'warning'}>
          {item.jenis}
        </Badge>
      ),
    },
    {
      key: 'satuan',
      label: 'Satuan',
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {item.satuan.map((s) => (
            <span
              key={s}
              className="px-2 py-0.5 text-xs bg-slate-700/60 text-slate-300 rounded-md border border-slate-600/40"
            >
              {s}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (item) => (
        <Badge variant={item.status === 'Aktif' ? 'success' : 'danger'}>{item.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      className: 'w-28',
      render: (item) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); openEdit(item); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteTarget(item); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Barang</h1>
          <p className="text-sm text-slate-400 mt-1">Kelola data master barang</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} />
          Tambah Barang
        </Button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari barang..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
          />
        </div>
        <select
          value={filterJenis}
          onChange={(e) => { setFilterJenis(e.target.value); setCurrentPage(1); }}
          className="px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
        >
          {JENIS_OPTIONS.map((j) => (
            <option key={j} value={j}>{j === 'ALL' ? 'Semua Jenis' : j}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState title="Barang tidak ditemukan" message="Coba ubah kata kunci atau filter." />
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

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editItem ? 'Edit Barang' : 'Tambah Barang'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSave}>Simpan</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nama Barang"
            required
            placeholder="Masukkan nama barang"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            error={errors.nama}
            onClear={() => setForm({ ...form, nama: '' })}
          />

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-300">
              Jenis <span className="text-amber-400">*</span>
            </label>
            <select
              value={form.jenis}
              onChange={(e) => setForm({ ...form, jenis: e.target.value as Barang['jenis'] })}
              className={`w-full px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer ${
                form.jenis
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-amber-400/20 border-amber-400/40 text-slate-400'
              }`}
            >
              <option value="">-- Pilih Jenis --</option>
              <option value="PASIR">PASIR</option>
              <option value="BATU">BATU</option>
              <option value="BATA MERAH">BATA MERAH</option>
            </select>
            {errors.jenis && <p className="text-xs text-red-400">{errors.jenis}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Satuan</label>
            <div className="flex flex-wrap gap-2">
              {SATUAN_OPTIONS.map((s) => (
                <label
                  key={s}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                    form.satuan.includes(s)
                      ? 'bg-amber-400/15 border-amber-400/40 text-amber-400'
                      : 'bg-slate-700 border-slate-600 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.satuan.includes(s)}
                    onChange={() => toggleSatuan(s)}
                    className="sr-only"
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>

          {form.satuan.includes('Harian') && (
            <Input
              label="Harga Harian"
              prefix="Rp."
              type="number"
              value={form.hargaHarian || ''}
              onChange={(e) => setForm({ ...form, hargaHarian: Number(e.target.value) })}
              placeholder="0"
            />
          )}

          <Textarea
            label="Keterangan"
            placeholder="Keterangan (opsional)"
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
          />

          <Toggle
            label={form.status ? 'Aktif' : 'Nonaktif'}
            checked={form.status}
            onChange={(val) => setForm({ ...form, status: val })}
          />
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={`Yakin ingin menghapus barang "${deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}
