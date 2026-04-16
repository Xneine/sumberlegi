import { useState, useEffect } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';

const JENIS_MOBIL = ['Colt Diesel', 'Dump Truck', 'Fuso', 'Tronton', 'Pickup', 'Lainnya'];

interface Mobil {
  id: number; no_polisi: string; merk: string; jenis: string; isi_silinder: number;
  tahun_produksi: number; tahun_rakit: number; warna: string; no_rangka: string;
  no_mesin: string; nama_bpkb: string; perpanjangan_stnk: string; perpanjangan_kir: string; status: number;
}

const emptyForm = {
  no_polisi: '', merk: '', jenis: 'Colt Diesel', isi_silinder: 0,
  tahun_produksi: 2024, tahun_rakit: 2024, warna: '', no_rangka: '', no_mesin: '',
  nama_bpkb: '', perpanjangan_stnk: '', perpanjangan_kir: '', status: 1,
};

export default function MobilPage() {
  const [data, setData] = useState<Mobil[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Mobil | null>(null);
  const [deleteItem, setDeleteItem] = useState<Mobil | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      setData(await api.list<Mobil>(api.mobil, params));
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const openAdd = () => { setEditItem(null); setForm({ ...emptyForm }); setModalOpen(true); };
  const openEdit = (item: Mobil) => {
    setEditItem(item);
    setForm({ no_polisi: item.no_polisi, merk: item.merk, jenis: item.jenis, isi_silinder: item.isi_silinder,
      tahun_produksi: item.tahun_produksi, tahun_rakit: item.tahun_rakit, warna: item.warna,
      no_rangka: item.no_rangka, no_mesin: item.no_mesin, nama_bpkb: item.nama_bpkb,
      perpanjangan_stnk: item.perpanjangan_stnk, perpanjangan_kir: item.perpanjangan_kir, status: item.status });
    setModalOpen(true);
  };

  const save = async () => {
    try {
      if (editItem) { await api.update(api.mobil, editItem.id, form); }
      else { await api.create(api.mobil, form); }
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.mobil, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  const f = (v: string) => setForm(prev => ({ ...prev, ...{ [v]: '' } }));
  void f; // suppress unused

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mobil / Armada</h1>
        <Button onClick={openAdd}><Plus size={16} /> Tambah</Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Cari no. polisi / merk..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">No. Polisi</th>
            <th className="text-left px-4 py-3 font-medium">Merk</th>
            <th className="text-left px-4 py-3 font-medium">Jenis</th>
            <th className="text-left px-4 py-3 font-medium">STNK</th>
            <th className="text-left px-4 py-3 font-medium">KIR</th>
            <th className="text-center px-4 py-3 font-medium">Status</th>
            <th className="text-center px-4 py-3 font-medium w-24">Aksi</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Memuat...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Tidak ada data</td></tr>
            ) : data.map(item => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-slate-700/30 dark:hover:bg-slate-700/20">
                <td className="px-4 py-3 font-medium font-mono">{item.no_polisi}</td>
                <td className="px-4 py-3">{item.merk || '-'}</td>
                <td className="px-4 py-3 text-slate-400">{item.jenis}</td>
                <td className="px-4 py-3 text-slate-400">{item.perpanjangan_stnk || '-'}</td>
                <td className="px-4 py-3 text-slate-400">{item.perpanjangan_kir || '-'}</td>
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
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Mobil' : 'Tambah Mobil'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Input label="No. Polisi" required value={form.no_polisi} onChange={e => setForm({ ...form, no_polisi: e.target.value.toUpperCase() })} />
          <Input label="Merk" value={form.merk} onChange={e => setForm({ ...form, merk: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Jenis</label>
            <select value={form.jenis} onChange={e => setForm({ ...form, jenis: e.target.value })}
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
              {JENIS_MOBIL.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <Input label="Isi Silinder (cc)" type="number" value={form.isi_silinder || ''} onChange={e => setForm({ ...form, isi_silinder: Number(e.target.value) })} />
          <Input label="Tahun Produksi" type="number" value={form.tahun_produksi} onChange={e => setForm({ ...form, tahun_produksi: Number(e.target.value) })} />
          <Input label="Tahun Rakit" type="number" value={form.tahun_rakit} onChange={e => setForm({ ...form, tahun_rakit: Number(e.target.value) })} />
          <Input label="Warna" value={form.warna} onChange={e => setForm({ ...form, warna: e.target.value })} />
          <Input label="No. Rangka" value={form.no_rangka} onChange={e => setForm({ ...form, no_rangka: e.target.value })} />
          <Input label="No. Mesin" value={form.no_mesin} onChange={e => setForm({ ...form, no_mesin: e.target.value })} />
          <Input label="Nama BPKB" value={form.nama_bpkb} onChange={e => setForm({ ...form, nama_bpkb: e.target.value })} />
          <Input label="Perpanjangan STNK" type="date" value={form.perpanjangan_stnk} onChange={e => setForm({ ...form, perpanjangan_stnk: e.target.value })} />
          <Input label="Perpanjangan KIR" type="date" value={form.perpanjangan_kir} onChange={e => setForm({ ...form, perpanjangan_kir: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300 col-span-2">
            <input type="checkbox" checked={!!form.status} onChange={e => setForm({ ...form, status: e.target.checked ? 1 : 0 })} className="accent-amber-500" />
            Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2 col-span-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={!form.no_polisi}>{editItem ? 'Update' : 'Simpan'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Mobil" message={`Yakin hapus "${deleteItem?.no_polisi}"?`} />
    </div>
  );
}
