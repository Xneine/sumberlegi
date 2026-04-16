import { useState, useEffect } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';

const JENIS_OPTIONS = ['Batu', 'Pasir', 'Sirtu', 'Bata Merah', 'Buang Tanah', 'Sewa'];
const SATUAN_OPTIONS = ['Ritase', 'M3', 'Biji', 'Harian'];

interface Barang {
  id: number; nama: string; jenis: string; satuan: string; harga_harian: number;
  keterangan: string; status: number;
}

const emptyForm = { nama: '', jenis: 'Batu', satuan: 'Ritase', harga_harian: 0, keterangan: '', status: 1 };

export default function BarangPage() {
  const [data, setData] = useState<Barang[]>([]);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Barang | null>(null);
  const [deleteItem, setDeleteItem] = useState<Barang | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (filterJenis) params.jenis = filterJenis;
      const res = await api.list<Barang>(api.barang, params);
      setData(res);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, filterJenis]);

  const parseSatuan = (s: string): string[] => {
    try { return JSON.parse(s); } catch { return []; }
  };

  const openAdd = () => { setEditItem(null); setForm({ ...emptyForm }); setModalOpen(true); };
  const openEdit = (item: Barang) => {
    setEditItem(item);
    const sat = parseSatuan(item.satuan);
    setForm({ nama: item.nama, jenis: item.jenis, satuan: sat[0] || 'Ritase', harga_harian: item.harga_harian, keterangan: item.keterangan, status: item.status });
    setModalOpen(true);
  };

  const selectSatuan = (s: string) => {
    setForm(f => ({ ...f, satuan: s, harga_harian: s !== 'Harian' ? 0 : f.harga_harian }));
  };

  const save = async () => {
    try {
      const payload = { ...form, satuan: JSON.stringify([form.satuan]) };
      if (editItem) { await api.update(api.barang, editItem.id, payload); }
      else { await api.create(api.barang, payload); }
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.barang, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Barang</h1>
        <Button onClick={openAdd}><Plus size={16} /> Tambah</Button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Cari barang..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50" />
        </div>
        <select value={filterJenis} onChange={e => setFilterJenis(e.target.value)}
          className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
          <option value="">Semua Jenis</option>
          {JENIS_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
        </select>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">Nama</th>
            <th className="text-left px-4 py-3 font-medium">Jenis</th>
            <th className="text-left px-4 py-3 font-medium">Satuan</th>
            <th className="text-right px-4 py-3 font-medium">Harga Harian</th>
            <th className="text-center px-4 py-3 font-medium">Status</th>
            <th className="text-center px-4 py-3 font-medium w-24">Aksi</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Memuat...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Tidak ada data</td></tr>
            ) : data.map(item => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-slate-700/30 dark:hover:bg-slate-700/20">
                <td className="px-4 py-3 font-medium">{item.nama}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400">{item.jenis}</span>
                </td>
                <td className="px-4 py-3 text-slate-400">{parseSatuan(item.satuan)[0] || '-'}</td>
                <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-300">{item.harga_harian > 0 ? `Rp. ${item.harga_harian.toLocaleString('id-ID')}` : '-'}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.status ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-600/30 text-slate-500'}`}>
                    {item.status ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-amber-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-amber-400"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Barang' : 'Tambah Barang'}>
        <div className="space-y-4">
          <Input label="Nama Barang" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Jenis</label>
            <select value={form.jenis} onChange={e => setForm({ ...form, jenis: e.target.value })}
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
              {JENIS_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-2">Satuan</label>
            <div className="flex flex-wrap gap-3">
              {SATUAN_OPTIONS.map(s => (
                <label key={s} className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-slate-300 cursor-pointer">
                  <input type="radio" name="satuan" checked={form.satuan === s} onChange={() => selectSatuan(s)} className="accent-amber-500" />
                  {s}
                </label>
              ))}
            </div>
          </div>
          {form.satuan === 'Harian' && (
            <Input label="Harga Harian" type="number" prefix="Rp." value={form.harga_harian || ''} onChange={e => setForm({ ...form, harga_harian: Number(e.target.value) })} />
          )}
          <Input label="Keterangan" value={form.keterangan} onChange={e => setForm({ ...form, keterangan: e.target.value })} as="textarea" />
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
            <input type="checkbox" checked={!!form.status} onChange={e => setForm({ ...form, status: e.target.checked ? 1 : 0 })} className="accent-amber-500" />
            Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={!form.nama}>{editItem ? 'Update' : 'Simpan'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Barang" message={`Yakin hapus "${deleteItem?.nama}"?`} />
    </div>
  );
}
