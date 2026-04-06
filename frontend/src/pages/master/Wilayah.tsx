import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { wilayahData as initialData, type Wilayah } from '../../data/dummyData';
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

export default function WilayahPage() {
  const [data, setData] = useState<Wilayah[]>(initialData);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Wilayah | null>(null);
  const [form, setForm] = useState({ nama: '', keterangan: '', status: true });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Wilayah | null>(null);

  // Filter & paginate
  const filtered = useMemo(() => {
    return data.filter((w) =>
      w.nama.toLowerCase().includes(search.toLowerCase()) ||
      w.keterangan.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Handlers
  const openAdd = () => {
    setEditItem(null);
    setForm({ nama: '', keterangan: '', status: true });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEdit = (item: Wilayah) => {
    setEditItem(item);
    setForm({ nama: item.nama, keterangan: item.keterangan, status: item.status === 'Aktif' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nama.trim()) newErrors.nama = 'Nama wilayah wajib diisi';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (editItem) {
      setData((prev) =>
        prev.map((w) =>
          w.id === editItem.id
            ? { ...w, nama: form.nama.trim(), keterangan: form.keterangan.trim(), status: form.status ? 'Aktif' : 'Nonaktif' }
            : w
        )
      );
    } else {
      const newId = Math.max(...data.map((w) => w.id), 0) + 1;
      setData((prev) => [
        ...prev,
        { id: newId, nama: form.nama.trim(), keterangan: form.keterangan.trim(), status: form.status ? 'Aktif' : 'Nonaktif' },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setData((prev) => prev.filter((w) => w.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const columns: Column<Wilayah>[] = [
    {
      key: 'no',
      label: 'No',
      className: 'w-16',
      render: (_, i) => <span className="text-slate-400">{(currentPage - 1) * ITEMS_PER_PAGE + i + 1}</span>,
    },
    { key: 'nama', label: 'Nama Wilayah', sortable: true },
    { key: 'keterangan', label: 'Keterangan', render: (item) => <span className="text-slate-400">{item.keterangan}</span> },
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Wilayah</h1>
          <p className="text-sm text-slate-400 mt-1">Kelola data wilayah pengiriman</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} />
          Tambah Wilayah
        </Button>
      </div>

      {/* Search */}
      <div className="max-w-sm">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari wilayah..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState title="Wilayah tidak ditemukan" message="Coba ubah kata kunci pencarian Anda." />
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
        title={editItem ? 'Edit Wilayah' : 'Tambah Wilayah'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSave}>Simpan</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nama Wilayah"
            required
            placeholder="Masukkan nama wilayah"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            error={errors.nama}
            onClear={() => setForm({ ...form, nama: '' })}
          />
          <Textarea
            label="Keterangan"
            placeholder="Keterangan tambahan (opsional)"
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
        message={`Yakin ingin menghapus wilayah "${deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}
