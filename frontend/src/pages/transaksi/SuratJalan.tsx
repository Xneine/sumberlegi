import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Plus, Pencil, Trash2, Eye, X } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';

interface SuratJalan {
  id: number; no_surat_jalan: string; sopir_id: number; mobil_id: number;
  pelanggan_id: number; wilayah_id: number; proyek_id: number | null;
  tanggal: string; harga_transport: number; total_penjualan: number;
  surat_tagihan_id: number | null; sopir_nama: string; no_polisi: string;
  pelanggan_nama: string; wilayah_nama: string; proyek_nama: string;
  items?: SJItem[];
}
interface SJItem { id?: number; barang_id: number; barang_nama?: string; satuan: string; qty: number; harga: number; harga_transport: number; subtotal: number; }
interface Option { id: number; nama: string; no_polisi?: string; satuan?: string; }

const emptyForm = {
  no_surat_jalan: '', sopir_id: 0, mobil_id: 0, pelanggan_id: 0,
  wilayah_id: 0, proyek_id: 0, tanggal: new Date().toISOString().slice(0, 10),
  harga_transport: 0, items: [] as SJItem[],
};

export default function SuratJalanPage() {
  const [data, setData] = useState<SuratJalan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<SuratJalan | null>(null);
  const [editItem, setEditItem] = useState<SuratJalan | null>(null);
  const [deleteItem, setDeleteItem] = useState<SuratJalan | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [viewingExisting, setViewingExisting] = useState<SuratJalan | null>(null);
  const tanggalRef = useRef<HTMLInputElement>(null);

  // FK lists
  const [sopirList, setSopirList] = useState<Option[]>([]);
  const [mobilList, setMobilList] = useState<Option[]>([]);
  const [pelangganList, setPelangganList] = useState<Option[]>([]);
  const [wilayahList, setWilayahList] = useState<Option[]>([]);
  const [proyekList, setProyekList] = useState<any[]>([]);
  const [barangList, setBarangList] = useState<any[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      setData(await api.list<SuratJalan>(api.suratJalan, params));
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [search]);

  const loadOptions = async () => {
    try {
      const [s, m, p, w, pr, b] = await Promise.all([
        api.list<Option>(api.sopir, { status: '1' }),
        api.list<any>(api.mobil, { status: '1' }),
        api.list<Option>(api.pelanggan, { status: '1' }),
        api.list<Option>(api.wilayah, { status: '1' }),
        api.list<any>(api.proyek, { status: '1' }),
        api.list<any>(api.barang, { status: '1' }),
      ]);
      setSopirList(s); setMobilList(m); setPelangganList(p); setWilayahList(w); setProyekList(pr); setBarangList(b);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadOptions(); }, []);

  const parseSatuan = (s: string): string[] => { try { return JSON.parse(s); } catch { return ['Ritase']; } };

  const openAdd = () => {
    setEditItem(null);
    setViewingExisting(null);
    setForm({ ...emptyForm, tanggal: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };

  const handleNoSJKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const no = form.no_surat_jalan.trim();
    if (!no) {
      tanggalRef.current?.focus();
      return;
    }
    setLookupLoading(true);
    try {
      const result = await api.lookupSuratJalan(no);
      if (result) {
        // Found — populate form with existing data (view mode)
        setViewingExisting(result);
        setEditItem(null);
        setForm({
          no_surat_jalan: result.no_surat_jalan,
          sopir_id: result.sopir_id,
          mobil_id: result.mobil_id,
          pelanggan_id: result.pelanggan_id,
          wilayah_id: result.wilayah_id,
          proyek_id: result.proyek_id || 0,
          tanggal: result.tanggal,
          harga_transport: result.harga_transport,
          items: (result.items || []).map((it: any) => ({ ...it, harga_transport: it.harga_transport || 0 })),
        });
      } else {
        // Not found — act like Tab, move to next field
        setViewingExisting(null);
        tanggalRef.current?.focus();
      }
    } catch {
      tanggalRef.current?.focus();
    } finally {
      setLookupLoading(false);
    }
  };

  const resetToNew = () => {
    setViewingExisting(null);
    setEditItem(null);
    setForm({ ...emptyForm, tanggal: new Date().toISOString().slice(0, 10) });
  };

  const openEdit = async (item: SuratJalan) => {
    try {
      const detail = await api.get<SuratJalan>(api.suratJalan, item.id);
      setEditItem(item);
      setForm({
        no_surat_jalan: detail.no_surat_jalan,
        sopir_id: detail.sopir_id,
        mobil_id: detail.mobil_id,
        pelanggan_id: detail.pelanggan_id,
        wilayah_id: detail.wilayah_id,
        proyek_id: detail.proyek_id || 0,
        tanggal: detail.tanggal,
        harga_transport: detail.harga_transport,
        items: (detail.items || []).map(it => ({ ...it, harga_transport: it.harga_transport || 0 })),
      });
      setModalOpen(true);
    } catch (e: any) { alert(e.message); }
  };

  const openDetail = async (item: SuratJalan) => {
    try {
      setDetailModal(await api.get<SuratJalan>(api.suratJalan, item.id));
    } catch (e: any) { alert(e.message); }
  };

  // Auto-lookup harga when barang/pelanggan/wilayah set
  const lookupPrice = async (barang_id: number, satuanArr: string[]) => {
    if (!form.pelanggan_id || !form.wilayah_id || !barang_id) return null;
    try {
      const h = await api.lookupHarga(form.pelanggan_id, form.wilayah_id, barang_id, form.proyek_id ? form.proyek_id : undefined);
      if (!h) return null;
      const sat = satuanArr[0] || 'Ritase';
      const priceMap: Record<string, number> = { Ritase: h.harga_ritase, Biji: h.harga_biji, M3: h.harga_volume, Harian: 0 };
      return { harga: priceMap[sat] || 0, harga_transport: h.harga_transport || 0 };
    } catch { return null; }
  };

  const addItem = () => {
    setForm(f => ({ ...f, items: [...f.items, { barang_id: 0, satuan: 'Ritase', qty: 1, harga: 0, harga_transport: 0, subtotal: 0 }] }));
  };

  const updateItem = async (idx: number, field: string, value: any) => {
    setForm(f => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === 'qty' || field === 'harga') {
        items[idx].subtotal = (items[idx].qty || 0) * (items[idx].harga || 0);
      }
      return { ...f, items };
    });

    // Auto-price when barang changes
    if (field === 'barang_id' && value) {
      const brg = barangList.find((b: any) => b.id === Number(value));
      const satuanArr = brg ? parseSatuan(brg.satuan) : ['Ritase'];
      const sat = satuanArr[0] || 'Ritase';
      const price = await lookupPrice(Number(value), satuanArr);
      setForm(f => {
        const items = [...f.items];
        items[idx] = {
          ...items[idx],
          satuan: sat,
          harga: price?.harga || 0,
          harga_transport: price?.harga_transport || 0,
          subtotal: (items[idx].qty || 0) * (price?.harga || 0),
        };
        return { ...f, items };
      });
    }

    if (field === 'satuan') {
      const brg = barangList.find((b: any) => b.id === form.items[idx]?.barang_id);
      if (brg) {
        const h = await api.lookupHarga(form.pelanggan_id, form.wilayah_id, brg.id, form.proyek_id ? form.proyek_id : undefined);
        if (h) {
          const priceMap: Record<string, number> = { Ritase: h.harga_ritase, Biji: h.harga_biji, M3: h.harga_volume, Harian: 0 };
          const newHarga = priceMap[value] || 0;
          setForm(f => {
            const items = [...f.items];
            items[idx] = { ...items[idx], harga: newHarga, harga_transport: h.harga_transport || 0, subtotal: (items[idx].qty || 0) * newHarga };
            return { ...f, items };
          });
        }
      }
    }
  };

  const removeItem = (idx: number) => {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };

  const save = async () => {
    try {
      if (editItem) { await api.update(api.suratJalan, editItem.id, form); }
      else { await api.create(api.suratJalan, form); }
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.suratJalan, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  const totalBarang = form.items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const totalTransport = form.items.reduce((s, i) => s + ((i.qty || 0) * (i.harga_transport || 0)), 0);
  const totalAll = totalBarang + totalTransport;
  const filteredProyek = proyekList.filter((p: any) =>
    (!form.pelanggan_id || p.pelanggan_id === form.pelanggan_id) &&
    (!form.wilayah_id || p.wilayah_id === form.wilayah_id)
  );

  const fmt = (v: number) => `Rp. ${v.toLocaleString('id-ID')}`;
  const fmtDate = (d: string) => { const p = d.split('-'); return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : d; };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Surat Jalan</h1>
        <Button onClick={openAdd}><Plus size={16} /> Buat Baru</Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Cari no. surat jalan..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">No. SJ</th>
            <th className="text-left px-4 py-3 font-medium">Tanggal</th>
            <th className="text-left px-4 py-3 font-medium">Pelanggan</th>
            <th className="text-left px-4 py-3 font-medium">Proyek</th>
            <th className="text-left px-4 py-3 font-medium">Sopir</th>
            <th className="text-left px-4 py-3 font-medium">No. Polisi</th>
            <th className="text-right px-4 py-3 font-medium">Total</th>
            <th className="text-center px-4 py-3 font-medium">Tagihan</th>
            <th className="text-center px-4 py-3 font-medium w-28">Aksi</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500">Memuat...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500">Tidak ada data</td></tr>
            ) : data.map(item => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-slate-700/30 dark:hover:bg-slate-700/20">
                <td className="px-4 py-3 font-medium font-mono">{item.no_surat_jalan}</td>
                <td className="px-4 py-3 text-slate-400">{fmtDate(item.tanggal)}</td>
                <td className="px-4 py-3">{item.pelanggan_nama}</td>
                <td className="px-4 py-3 text-slate-500">{item.proyek_nama || '-'}</td>
                <td className="px-4 py-3 text-slate-400">{item.sopir_nama}</td>
                <td className="px-4 py-3 text-slate-400 font-mono">{item.no_polisi}</td>
                <td className="px-4 py-3 text-right text-gray-600 dark:text-slate-300">{fmt(item.total_penjualan)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.surat_tagihan_id ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                    {item.surat_tagihan_id ? 'Sudah' : 'Belum'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => openDetail(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-blue-400"><Eye size={14} /></button>
                    <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-amber-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-amber-400"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteItem(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {detailModal && (
        <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title={`Detail SJ: ${detailModal.no_surat_jalan}`} size="lg">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-500 dark:text-slate-500">Tanggal:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{fmtDate(detailModal.tanggal)}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">Pelanggan:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{detailModal.pelanggan_nama}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">Proyek:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{detailModal.proyek_nama || '-'}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">Wilayah:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{detailModal.wilayah_nama}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">Sopir:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{detailModal.sopir_nama}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">No. Polisi:</span> <span className="text-gray-800 dark:text-slate-200 ml-1 font-mono">{detailModal.no_polisi}</span></div>
            </div>
            {detailModal.items && detailModal.items.length > 0 && (
              <table className="w-full text-sm border-t border-gray-200 dark:border-slate-700/50">
                <thead><tr className="text-gray-400 dark:text-slate-400 border-b border-gray-200 dark:border-slate-700/30">
                  <th className="text-left px-3 py-2">Barang</th>
                  <th className="text-left px-3 py-2">Satuan</th>
                  <th className="text-right px-3 py-2">Qty</th>
                  <th className="text-right px-3 py-2">Harga Barang</th>
                  <th className="text-right px-3 py-2">H. Transport</th>
                  <th className="text-right px-3 py-2">Subtotal</th>
                </tr></thead>
                <tbody>
                  {detailModal.items.map((it, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-slate-700/20">
                      <td className="px-3 py-2">{it.barang_nama}</td>
                      <td className="px-3 py-2 text-gray-500 dark:text-slate-400">{it.satuan}</td>
                      <td className="px-3 py-2 text-right">{it.qty}</td>
                      <td className="px-3 py-2 text-right text-gray-600 dark:text-slate-300">{fmt(it.harga)}</td>
                      <td className="px-3 py-2 text-right text-blue-400">{fmt(it.harga_transport || 0)}</td>
                      <td className="px-3 py-2 text-right font-medium">{fmt(it.qty * (it.harga + (it.harga_transport || 0)))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr className="border-t border-gray-300 dark:border-slate-600">
                  <td colSpan={5} className="px-3 py-2 text-right font-medium text-gray-600 dark:text-slate-300">TOTAL</td>
                  <td className="px-3 py-2 text-right font-bold text-amber-400">{fmt(detailModal.total_penjualan)}</td>
                </tr></tfoot>
              </table>
            )}
          </div>
        </Modal>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setViewingExisting(null); }} title={viewingExisting ? `Lihat SJ: ${viewingExisting.no_surat_jalan}` : editItem ? 'Edit Surat Jalan' : 'Buat Surat Jalan'} size="xl">
        <div className="space-y-4">
          {viewingExisting && (
            <div className="flex items-center justify-between bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-2.5">
              <span className="text-sm text-blue-400 font-medium">📋 Menampilkan Surat Jalan yang sudah ada (read-only)</span>
              <button onClick={resetToNew} className="text-xs bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-md transition-colors">Buat Baru</button>
            </div>
          )}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300">
                No. Surat Jalan <span className="text-amber-500 dark:text-amber-400 ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  value={form.no_surat_jalan}
                  onChange={e => { setForm({ ...form, no_surat_jalan: e.target.value }); if (viewingExisting) setViewingExisting(null); }}
                  onKeyDown={handleNoSJKeyDown}
                  disabled={!!editItem || lookupLoading}
                  placeholder="Ketik lalu tekan Enter untuk cek..."
                  className={`w-full px-3 py-2 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent bg-amber-400/20 border-amber-400/40 text-gray-800 dark:text-white placeholder:text-amber-600/50 dark:placeholder:text-amber-200/50 ${lookupLoading ? 'opacity-50' : ''}`}
                />
                {lookupLoading && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-amber-400 animate-pulse">Mencari...</span>
                )}
              </div>
              <p className="text-[11px] text-gray-400 dark:text-slate-500">Tekan Enter untuk mengecek</p>
            </div>
            <Input label="Tanggal" type="date" required value={form.tanggal}
              onChange={e => setForm({ ...form, tanggal: e.target.value })} ref={tanggalRef} disabled={!!viewingExisting} />
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Pelanggan <span className="text-amber-400">*</span></label>
              <select value={form.pelanggan_id} disabled={!!viewingExisting} onChange={e => {
                  const newId = Number(e.target.value);
                  const p = form.proyek_id ? proyekList.find(x => x.id === form.proyek_id) : null;
                  setForm({ ...form, pelanggan_id: newId, proyek_id: (p && p.pelanggan_id !== newId) ? 0 : form.proyek_id });
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih --</option>
                {pelangganList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Wilayah <span className="text-amber-400">*</span></label>
              <select value={form.wilayah_id} disabled={!!viewingExisting} onChange={e => {
                  const newId = Number(e.target.value);
                  const p = form.proyek_id ? proyekList.find(x => x.id === form.proyek_id) : null;
                  setForm({ ...form, wilayah_id: newId, proyek_id: (p && p.wilayah_id !== newId) ? 0 : form.proyek_id });
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih --</option>
                {wilayahList.map(w => <option key={w.id} value={w.id}>{w.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Proyek <span className="text-amber-400">*</span></label>
              <select value={form.proyek_id} disabled={!!viewingExisting} onChange={e => {
                  const pId = Number(e.target.value);
                  const selectedProyek = pId ? proyekList.find((p: any) => p.id === pId) : null;
                  if (selectedProyek) {
                    setForm({ ...form, proyek_id: pId, pelanggan_id: selectedProyek.pelanggan_id, wilayah_id: selectedProyek.wilayah_id });
                  } else {
                    setForm({ ...form, proyek_id: pId });
                  }
                }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih --</option>
                {filteredProyek.map((p: any) => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Sopir <span className="text-amber-400">*</span></label>
              <select value={form.sopir_id} disabled={!!viewingExisting} onChange={e => setForm({ ...form, sopir_id: Number(e.target.value) })}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih --</option>
                {sopirList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">No. Polisi <span className="text-amber-400">*</span></label>
              <select value={form.mobil_id} disabled={!!viewingExisting} onChange={e => setForm({ ...form, mobil_id: Number(e.target.value) })}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih --</option>
                {mobilList.map((m: any) => <option key={m.id} value={m.id}>{m.no_polisi} — {m.merk}</option>)}
              </select>
            </div>
          </div>

          {/* Items table */}
          <div className="border-t border-gray-200 dark:border-slate-700/50 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-600 dark:text-slate-300">Barang</h4>
              <button onClick={addItem} disabled={!!viewingExisting} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"><Plus size={14} /> Tambah Barang</button>
            </div>
            {form.items.length > 0 && (
              <table className="w-full text-sm">
                <thead><tr className="text-gray-400 dark:text-slate-400 border-b border-gray-200 dark:border-slate-700/50">
                  <th className="text-left px-2 py-2">Barang</th>
                  <th className="text-left px-2 py-2 w-24">Satuan</th>
                  <th className="text-right px-2 py-2 w-16">Qty</th>
                  <th className="text-right px-2 py-2 w-28">Harga</th>
                  <th className="text-right px-2 py-2 w-28">H. Transport</th>
                  <th className="text-right px-2 py-2 w-32">Subtotal</th>
                  <th className="w-10"></th>
                </tr></thead>
                <tbody>
                  {form.items.map((item, idx) => {
                    const brg = barangList.find((b: any) => b.id === item.barang_id);
                    const satuanOpts = brg ? parseSatuan(brg.satuan) : ['Ritase', 'M3', 'Biji'];
                    const itemTotal = (item.qty || 0) * ((item.harga || 0) + (item.harga_transport || 0));
                    return (
                      <tr key={idx} className="border-b border-gray-100 dark:border-slate-700/20">
                        <td className="px-2 py-1">
                          <select value={item.barang_id} onChange={e => updateItem(idx, 'barang_id', Number(e.target.value))}
                            className="w-full bg-gray-100 border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                            <option value={0}>-- Pilih --</option>
                            {barangList.map((b: any) => <option key={b.id} value={b.id}>{b.nama}</option>)}
                          </select>
                        </td>
                        <td className="px-2 py-1">
                          <select value={item.satuan} onChange={e => updateItem(idx, 'satuan', e.target.value)}
                            className="w-full bg-gray-100 border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                            {satuanOpts.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-2 py-1">
                          <input type="number" value={item.qty || ''} onChange={e => updateItem(idx, 'qty', Number(e.target.value))}
                            className="w-full bg-gray-100 border border-gray-300 rounded px-2 py-1.5 text-sm text-right text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50" />
                        </td>
                        <td className="px-2 py-1">
                          <input type="number" value={item.harga || ''} onChange={e => updateItem(idx, 'harga', Number(e.target.value))}
                            className="w-full bg-gray-100 border border-gray-300 rounded px-2 py-1.5 text-sm text-right text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50" />
                        </td>
                        <td className="px-2 py-1">
                          <input type="number" value={item.harga_transport || ''} onChange={e => updateItem(idx, 'harga_transport', Number(e.target.value))}
                            className="w-full bg-gray-100 border border-gray-300 rounded px-2 py-1.5 text-sm text-right text-blue-600 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-300 focus:outline-none focus:border-amber-500/50" />
                        </td>
                        <td className="px-2 py-1 text-right text-gray-600 dark:text-slate-300 font-medium">{fmt(itemTotal)}</td>
                        <td className="px-2 py-1">
                          <button onClick={() => removeItem(idx)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-400"><X size={14} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-gray-200 dark:border-slate-700/50">
                    <td colSpan={5} className="px-2 py-1 text-right text-xs text-slate-500">Barang</td>
                    <td className="px-2 py-1 text-right text-sm text-slate-400">{fmt(totalBarang)}</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="px-2 py-1 text-right text-xs text-slate-500">Transport</td>
                    <td className="px-2 py-1 text-right text-sm text-blue-400">{fmt(totalTransport)}</td>
                    <td></td>
                  </tr>
                  <tr className="border-t border-gray-300 dark:border-slate-600">
                    <td colSpan={5} className="px-2 py-2 text-right font-medium text-gray-600 dark:text-slate-300">TOTAL</td>
                    <td className="px-2 py-2 text-right font-bold text-amber-400">{fmt(totalAll)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setModalOpen(false); setViewingExisting(null); }}>Batal</Button>
            {viewingExisting ? (
              <Button onClick={() => { openEdit(viewingExisting); setViewingExisting(null); }}>Edit Surat Jalan Ini</Button>
            ) : (
              <Button onClick={save} disabled={!form.no_surat_jalan || !form.sopir_id || !form.mobil_id || !form.pelanggan_id || !form.wilayah_id || !form.proyek_id}>
                {editItem ? 'Update' : 'Simpan'}
              </Button>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Surat Jalan" message={`Yakin hapus "${deleteItem?.no_surat_jalan}"?`} />
    </div>
  );
}
