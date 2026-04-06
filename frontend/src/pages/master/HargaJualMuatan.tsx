import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { pelangganData, wilayahData, proyekData, barangData, hargaJualData, formatRupiah } from '../../data/dummyData';
import SearchableSelect from '../../components/ui/SearchableSelect';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import SegmentedControl from '../../components/ui/SegmentedControl';
import ConfirmModal from '../../components/shared/ConfirmModal';

const HARGA_TIERS = ['Harga Biasa', 'Harga Member', 'Harga Khusus'];

export default function HargaJualMuatanPage() {
  const [pelanggan, setPelanggan] = useState('');
  const [wilayah, setWilayah] = useState('');
  const [proyek, setProyek] = useState('');
  const [barang, setBarang] = useState('');

  const [tierBiji, setTierBiji] = useState('Harga Biasa');
  const [tierRitase, setTierRitase] = useState('Harga Biasa');
  const [tierVolume, setTierVolume] = useState('Harga Biasa');

  const [form, setForm] = useState({
    hargaBijiBiasa: 0, hargaBijiMember: 0, hargaBijiKhusus: 0,
    hargaTransportWL: 0, hargaTransportPL: 0, hargaTransportKP: 0,
    hargaTransportRit: 0, biayaSopirPersen: 0,
    hargaRitaseBiasa: 0, hargaRitaseMember: 0, hargaRitaseKhusus: 0,
    hargaVolumeBiasa: 0, hargaVolumeMember: 0, hargaVolumeKhusus: 0,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const pelangganOptions = pelangganData.filter((p) => p.status === 'Aktif').map((p) => ({ value: p.nama, label: p.nama }));
  const wilayahOptions = wilayahData.filter((w) => w.status === 'Aktif').map((w) => ({ value: w.nama, label: w.nama }));
  const proyekOptions = proyekData.map((p) => ({ value: p.nama, label: p.nama }));
  const barangOptions = barangData.filter((b) => b.status === 'Aktif').map((b) => ({ value: b.nama, label: b.nama }));

  const isReady = wilayah && barang;

  const loadData = (p: string, w: string, pr: string, b: string) => {
    const existing = hargaJualData.find(
      (h) => h.pelanggan === p && h.wilayah === w && h.barang === b && (pr ? h.proyek === pr : true)
    );
    if (existing) {
      setForm({
        hargaBijiBiasa: existing.hargaBijiBiasa, hargaBijiMember: existing.hargaBijiMember, hargaBijiKhusus: existing.hargaBijiKhusus,
        hargaTransportWL: existing.hargaTransportWL, hargaTransportPL: existing.hargaTransportPL, hargaTransportKP: existing.hargaTransportKP,
        hargaTransportRit: existing.hargaTransportRit, biayaSopirPersen: existing.biayaSopirPersen,
        hargaRitaseBiasa: existing.hargaRitaseBiasa, hargaRitaseMember: existing.hargaRitaseMember, hargaRitaseKhusus: existing.hargaRitaseKhusus,
        hargaVolumeBiasa: existing.hargaVolumeBiasa, hargaVolumeMember: existing.hargaVolumeMember, hargaVolumeKhusus: existing.hargaVolumeKhusus,
      });
    } else {
      setForm({
        hargaBijiBiasa: 0, hargaBijiMember: 0, hargaBijiKhusus: 0,
        hargaTransportWL: 0, hargaTransportPL: 0, hargaTransportKP: 0,
        hargaTransportRit: 0, biayaSopirPersen: 0,
        hargaRitaseBiasa: 0, hargaRitaseMember: 0, hargaRitaseKhusus: 0,
        hargaVolumeBiasa: 0, hargaVolumeMember: 0, hargaVolumeKhusus: 0,
      });
    }
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const getBijiValue = () => {
    if (tierBiji === 'Harga Biasa') return form.hargaBijiBiasa;
    if (tierBiji === 'Harga Member') return form.hargaBijiMember;
    return form.hargaBijiKhusus;
  };

  const setBijiValue = (v: number) => {
    if (tierBiji === 'Harga Biasa') setForm({ ...form, hargaBijiBiasa: v });
    else if (tierBiji === 'Harga Member') setForm({ ...form, hargaBijiMember: v });
    else setForm({ ...form, hargaBijiKhusus: v });
  };

  const getRitaseValue = () => {
    if (tierRitase === 'Harga Biasa') return form.hargaRitaseBiasa;
    if (tierRitase === 'Harga Member') return form.hargaRitaseMember;
    return form.hargaRitaseKhusus;
  };

  const setRitaseValue = (v: number) => {
    if (tierRitase === 'Harga Biasa') setForm({ ...form, hargaRitaseBiasa: v });
    else if (tierRitase === 'Harga Member') setForm({ ...form, hargaRitaseMember: v });
    else setForm({ ...form, hargaRitaseKhusus: v });
  };

  const getVolumeValue = () => {
    if (tierVolume === 'Harga Biasa') return form.hargaVolumeBiasa;
    if (tierVolume === 'Harga Member') return form.hargaVolumeMember;
    return form.hargaVolumeKhusus;
  };

  const setVolumeValue = (v: number) => {
    if (tierVolume === 'Harga Biasa') setForm({ ...form, hargaVolumeBiasa: v });
    else if (tierVolume === 'Harga Member') setForm({ ...form, hargaVolumeMember: v });
    else setForm({ ...form, hargaVolumeKhusus: v });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Harga Jual Muatan</h1>
        <p className="text-sm text-slate-400 mt-1">Atur harga jual per pelanggan, wilayah, dan barang</p>
      </div>

      {/* Selector Panel */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Pilih Data</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SearchableSelect
            label="Nama Pelanggan"
            options={pelangganOptions}
            value={pelanggan}
            onChange={(v) => { setPelanggan(v); loadData(v, wilayah, proyek, barang); }}
            placeholder="Cari pelanggan..."
          />
          <SearchableSelect
            label="Wilayah"
            required
            options={wilayahOptions}
            value={wilayah}
            onChange={(v) => { setWilayah(v); loadData(pelanggan, v, proyek, barang); }}
            placeholder="Pilih wilayah..."
          />
          <SearchableSelect
            label="Nama Proyek"
            options={[{ value: '', label: '(Tanpa Proyek)' }, ...proyekOptions]}
            value={proyek}
            onChange={(v) => { setProyek(v); loadData(pelanggan, wilayah, v, barang); }}
            placeholder="Cari proyek..."
          />
          <SearchableSelect
            label="Nama Barang"
            required
            options={barangOptions}
            value={barang}
            onChange={(v) => { setBarang(v); loadData(pelanggan, wilayah, proyek, v); }}
            placeholder="Pilih barang..."
          />
        </div>
      </div>

      {/* Pricing Sections */}
      <div className={`space-y-4 transition-opacity ${isReady ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>

        {/* Section A — Harga Biji */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">A — Harga Biji</h3>
            <SegmentedControl options={HARGA_TIERS} value={tierBiji} onChange={setTierBiji} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Input
                label={`${tierBiji} /bj`}
                prefix="Rp."
                type="number"
                value={getBijiValue() || ''}
                onChange={(e) => setBijiValue(Number(e.target.value))}
                placeholder="0"
              />
              {getBijiValue() > 0 && <p className="text-xs text-slate-500 mt-1">{formatRupiah(getBijiValue())}</p>}
            </div>
            <div className="space-y-3">
              <Input label="Harga Transport WL /bj" prefix="Rp." type="number" value={form.hargaTransportWL || ''} onChange={(e) => setForm({ ...form, hargaTransportWL: Number(e.target.value) })} placeholder="0" />
              <Input label="Harga Transport PL /bj" prefix="Rp." type="number" value={form.hargaTransportPL || ''} onChange={(e) => setForm({ ...form, hargaTransportPL: Number(e.target.value) })} placeholder="0" />
              <Input label="Harga Transport KP /bj" prefix="Rp." type="number" value={form.hargaTransportKP || ''} onChange={(e) => setForm({ ...form, hargaTransportKP: Number(e.target.value) })} placeholder="0" />
            </div>
          </div>
        </div>

        {/* Section B — Harga Transport (Ritase) */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">B — Harga Transport (Ritase)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Input
                label="Harga Transport / rit"
                prefix="Rp."
                type="number"
                required
                value={form.hargaTransportRit || ''}
                onChange={(e) => setForm({ ...form, hargaTransportRit: Number(e.target.value) })}
                placeholder="0"
              />
              {form.hargaTransportRit > 0 && <p className="text-xs text-slate-500 mt-1">{formatRupiah(form.hargaTransportRit)}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Biaya Sopir</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={form.biayaSopirPersen || ''}
                  onChange={(e) => setForm({ ...form, biayaSopirPersen: Number(e.target.value) })}
                  placeholder="0"
                  className="flex-1"
                />
                <span className="text-sm text-slate-400 font-medium">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section C — Harga Ritase */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">C — Harga Ritase</h3>
            <SegmentedControl options={HARGA_TIERS} value={tierRitase} onChange={setTierRitase} />
          </div>
          <div className="max-w-sm">
            <Input
              label={`${tierRitase} /rit`}
              prefix="Rp."
              type="number"
              value={getRitaseValue() || ''}
              onChange={(e) => setRitaseValue(Number(e.target.value))}
              placeholder="0"
            />
            {getRitaseValue() > 0 && <p className="text-xs text-slate-500 mt-1">{formatRupiah(getRitaseValue())}</p>}
          </div>
        </div>

        {/* Section D — Harga Volume */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">D — Harga Volume</h3>
            <SegmentedControl options={HARGA_TIERS} value={tierVolume} onChange={setTierVolume} />
          </div>
          <div className="max-w-sm">
            <Input
              label={`${tierVolume} /m³`}
              prefix="Rp."
              type="number"
              value={getVolumeValue() || ''}
              onChange={(e) => setVolumeValue(Number(e.target.value))}
              placeholder="0"
            />
            {getVolumeValue() > 0 && <p className="text-xs text-slate-500 mt-1">{formatRupiah(getVolumeValue())}</p>}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-xl p-5">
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
          setForm({
            hargaBijiBiasa: 0, hargaBijiMember: 0, hargaBijiKhusus: 0,
            hargaTransportWL: 0, hargaTransportPL: 0, hargaTransportKP: 0,
            hargaTransportRit: 0, biayaSopirPersen: 0,
            hargaRitaseBiasa: 0, hargaRitaseMember: 0, hargaRitaseKhusus: 0,
            hargaVolumeBiasa: 0, hargaVolumeMember: 0, hargaVolumeKhusus: 0,
          });
          setShowDeleteConfirm(false);
        }}
        message="Yakin ingin menghapus data harga jual ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}
