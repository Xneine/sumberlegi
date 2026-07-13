import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Eye, Trash2, Printer, CheckSquare, Square } from 'lucide-react';
import { api } from '../../api';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ConfirmModal } from '../../components/shared/ConfirmModal';
import { generateRawTagihan } from '../../components/print/PrintTagihan';

interface SuratTagihan {
  id: number; no_tagihan: string; pelanggan_id: number; tanggal: string;
  keterangan: string; pelanggan_nama: string; jumlah_sj: number; total_tagihan: number;
  surat_jalan?: SuratJalanRef[];
}
interface SuratJalanRef {
  id: number; no_surat_jalan: string; tanggal: string; total_penjualan: number;
  sopir_nama: string; no_polisi: string; wilayah_nama: string; proyek_nama: string | null;
  items?: { barang_nama: string; satuan: string; qty: number; harga: number; harga_transport: number; subtotal: number }[];
}
interface Option { id: number; nama: string; }

export default function SuratTagihanPage() {
  const [data, setData] = useState<SuratTagihan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<SuratTagihan | null>(null);
  const [deleteItem, setDeleteItem] = useState<SuratTagihan | null>(null);

  const [pelangganList, setPelangganList] = useState<Option[]>([]);
  const [unbilledSJ, setUnbilledSJ] = useState<SuratJalanRef[]>([]);
  const [selectedSJIds, setSelectedSJIds] = useState<Set<number>>(new Set());
  const [formPelangganId, setFormPelangganId] = useState(0);
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [formKeterangan, setFormKeterangan] = useState('');

  const fmt = (v: number) => `Rp. ${v.toLocaleString('id-ID')}`;
  const fmtDate = (d: string) => { const p = d.split('-'); return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : d; };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      setData(await api.list<SuratTagihan>(api.suratTagihan, params));
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.list<Option>(api.pelanggan, { status: '1' }).then(setPelangganList).catch(console.error);
  }, []);

  // Load unbilled SJ when pelanggan selected
  useEffect(() => {
    if (!formPelangganId) { setUnbilledSJ([]); return; }
    api.list<SuratJalanRef>(api.suratJalan, { pelanggan_id: String(formPelangganId), unbilled: 'true' })
      .then(setUnbilledSJ).catch(console.error);
  }, [formPelangganId]);

  const openAdd = () => {
    setFormPelangganId(0); setFormTanggal(new Date().toISOString().slice(0, 10));
    setFormKeterangan(''); setSelectedSJIds(new Set()); setModalOpen(true);
  };

  const openDetail = async (item: SuratTagihan) => {
    try { setDetailModal(await api.get<SuratTagihan>(api.suratTagihan, item.id)); }
    catch (e: any) { alert(e.message); }
  };

  const handlePrint = async (item: SuratTagihan) => {
    try {
      const detail = await api.get<any>(api.suratTagihan, item.id);
      const raw = generateRawTagihan(detail);
      if (!window.electronAPI) { alert('Cetak RAW hanya tersedia di aplikasi desktop.'); return; }
      const result = await window.electronAPI.printRaw(raw);
      if (!result.success) alert(`Gagal mencetak: ${result.error}`);
    } catch (e: any) { alert(e.message); }
  };

  const toggleSJ = (id: number) => {
    setSelectedSJIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const selectAll = () => {
    if (selectedSJIds.size === unbilledSJ.length) { setSelectedSJIds(new Set()); }
    else { setSelectedSJIds(new Set(unbilledSJ.map(s => s.id))); }
  };

  const selectedTotal = unbilledSJ.filter(s => selectedSJIds.has(s.id)).reduce((sum, s) => sum + s.total_penjualan, 0);

  const save = async () => {
    try {
      await api.create(api.suratTagihan, {
        pelanggan_id: formPelangganId,
        tanggal: formTanggal,
        keterangan: formKeterangan,
        surat_jalan_ids: Array.from(selectedSJIds),
      });
      setModalOpen(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const remove = async () => {
    if (!deleteItem) return;
    try { await api.del(api.suratTagihan, deleteItem.id); setDeleteItem(null); load(); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Surat Tagihan</h1>
        <Button onClick={openAdd}><Plus size={16} /> Buat Tagihan</Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Cari no. tagihan / pelanggan..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl dark:bg-slate-800/50 dark:border-slate-700/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-gray-400 dark:border-slate-700/50 dark:text-slate-400">
            <th className="text-left px-4 py-3 font-medium">No. Tagihan</th>
            <th className="text-left px-4 py-3 font-medium">Tanggal</th>
            <th className="text-left px-4 py-3 font-medium">Pelanggan</th>
            <th className="text-right px-4 py-3 font-medium">Jumlah SJ</th>
            <th className="text-right px-4 py-3 font-medium">Total Tagihan</th>
            <th className="text-center px-4 py-3 font-medium w-24">Aksi</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Memuat...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Tidak ada data</td></tr>
            ) : data.map(item => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-slate-700/30 dark:hover:bg-slate-700/20">
                <td className="px-4 py-3 font-medium font-mono">{item.no_tagihan}</td>
                <td className="px-4 py-3 text-slate-400">{fmtDate(item.tanggal)}</td>
                <td className="px-4 py-3">{item.pelanggan_nama}</td>
                <td className="px-4 py-3 text-right">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400">{item.jumlah_sj} SJ</span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-amber-400">{fmt(item.total_tagihan)}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => openDetail(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-blue-400"><Eye size={14} /></button>
                    <button onClick={() => handlePrint(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-500 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-emerald-400" title="Print PDF"><Printer size={14} /></button>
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
        <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title={`Tagihan: ${detailModal.no_tagihan}`} size="xl">
          <div className="space-y-4">
            {/* Header info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500 dark:text-slate-500">Tanggal:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{fmtDate(detailModal.tanggal)}</span></div>
              <div><span className="text-gray-500 dark:text-slate-500">Pelanggan:</span> <span className="text-gray-800 dark:text-slate-200 ml-1 font-medium">{detailModal.pelanggan_nama}</span></div>
              {detailModal.keterangan && <div className="col-span-2"><span className="text-gray-500 dark:text-slate-500">Keterangan:</span> <span className="text-gray-800 dark:text-slate-200 ml-1">{detailModal.keterangan}</span></div>}
            </div>

            {detailModal.surat_jalan && detailModal.surat_jalan.length > 0 && (() => {
              // Group by wilayah → proyek
              const byWilayah: Record<string, Record<string, SuratJalanRef[]>> = {};
              for (const sj of detailModal.surat_jalan) {
                const w = sj.wilayah_nama || 'Tidak Diketahui';
                const p = sj.proyek_nama || 'Tanpa Proyek';
                if (!byWilayah[w]) byWilayah[w] = {};
                if (!byWilayah[w][p]) byWilayah[w][p] = [];
                byWilayah[w][p].push(sj);
              }
              const grandTotal = detailModal.surat_jalan.reduce((s, sj) => s + sj.total_penjualan, 0);

              return (
                <div className="border-t border-gray-200 dark:border-slate-700/50 pt-3 space-y-5">
                  {Object.entries(byWilayah).map(([wilayah, proyekMap]) => {
                    const wilayahTotal = Object.values(proyekMap).flat().reduce((s, sj) => s + sj.total_penjualan, 0);
                    return (
                      <div key={wilayah}>
                        {/* Wilayah header */}
                        <div className="flex items-center justify-between bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2 mb-2">
                          <span className="text-sm font-bold text-blue-400">📍 Wilayah: {wilayah}</span>
                          <span className="text-sm font-semibold text-blue-300">{fmt(wilayahTotal)}</span>
                        </div>

                        {/* Proyek groups within this wilayah */}
                        <div className="space-y-3 pl-2">
                          {Object.entries(proyekMap).map(([proyek, sjList]) => {
                            const proyekTotal = sjList.reduce((s, sj) => s + sj.total_penjualan, 0);
                            return (
                              <div key={proyek} className="border border-gray-200 dark:border-slate-700/50 rounded-lg overflow-hidden">
                                {/* Proyek sub-header */}
                                <div className="flex items-center justify-between bg-amber-500/8 dark:bg-amber-500/10 px-3 py-1.5 border-b border-gray-200 dark:border-slate-700/50">
                                  <span className="text-xs font-semibold text-amber-500 dark:text-amber-400">🏗 Proyek: {proyek}</span>
                                  <span className="text-xs font-medium text-amber-500 dark:text-amber-400">{fmt(proyekTotal)}</span>
                                </div>

                                {/* SJ items table */}
                                <div className="overflow-x-auto">
                                  <table className="w-full text-xs">
                                    <thead>
                                      <tr className="text-gray-400 dark:text-slate-500 border-b border-gray-100 dark:border-slate-700/30 bg-gray-50 dark:bg-slate-800/50">
                                        <th className="text-left px-3 py-1.5">No. SJ</th>
                                        <th className="text-left px-3 py-1.5">Tanggal</th>
                                        <th className="text-left px-3 py-1.5">Sopir / Nopol</th>
                                        <th className="text-left px-3 py-1.5">Barang</th>
                                        <th className="text-right px-3 py-1.5">Qty</th>
                                        <th className="text-center px-3 py-1.5">Sat.</th>
                                        <th className="text-right px-3 py-1.5">Harga</th>
                                        <th className="text-right px-3 py-1.5">Subtotal</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {sjList.map(sj => {
                                        const items = sj.items || [];
                                        if (items.length === 0) {
                                          return (
                                            <tr key={sj.id} className="border-b border-gray-100 dark:border-slate-700/20">
                                              <td className="px-3 py-1.5 font-mono font-medium text-gray-700 dark:text-slate-200">{sj.no_surat_jalan}</td>
                                              <td className="px-3 py-1.5 text-gray-500 dark:text-slate-400">{fmtDate(sj.tanggal)}</td>
                                              <td className="px-3 py-1.5 text-gray-500 dark:text-slate-400">{sj.sopir_nama}<br/><span className="font-mono text-gray-400">{sj.no_polisi}</span></td>
                                              <td colSpan={4} className="px-3 py-1.5 text-gray-400 italic">-</td>
                                              <td className="px-3 py-1.5 text-right font-medium text-gray-700 dark:text-slate-200">{fmt(sj.total_penjualan)}</td>
                                            </tr>
                                          );
                                        }
                                        return items.map((item, idx) => (
                                          <tr key={`${sj.id}-${idx}`} className="border-b border-gray-100 dark:border-slate-700/20 hover:bg-gray-50 dark:hover:bg-slate-700/20">
                                            {idx === 0 && (
                                              <>
                                                <td rowSpan={items.length} className="px-3 py-1.5 font-mono font-medium text-gray-700 dark:text-slate-200 align-top border-r border-gray-100 dark:border-slate-700/30">{sj.no_surat_jalan}</td>
                                                <td rowSpan={items.length} className="px-3 py-1.5 text-gray-500 dark:text-slate-400 align-top border-r border-gray-100 dark:border-slate-700/30">{fmtDate(sj.tanggal)}</td>
                                                <td rowSpan={items.length} className="px-3 py-1.5 align-top border-r border-gray-100 dark:border-slate-700/30">
                                                  <span className="text-gray-600 dark:text-slate-300">{sj.sopir_nama}</span><br/>
                                                  <span className="font-mono text-gray-400 dark:text-slate-500">{sj.no_polisi}</span>
                                                </td>
                                              </>
                                            )}
                                            <td className="px-3 py-1.5 text-gray-700 dark:text-slate-200">{item.barang_nama}</td>
                                            <td className="px-3 py-1.5 text-right text-gray-600 dark:text-slate-300">{item.qty}</td>
                                            <td className="px-3 py-1.5 text-center text-gray-400 dark:text-slate-500">{item.satuan}</td>
                                            <td className="px-3 py-1.5 text-right text-gray-600 dark:text-slate-300">{fmt(item.harga + (item.harga_transport || 0))}</td>
                                            <td className="px-3 py-1.5 text-right font-medium text-gray-700 dark:text-slate-200">{fmt((item.qty || 0) * ((item.harga || 0) + (item.harga_transport || 0)))}</td>
                                          </tr>
                                        ));
                                      })}
                                    </tbody>
                                    <tfoot>
                                      <tr className="border-t border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800/50">
                                        <td colSpan={7} className="px-3 py-1.5 text-right text-xs font-medium text-gray-500 dark:text-slate-400">Subtotal Proyek</td>
                                        <td className="px-3 py-1.5 text-right font-bold text-amber-500 dark:text-amber-400">{fmt(proyekTotal)}</td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Grand total */}
                  <div className="flex items-center justify-between border-t-2 border-gray-300 dark:border-slate-600 pt-3">
                    <span className="text-sm font-bold text-gray-700 dark:text-slate-200">TOTAL TAGIHAN ({detailModal.surat_jalan.length} Surat Jalan)</span>
                    <span className="text-lg font-bold text-amber-400">{fmt(grandTotal)}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </Modal>
      )}

      {/* Create Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Surat Tagihan" size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">Pelanggan <span className="text-amber-400">*</span></label>
              <select value={formPelangganId} onChange={e => { setFormPelangganId(Number(e.target.value)); setSelectedSJIds(new Set()); }}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-amber-500/50">
                <option value={0}>-- Pilih Pelanggan --</option>
                {pelangganList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>
            <Input label="Tanggal" type="date" required value={formTanggal} onChange={e => setFormTanggal(e.target.value)} />
            <Input label="Keterangan" value={formKeterangan} onChange={e => setFormKeterangan(e.target.value)} />
          </div>

          {/* Unbilled SJ list */}
          {formPelangganId > 0 && (
            <div className="border-t border-gray-200 dark:border-slate-700/50 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-600 dark:text-slate-300">
                  Surat Jalan Belum Ditagih
                  {unbilledSJ.length > 0 && <span className="text-gray-400 dark:text-slate-500 ml-2">({unbilledSJ.length} tersedia)</span>}
                </h4>
                {unbilledSJ.length > 0 && (
                  <button onClick={selectAll} className="text-xs text-amber-400 hover:text-amber-300">
                    {selectedSJIds.size === unbilledSJ.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                  </button>
                )}
              </div>
              {unbilledSJ.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">Tidak ada surat jalan yang belum ditagih untuk pelanggan ini.</p>
              ) : (
                <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200 dark:border-slate-700/50">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-gray-50/90 dark:bg-slate-800/90"><tr className="text-gray-400 dark:text-slate-400 border-b border-gray-200 dark:border-slate-700/50">
                      <th className="w-10 px-3 py-2"></th>
                      <th className="text-left px-3 py-2">No. SJ</th>
                      <th className="text-left px-3 py-2">Tanggal</th>
                      <th className="text-left px-3 py-2">Wilayah</th>
                      <th className="text-right px-3 py-2">Total</th>
                    </tr></thead>
                    <tbody>
                      {unbilledSJ.map(sj => (
                        <tr key={sj.id} onClick={() => toggleSJ(sj.id)}
                          className={`border-b border-gray-100 dark:border-slate-700/20 cursor-pointer transition-colors ${selectedSJIds.has(sj.id) ? 'bg-amber-500/10' : 'hover:bg-gray-50 dark:hover:bg-slate-700/20'}`}>
                          <td className="px-3 py-2 text-center">
                            {selectedSJIds.has(sj.id)
                              ? <CheckSquare size={16} className="text-amber-400 inline" />
                              : <Square size={16} className="text-gray-300 dark:text-slate-600 inline" />}
                          </td>
                          <td className="px-3 py-2 font-mono">{sj.no_surat_jalan}</td>
                          <td className="px-3 py-2 text-slate-400">{fmtDate(sj.tanggal)}</td>
                          <td className="px-3 py-2 text-slate-400">{sj.wilayah_nama}</td>
                          <td className="px-3 py-2 text-right font-medium">{fmt(sj.total_penjualan)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {selectedSJIds.size > 0 && (
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-slate-700/50">
                  <span className="text-sm text-gray-500 dark:text-slate-400">{selectedSJIds.size} SJ dipilih</span>
                  <span className="text-lg font-bold text-amber-400">{fmt(selectedTotal)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button onClick={save} disabled={!formPelangganId || selectedSJIds.size === 0}>
              Simpan Tagihan
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={remove}
        title="Hapus Surat Tagihan" message={`Yakin hapus "${deleteItem?.no_tagihan}"? Surat Jalan yang terkait akan kembali ke status belum ditagih.`} />
    </div>
  );
}
