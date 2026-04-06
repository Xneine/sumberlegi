import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { pelangganData as initialData, wilayahData, type Pelanggan } from '../../data/dummyData';
import Table, { type Column } from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Toggle from '../../components/ui/Toggle';
import Modal from '../../components/ui/Modal';
import SearchableSelect from '../../components/ui/SearchableSelect';
import ConfirmModal from '../../components/shared/ConfirmModal';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';

const ITEMS_PER_PAGE = 10;

export default function PelangganPage() {
  const [data, setData] = useState<Pelanggan[]>(initialData);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Pelanggan | null>(null);
  const [form, setForm] = useState({ nama: '', wilayah: '', status: true });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Pelanggan | null>(null);

  const filtered = useMemo(() => {
    return data.filter((p) =>
      p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.wilayah.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const wilayahOptions = wilayahData
    .filter((w) => w.status === 'Aktif')
    .map((w) => ({ value: w.nama, label: w.nama }));

  const openAdd = () => {
    setEditItem(null);
    setForm({ nama: '', wilayah: '', status: true });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEdit = (item: Pelanggan) => {
    setEditItem(item);
    setForm({ nama: item.nama, wilayah: item.wilayah, status: item.status === 'Aktif' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nama.trim()) newErrors.nama = 'Nama pelanggan wajib diisi';
    if (!form.wilayah) newErrors.wilayah = 'Wilayah wajib dipilih';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (editItem) {
      setData((prev) =>
        prev.map((p) =>
          p.id === editItem.id
            ? { ...p, nama: form.nama.trim(), wilayah: form.wilayah, status: form.status ? 'Aktif' : 'Nonaktif' }
            : p
        )
      );
    } else {
      const newId = Math.max(...data.map((p) => p.id), 0) + 1;
      setData((prev) => [
        ...prev,
        { id: newId, nama: form.nama.trim(), wilayah: form.wilayah, status: form.status ? 'Aktif' : 'Nonaktif' },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setData((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  };

  const columns: Column<Pelanggan>[] = [
    {
      key: 'no',
      label: 'No',
      className: 'w-16',
      render: (_, i) => <span className="text-slate-400">{(currentPage - 1) * ITEMS_PER_PAGE + i + 1}</span>,
    },
    { key: 'nama', label: 'Nama Pelanggan', sortable: true },
    {
      key: 'wilayah',
      label: 'Wilayah',
      sortable: true,
      render: (item) => <Badge variant="info">{item.wilayah}</Badge>,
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pelanggan</h1>
          <p className="text-sm text-slate-400 mt-1">Kelola data pelanggan</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} />
          Tambah Pelanggan
        </Button>
      </div>

      <div className="max-w-sm">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pelanggan..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Pelanggan tidak ditemukan" message="Coba ubah kata kunci pencarian." />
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editItem ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
            <Button onClick={handleSave}>Simpan</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nama Pelanggan"
            required
            placeholder="Masukkan nama pelanggan"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            error={errors.nama}
            onClear={() => setForm({ ...form, nama: '' })}
          />
          <SearchableSelect
            label="Wilayah"
            required
            options={wilayahOptions}
            value={form.wilayah}
            onChange={(val) => setForm({ ...form, wilayah: val })}
            placeholder="Pilih wilayah..."
            error={errors.wilayah}
          />
          <Toggle
            label={form.status ? 'Aktif' : 'Nonaktif'}
            checked={form.status}
            onChange={(val) => setForm({ ...form, status: val })}
          />
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={`Yakin ingin menghapus pelanggan "${deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
      />
    </div>
  );
}
