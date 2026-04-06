import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { wilayahData, pelangganData, proyekData, hargaBeliData, formatRupiah } from '../../data/dummyData';
import SearchableSelect from '../../components/ui/SearchableSelect';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import ConfirmModal from '../../components/shared/ConfirmModal';

export default function HargaBeliMuatanPage() {
  const [wilayah, setWilayah] = useState('');
  const [pelanggan, setPelanggan] = useState('');
  const [proyek, setProyek] = useState('');

  const [form, setForm] = useState({
    hargaBeliPerRit: 0,
    hargaBeliPerM3: 0,
    hargaBeliWL: 0,
    hargaBeliPL: 0,
    hargaBeliKP: 0,
    perkiraanSolar: 0,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const wilayahOptions = wilayahData
    .filter((w) => w.status === 'Aktif')
    .map((w) => ({ value: w.nama, label: w.nama }));

  const pelangganOptions = pelangganData
    .filter((p) => p.status === 'Aktif')
    .map((p) => ({ value: p.nama, label: p.nama }));

  const proyekOptions = proyekData.map((p) => ({ value: p.nama, label: p.nama }));

  const isFilterReady = wilayah && pelanggan;

  // Load existing data when filter changes
  const handleFilterChange = (w: string, p: string, pr: string) => {
    const existing = hargaBeliData.find(
      (h) => h.wilayah === w && h.pelanggan === p && (pr ? h.proyek === pr : true)
    );
    if (existing) {
      setForm({
        hargaBeliPerRit: existing.hargaBeliPerRit,
        hargaBeliPerM3: existing.hargaBeliPerM3,
        hargaBeliWL: existing.hargaBeliWL,
        hargaBeliPL: existing.hargaBeliPL,
        hargaBeliKP: existing.hargaBeliKP,
        perkiraanSolar: existing.perkiraanSolar,
      });
    } else {
      setForm({ hargaBeliPerRit: 0, hargaBeliPerM3: 0, hargaBeliWL: 0, hargaBeliPL: 0, hargaBeliKP: 0, perkiraanSolar: 0 });
    }
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const priceFields = [
    { key: 'hargaBeliPerRit', label: 'Harga Beli per Rit', suffix: '/ rit' },
    { key: 'hargaBeliPerM3', label: 'Harga Beli per M3', suffix: '/ m³' },
    { key: 'hargaBeliWL', label: 'Harga Beli Bata Merah WL', suffix: '/ unit' },
    { key: 'hargaBeliPL', label: 'Harga Beli Bata Merah PL', suffix: '/ unit' },
    { key: 'hargaBeliKP', label: 'Harga Beli Bata Merah KP', suffix: '/ unit' },
  ] as const;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Harga Beli Muatan</h1>
        <p className="text-sm text-slate-400 mt-1">Atur harga beli berdasarkan wilayah dan pelanggan</p>
      </div>

      {/* Filter Panel */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Filter Data</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SearchableSelect
            label="Wilayah"
            required
            options={wilayahOptions}
            value={wilayah}
            onChange={(v) => { setWilayah(v); handleFilterChange(v, pelanggan, proyek); }}
            placeholder="Pilih wilayah..."
          />
          <SearchableSelect
            label="Pelanggan"
            required
            options={pelangganOptions}
            value={pelanggan}
            onChange={(v) => { setPelanggan(v); handleFilterChange(wilayah, v, proyek); }}
            placeholder="Pilih pelanggan..."
          />
          <SearchableSelect
            label="Proyek"
            options={[{ value: '', label: '(Tanpa Proyek)' }, ...proyekOptions]}
            value={proyek}
            onChange={(v) => { setProyek(v); handleFilterChange(wilayah, pelanggan, v); }}
            placeholder="Pilih proyek..."
          />
        </div>
      </div>

      {/* Pricing Form */}
      <div className={`bg-slate-800 border border-slate-700 rounded-xl p-5 transition-opacity ${isFilterReady ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Detail Harga Beli</h3>

        {isFilterReady && (
          <div className="text-xs text-slate-400 mb-4 bg-slate-700/50 rounded-lg px-3 py-2">
            Menampilkan harga untuk <span className="text-amber-400 font-medium">{pelanggan}</span> di wilayah <span className="text-amber-400 font-medium">{wilayah}</span>
            {proyek && <> — Proyek: <span className="text-amber-400 font-medium">{proyek}</span></>}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {priceFields.map((field) => (
            <div key={field.key} className="space-y-1">
              <label className="block text-sm font-medium text-slate-300">{field.label}</label>
              <div className="flex items-center gap-2">
                <Input
                  prefix="Rp."
                  type="number"
                  value={form[field.key] || ''}
                  onChange={(e) => setForm({ ...form, [field.key]: Number(e.target.value) })}
                  placeholder="0"
                  className="flex-1"
                />
                <span className="text-xs text-slate-500 whitespace-nowrap">{field.suffix}</span>
              </div>
              {form[field.key] > 0 && (
                <p className="text-xs text-slate-500">{formatRupiah(form[field.key])}</p>
              )}
            </div>
          ))}

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-300">Perkiraan Pemakaian Solar</label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={form.perkiraanSolar || ''}
                onChange={(e) => setForm({ ...form, perkiraanSolar: Number(e.target.value) })}
                placeholder="0"
                className="flex-1"
              />
              <span className="text-xs text-slate-500 whitespace-nowrap">Liter / RIT</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-700">
          <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
            <Trash2 size={16} />
            Hapus Data
          </Button>
          <div className="flex items-center gap-3">
            {saved && <span className="text-sm text-emerald-400 animate-pulse">✓ Tersimpan!</span>}
            <Button onClick={handleSave}>
              <Save size={16} />
              Simpan
            </Button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          setForm({ hargaBeliPerRit: 0, hargaBeliPerM3: 0, hargaBeliWL: 0, hargaBeliPL: 0, hargaBeliKP: 0, perkiraanSolar: 0 });
          setShowDeleteConfirm(false);
        }}
        message="Yakin ingin menghapus data harga beli ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}
