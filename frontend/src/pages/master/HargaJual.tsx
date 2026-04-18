import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Filter } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';

interface HargaJual {
  id: number; pelanggan_id: number; wilayah_id: number; proyek_id: number | null;
  barang_id: number; harga_biji: number; harga_ritase: number; harga_volume: number;
  harga_transport: number; pelanggan_nama: string; wilayah_nama: string;
  proyek_nama: string | null; barang_nama: string; barang_jenis: string; barang_satuan: string;
}
interface Option { id: number; nama: string; satuan?: string; }
interface ProyekOption { id: number; nama: string; pelanggan_id: number; wilayah_id: number; }

const emptyForm = { pelanggan_id: 0, wilayah_id: 0, proyek_id: null as number | null, barang_id: 0, harga_biji: 0, harga_ritase: 0, harga_volume: 0, harga_transport: 0 };

export default function HargaJualPage() {
  const [data, setData] = useState<HargaJual[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<HargaJual | null>(null);
  const [deleteItem, setDeleteItem] = useState<HargaJual | null>(null);
  const [form, setForm] = useState(emptyForm);

  // FK options
  const [pelangganList, setPelangganList] = useState<Option[]>([]);
  const [wilayahList, setWilayahList] = useState<Option[]>([]);
  const [proyekList, setProyekList] = useState<ProyekOption[]>([]);
  const [barangList, setBarangList] = useState<Option[]>([]);

  // Filters
  const [fPelanggan, setFPelanggan] = useState('');
  const [fWilayah, setFWilayah] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (fPelanggan) params.pelanggan_id = fPelanggan;
      if (fWilayah) params.wilayah_id = fWilayah;
      setData(await api.list<HargaJual>(api.hargaJual, params));
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadOptions = async () => {
    try {
      const [p, w, pr, b] = await Promise.all([
        api.list<Option>(api.pelanggan, { status: '1' }),
        api.list<Option>(api.wilayah, { status: '1' }),
        api.list<ProyekOption>(api.proyek, { status: '1' }),
        api.list<Option>(api.barang, { status: '1' }),
      ]);
      setPelangganList(p); setWilayahList(w); setProyekList(pr); setBarangList(b);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); }, [fPelanggan, fWilayah]);
  useEffect(() => { loadOptions(); }, []);

  // Get satuan for selected barang
  const parseSatuan = (s: string): string[] => {
    try { return JSON.parse(s); } catch { return []; }
  };

  const selectedBarang = barangList.find(b => b.id === form.barang_id);
  const satuanArray = selectedBarang ? parseSatuan((selectedBarang as any).satuan || '[]') : [];

  // Filter proyek by selected pelanggan & wilayah
  const filteredProyek = proyekList.filter(p =>
    (!form.pelanggan_id || p.pelanggan_id === form.pelanggan_id) &&
    (!form.wilayah_id || p.wilayah_id === form.wilayah_id)
  );

  const openAdd = () => { setEditItem(null); setForm({ ...emptyForm }); setModalOpen(true); };
  const openEdit = (item: HargaJual) => {
    setEditItem(item);
    setForm({
      pelanggan_id: item.pelanggan_id, wilayah_id: item.wilayah_id,
      proyek_id: item.proyek_id, barang_id: item.barang_id,
      harga_biji: item.harga_biji, harga_ritase: item.harga_ritase,
      harga_volume: item.harga_volume, harga_transport: item.harga_transport,
    });
    setModalOpen(true);
  };

  const save = async () => {
    try {
      if (editItem) { await api.update(api.hargaJual, editItem.id, form); }
      else { await api.create(api.hargaJual, form); }
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.hargaJual, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  const fmt = (v: number) => v > 0 ? `Rp. ${v.toLocaleString('id-ID')}` : '-';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Harga Jual Muatan</h1>
        <Button onClick={openAdd}><Plus size={16} /> Tambah</Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <Filter size={16} className="text-slate-500" />
        <select value={fPelanggan} onChange={e => setFPelanggan(e.target.value)}
          className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
          <option value="">Semua Pelanggan</option>
          {pelangganList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
        </select>
        <select value={fWilayah} onChange={e => setFWilayah(e.target.value)}
          className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
          <option value="">Semua Wilayah</option>
          {wilayahList.map(w => <option key={w.id} value={w.id}>{w.nama}</option>)}
        </select>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">Pelanggan</th>
            <th className="text-left px-4 py-3 font-medium">Wilayah</th>
            <th className="text-left px-4 py-3 font-medium">Proyek</th>
            <th className="text-left px-4 py-3 font-medium">Barang</th>
            <th className="text-right px-4 py-3 font-medium">H. Ritase</th>
            <th className="text-right px-4 py-3 font-medium">H. Biji</th>
            <th className="text-right px-4 py-3 font-medium">H. M³</th>
            <th className="text-right px-4 py-3 font-medium">Transport</th>
            <th className="text-center px-4 py-3 font-medium w-24">Aksi</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-500">Memuat...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-500">Tidak ada data. Tambah harga jual baru.</td></tr>
            ) : data.map(item => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-slate-700/30 dark:hover:bg-slate-700/20">
                <td className="px-4 py-3 font-medium">{item.pelanggan_nama}</td>
                <td className="px-4 py-3 text-slate-400">{item.wilayah_nama}</td>
                <td className="px-4 py-3 text-slate-400">{item.proyek_nama || '-'}</td>
                <td className="px-4 py-3">
                  <span className="text-gray-800 dark:text-slate-200">{item.barang_nama}</span>
                  <span className="ml-1.5 text-xs text-gray-400 dark:text-slate-500">{item.barang_jenis}</span>
                </td>
                <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-300">{fmt(item.harga_ritase)}</td>
                <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-300">{fmt(item.harga_biji)}</td>
                <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-300">{fmt(item.harga_volume)}</td>
                <td className="px-4 py-3 text-right text-amber-400">{fmt(item.harga_transport)}</td>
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
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Harga Jual' : 'Tambah Harga Jual'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Pelanggan <span className="text-amber-400">*</span></label>
              <select value={form.pelanggan_id} onChange={e => {
                  const newId = Number(e.target.value);
                  const p = form.proyek_id ? proyekList.find(x => x.id === form.proyek_id) : null;
                  setForm({ ...form, pelanggan_id: newId, proyek_id: (p && p.pelanggan_id !== newId) ? null : form.proyek_id });
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Pelanggan --</option>
                {pelangganList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Wilayah <span className="text-amber-400">*</span></label>
              <select value={form.wilayah_id} onChange={e => {
                  const newId = Number(e.target.value);
                  const p = form.proyek_id ? proyekList.find(x => x.id === form.proyek_id) : null;
                  setForm({ ...form, wilayah_id: newId, proyek_id: (p && p.wilayah_id !== newId) ? null : form.proyek_id });
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Wilayah --</option>
                {wilayahList.map(w => <option key={w.id} value={w.id}>{w.nama}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Proyek</label>
              <select value={form.proyek_id ?? ''} onChange={e => {
                  const pId = e.target.value ? Number(e.target.value) : null;
                  const selectedProyek = pId ? proyekList.find(p => p.id === pId) : null;
                  if (selectedProyek) {
                    setForm({ ...form, proyek_id: pId, pelanggan_id: selectedProyek.pelanggan_id, wilayah_id: selectedProyek.wilayah_id });
                  } else {
                    setForm({ ...form, proyek_id: pId });
                  }
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value="">-- Semua Proyek --</option>
                {filteredProyek.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Barang <span className="text-amber-400">*</span></label>
              <select value={form.barang_id} onChange={e => setForm({ ...form, barang_id: Number(e.target.value) })}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Barang --</option>
                {barangList.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
              </select>
            </div>
          </div>

          {/* Price fields — shown based on barang satuan */}
          <div className="border-t border-gray-200 dark:border-slate-700/50 pt-4">
            <h4 className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-3">Harga Jual</h4>
            <div className="grid grid-cols-2 gap-4">
              {(satuanArray.length === 0 || satuanArray.includes('Ritase')) && (
                <Input label="Harga per Ritase" type="number" prefix="Rp." value={form.harga_ritase || ''} onChange={e => setForm({ ...form, harga_ritase: Number(e.target.value) })} />
              )}
              {(satuanArray.length === 0 || satuanArray.includes('Biji')) && (
                <Input label="Harga per Biji" type="number" prefix="Rp." value={form.harga_biji || ''} onChange={e => setForm({ ...form, harga_biji: Number(e.target.value) })} />
              )}
              {(satuanArray.length === 0 || satuanArray.includes('M3')) && (
                <Input label="Harga per M³" type="number" prefix="Rp." value={form.harga_volume || ''} onChange={e => setForm({ ...form, harga_volume: Number(e.target.value) })} />
              )}
              <Input label="Harga Transport" type="number" prefix="Rp." value={form.harga_transport || ''} onChange={e => setForm({ ...form, harga_transport: Number(e.target.value) })} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={!form.pelanggan_id || !form.wilayah_id || !form.barang_id}>
              {editItem ? 'Update' : 'Simpan'}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Harga Jual" message={`Yakin hapus harga "${deleteItem?.barang_nama}" untuk "${deleteItem?.pelanggan_nama}"?`} />
    </div>
  );
}
