import { useState, useEffect } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';

interface Proyek {
  id: number; nama: string; pelanggan_id: number; wilayah_id: number;
  pengawas: string; telepon_pengawas: string; alamat_proyek: string;
  keterangan: string; status: number; pelanggan_nama: string; wilayah_nama: string;
}
interface Option { id: number; nama: string; }

const emptyForm = { nama: '', pelanggan_id: 0, wilayah_id: 0, pengawas: '', telepon_pengawas: '', alamat_proyek: '', keterangan: '', status: 1 };

export default function ProyekPage() {
  const [data, setData] = useState<Proyek[]>([]);
  const [pelangganList, setPelangganList] = useState<Option[]>([]);
  const [wilayahList, setWilayahList] = useState<Option[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Proyek | null>(null);
  const [deleteItem, setDeleteItem] = useState<Proyek | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      setData(await api.list<Proyek>(api.proyek, params));
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadOptions = async () => {
    try {
      const [p, w] = await Promise.all([
        api.list<Option>(api.pelanggan, { status: '1' }),
        api.list<Option>(api.wilayah, { status: '1' }),
      ]);
      setPelangganList(p); setWilayahList(w);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); loadOptions(); }, [search]);

  const openAdd = () => { setEditItem(null); setForm({ ...emptyForm }); setModalOpen(true); };
  const openEdit = (item: Proyek) => {
    setEditItem(item);
    setForm({ nama: item.nama, pelanggan_id: item.pelanggan_id, wilayah_id: item.wilayah_id, pengawas: item.pengawas, telepon_pengawas: item.telepon_pengawas, alamat_proyek: item.alamat_proyek, keterangan: item.keterangan, status: item.status });
    setModalOpen(true);
  };

  const save = async () => {
    try {
      if (editItem) { await api.update(api.proyek, editItem.id, form); }
      else { await api.create(api.proyek, form); }
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.proyek, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Proyek</h1>
        <Button onClick={openAdd}><Plus size={16} /> Tambah</Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Cari proyek..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">Nama Proyek</th>
            <th className="text-left px-4 py-3 font-medium">Pelanggan</th>
            <th className="text-left px-4 py-3 font-medium">Wilayah</th>
            <th className="text-left px-4 py-3 font-medium">Pengawas</th>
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
                <td className="px-4 py-3 text-slate-400">{item.pelanggan_nama}</td>
                <td className="px-4 py-3 text-slate-400">{item.wilayah_nama}</td>
                <td className="px-4 py-3 text-slate-400">{item.pengawas || '-'}</td>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Proyek' : 'Tambah Proyek'}>
        <div className="space-y-4">
          <Input label="Nama Proyek" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Pelanggan <span className="text-amber-400">*</span></label>
              <select value={form.pelanggan_id} onChange={e => setForm({ ...form, pelanggan_id: Number(e.target.value) })}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Pelanggan --</option>
                {pelangganList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Wilayah <span className="text-amber-400">*</span></label>
              <select value={form.wilayah_id} onChange={e => setForm({ ...form, wilayah_id: Number(e.target.value) })}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Wilayah --</option>
                {wilayahList.map(w => <option key={w.id} value={w.id}>{w.nama}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Pengawas Proyek" value={form.pengawas} onChange={e => setForm({ ...form, pengawas: e.target.value })} />
            <Input label="Telepon Pengawas" value={form.telepon_pengawas} onChange={e => setForm({ ...form, telepon_pengawas: e.target.value })} />
          </div>
          <Input label="Alamat Proyek" value={form.alamat_proyek} onChange={e => setForm({ ...form, alamat_proyek: e.target.value })} />
          <Input label="Keterangan" value={form.keterangan} onChange={e => setForm({ ...form, keterangan: e.target.value })} as="textarea" />
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
            <input type="checkbox" checked={!!form.status} onChange={e => setForm({ ...form, status: e.target.checked ? 1 : 0 })} className="accent-amber-500" />
            Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={!form.nama || !form.pelanggan_id || !form.wilayah_id}>{editItem ? 'Update' : 'Simpan'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Proyek" message={`Yakin hapus "${deleteItem?.nama}"?`} />
    </div>
  );
}
