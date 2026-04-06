// ============================================================
// SUMBER LEGI — Dummy Data
// ============================================================

// --- Types ---
export interface Wilayah {
    id: number;
    nama: string;
    keterangan: string;
    status: 'Aktif' | 'Nonaktif';
}

export interface Barang {
    id: number;
    nama: string;
    jenis: 'PASIR' | 'BATU' | 'BATA MERAH';
    satuan: string[];
    hargaHarian?: number;
    keterangan: string;
    status: 'Aktif' | 'Nonaktif';
}

export interface Pelanggan {
    id: number;
    nama: string;
    wilayah: string;
    status: 'Aktif' | 'Nonaktif';
}

export interface Proyek {
    id: number;
    nama: string;
}

export interface Sopir {
    id: number;
    nama: string;
}

export interface SuratJalan {
    id: number;
    noSJ: string;
    tanggal: string;
    sopir: string;
    pelanggan: string;
    proyek: string;
    barang: string;
    wilayah: string;
    ritase: number;
    volume: number;
    status: 'Selesai' | 'Proses' | 'Batal';
}

export interface HargaBeli {
    id: number;
    wilayah: string;
    pelanggan: string;
    proyek: string;
    hargaBeliPerRit: number;
    hargaBeliPerM3: number;
    hargaBeliWL: number;
    hargaBeliPL: number;
    hargaBeliKP: number;
    perkiraanSolar: number;
}

export interface HargaJual {
    id: number;
    pelanggan: string;
    wilayah: string;
    proyek: string;
    barang: string;
    hargaBijiBiasa: number;
    hargaBijiMember: number;
    hargaBijiKhusus: number;
    hargaTransportWL: number;
    hargaTransportPL: number;
    hargaTransportKP: number;
    hargaTransportRit: number;
    biayaSopirPersen: number;
    hargaRitaseBiasa: number;
    hargaRitaseMember: number;
    hargaRitaseKhusus: number;
    hargaVolumeBiasa: number;
    hargaVolumeMember: number;
    hargaVolumeKhusus: number;
}

// --- Data ---

export const wilayahData: Wilayah[] = [
    { id: 1, nama: 'JEMBER', keterangan: 'Kota Jember pusat', status: 'Aktif' },
    { id: 2, nama: 'WIROLEGI', keterangan: 'Kecamatan Wirolegi', status: 'Aktif' },
    { id: 3, nama: 'MANGLI', keterangan: 'Daerah Mangli', status: 'Aktif' },
    { id: 4, nama: 'JENGGAWAH', keterangan: 'Kecamatan Jenggawah', status: 'Aktif' },
    { id: 5, nama: 'TEGAL BESAR', keterangan: 'Daerah Tegal Besar', status: 'Aktif' },
    { id: 6, nama: 'SEMPUSARI', keterangan: 'Daerah Sempusari', status: 'Aktif' },
    { id: 7, nama: 'KALIWINING', keterangan: 'Kecamatan Kaliwining', status: 'Aktif' },
    { id: 8, nama: 'SEMBORO', keterangan: 'Kecamatan Semboro', status: 'Aktif' },
    { id: 9, nama: 'MUMBULSARI', keterangan: 'Kecamatan Mumbulsari', status: 'Aktif' },
    { id: 10, nama: 'AMBULU', keterangan: 'Kecamatan Ambulu', status: 'Aktif' },
    { id: 11, nama: 'BALUNG', keterangan: 'Kecamatan Balung', status: 'Aktif' },
    { id: 12, nama: 'BONDOWOSO', keterangan: 'Kabupaten Bondowoso', status: 'Nonaktif' },
    { id: 13, nama: 'MAESAN', keterangan: 'Kecamatan Maesan', status: 'Aktif' },
    { id: 14, nama: 'PATRANG', keterangan: 'Kecamatan Patrang', status: 'Aktif' },
    { id: 15, nama: 'BANYUWANGI', keterangan: 'Kabupaten Banyuwangi', status: 'Aktif' },
];

export const barangData: Barang[] = [
    { id: 1, nama: 'ABU BATU', jenis: 'PASIR', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 2, nama: 'AGREGAT PM 1X1', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 3, nama: 'B. PARKIR', jenis: 'PASIR', satuan: ['Ritase'], keterangan: '', status: 'Aktif' },
    { id: 4, nama: 'BAMBU', jenis: 'BATA MERAH', satuan: ['Harian'], keterangan: '', status: 'Aktif' },
    { id: 5, nama: 'BATA MERAH', jenis: 'BATA MERAH', satuan: ['Biji'], keterangan: '', status: 'Aktif' },
    { id: 6, nama: 'BATAKO', jenis: 'BATA MERAH', satuan: ['Biji'], keterangan: '', status: 'Aktif' },
    { id: 7, nama: 'BATU COR 1/2 BEDADUNG', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 8, nama: 'BATU COR PM 1X1', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 9, nama: 'BATU COR PM 1X2', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 10, nama: 'BATU COR PM 2X3', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 11, nama: 'BATU COR PT 1X2', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 12, nama: 'BATU COR PT 2X3', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 13, nama: 'BATU CORAL SUNGAI', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 14, nama: 'BATU ONDERLA', jenis: 'BATU', satuan: ['Ritase'], keterangan: '', status: 'Aktif' },
    { id: 15, nama: 'BATU PIRING', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 16, nama: 'BATU PONDASI', jenis: 'BATU', satuan: ['Ritase'], keterangan: '', status: 'Aktif' },
    { id: 17, nama: 'BATU PONDASI UNCALAN', jenis: 'BATU', satuan: ['Ritase'], keterangan: '', status: 'Aktif' },
    { id: 18, nama: 'BATU RAEN', jenis: 'BATU', satuan: ['Ritase'], keterangan: '', status: 'Aktif' },
    { id: 19, nama: 'BATU SUNGAI', jenis: 'BATU', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
    { id: 20, nama: 'PASIR URUG', jenis: 'PASIR', satuan: ['Ritase', 'M3'], keterangan: '', status: 'Aktif' },
];

export const pelangganData: Pelanggan[] = [
    { id: 1, nama: 'B. AWA', wilayah: 'JEMBER', status: 'Aktif' },
    { id: 2, nama: 'B. DESI', wilayah: 'MANGLI', status: 'Aktif' },
    { id: 3, nama: 'B. DIDIN', wilayah: 'PATRANG', status: 'Aktif' },
    { id: 4, nama: 'B. DINA', wilayah: 'JEMBER', status: 'Aktif' },
    { id: 5, nama: 'B. SIONG PUN', wilayah: 'WIROLEGI', status: 'Aktif' },
    { id: 6, nama: 'B. SITI (SUTOYO)', wilayah: 'JEMBER', status: 'Aktif' },
    { id: 7, nama: 'B. YULIA', wilayah: 'SEMPUSARI', status: 'Aktif' },
    { id: 8, nama: 'B. YUNI', wilayah: 'MANGLI', status: 'Aktif' },
    { id: 9, nama: 'BANGSAL MAYANGSARI', wilayah: 'AMBULU', status: 'Aktif' },
];

export const proyekData: Proyek[] = [
    { id: 1, nama: 'PROYEK A' },
    { id: 2, nama: 'PROYEK B' },
    { id: 3, nama: 'PROYEK MAYANGSARI' },
    { id: 4, nama: 'PROYEK BALUNG INDAH' },
];

export const sopirData: Sopir[] = [
    { id: 1, nama: 'AHMAD' },
    { id: 2, nama: 'BUDI' },
    { id: 3, nama: 'SUPRI' },
    { id: 4, nama: 'WAHYU' },
    { id: 5, nama: 'DONI' },
];

export const suratJalanData: SuratJalan[] = [
    { id: 1, noSJ: 'SJ-001', tanggal: '2024-03-01', sopir: 'AHMAD', pelanggan: 'B. AWA', proyek: 'PROYEK A', barang: 'ABU BATU', wilayah: 'JEMBER', ritase: 3, volume: 9.0, status: 'Selesai' },
    { id: 2, noSJ: 'SJ-002', tanggal: '2024-03-02', sopir: 'BUDI', pelanggan: 'B. DESI', proyek: 'PROYEK B', barang: 'BATU PONDASI', wilayah: 'MANGLI', ritase: 2, volume: 6.0, status: 'Selesai' },
    { id: 3, noSJ: 'SJ-003', tanggal: '2024-03-03', sopir: 'AHMAD', pelanggan: 'BANGSAL MAYANGSARI', proyek: 'PROYEK MAYANGSARI', barang: 'BATA MERAH', wilayah: 'AMBULU', ritase: 4, volume: 0, status: 'Proses' },
    { id: 4, noSJ: 'SJ-004', tanggal: '2024-03-04', sopir: 'SUPRI', pelanggan: 'B. SIONG PUN', proyek: 'PROYEK A', barang: 'PASIR URUG', wilayah: 'WIROLEGI', ritase: 1, volume: 3.0, status: 'Proses' },
    { id: 5, noSJ: 'SJ-005', tanggal: '2024-03-05', sopir: 'BUDI', pelanggan: 'B. DINA', proyek: 'PROYEK BALUNG INDAH', barang: 'BATAKO', wilayah: 'JEMBER', ritase: 2, volume: 0, status: 'Batal' },
];

export const hargaBeliData: HargaBeli[] = [
    { id: 1, wilayah: 'JEMBER', pelanggan: 'B. AWA', proyek: 'PROYEK A', hargaBeliPerRit: 150000, hargaBeliPerM3: 50000, hargaBeliWL: 75000, hargaBeliPL: 80000, hargaBeliKP: 85000, perkiraanSolar: 12 },
    { id: 2, wilayah: 'MANGLI', pelanggan: 'B. DESI', proyek: 'PROYEK B', hargaBeliPerRit: 175000, hargaBeliPerM3: 55000, hargaBeliWL: 80000, hargaBeliPL: 85000, hargaBeliKP: 90000, perkiraanSolar: 15 },
    { id: 3, wilayah: 'AMBULU', pelanggan: 'BANGSAL MAYANGSARI', proyek: 'PROYEK MAYANGSARI', hargaBeliPerRit: 200000, hargaBeliPerM3: 65000, hargaBeliWL: 90000, hargaBeliPL: 95000, hargaBeliKP: 100000, perkiraanSolar: 20 },
];

export const hargaJualData: HargaJual[] = [
    {
        id: 1, pelanggan: 'B. AWA', wilayah: 'JEMBER', proyek: 'PROYEK A', barang: 'ABU BATU',
        hargaBijiBiasa: 0, hargaBijiMember: 0, hargaBijiKhusus: 0,
        hargaTransportWL: 50000, hargaTransportPL: 55000, hargaTransportKP: 60000,
        hargaTransportRit: 150000, biayaSopirPersen: 10,
        hargaRitaseBiasa: 250000, hargaRitaseMember: 235000, hargaRitaseKhusus: 220000,
        hargaVolumeBiasa: 85000, hargaVolumeMember: 80000, hargaVolumeKhusus: 75000,
    },
    {
        id: 2, pelanggan: 'B. DESI', wilayah: 'MANGLI', proyek: 'PROYEK B', barang: 'BATU PONDASI',
        hargaBijiBiasa: 0, hargaBijiMember: 0, hargaBijiKhusus: 0,
        hargaTransportWL: 60000, hargaTransportPL: 65000, hargaTransportKP: 70000,
        hargaTransportRit: 175000, biayaSopirPersen: 12,
        hargaRitaseBiasa: 300000, hargaRitaseMember: 280000, hargaRitaseKhusus: 260000,
        hargaVolumeBiasa: 95000, hargaVolumeMember: 90000, hargaVolumeKhusus: 85000,
    },
];

// --- Menu structure ---
export interface MenuItem {
    label: string;
    path: string;
}

export interface MenuGroup {
    label: string;
    key: string;
    items: MenuItem[];
}

export const menuStructure: MenuGroup[] = [
    {
        label: 'Master',
        key: 'master',
        items: [
            { label: 'Barang', path: '/master/barang' },
            { label: 'Mobil / Armada', path: '/master/mobil-armada' },
            { label: 'Sopir', path: '/master/sopir' },
            { label: 'Pelanggan', path: '/master/pelanggan' },
            { label: 'Proyek', path: '/master/proyek' },
            { label: 'Sparepart', path: '/master/sparepart' },
            { label: 'Harga Jual Muatan', path: '/master/harga-jual-muatan' },
            { label: 'Harga Beli Muatan', path: '/master/harga-beli-muatan' },
            { label: 'Wilayah', path: '/master/wilayah' },
        ],
    },
    {
        label: 'Transaksi',
        key: 'transaksi',
        items: [
            { label: 'Surat Jalan', path: '/transaksi/surat-jalan' },
            { label: 'Pembelian Sparepart', path: '/transaksi/pembelian-sparepart' },
            { label: 'Pemakaian Sparepart', path: '/transaksi/pemakaian-sparepart' },
            { label: 'Surat Tagihan', path: '/transaksi/surat-tagihan' },
            { label: 'Pembayaran Tagihan', path: '/transaksi/pembayaran-tagihan' },
            { label: 'Pemakaian Solar', path: '/transaksi/pemakaian-solar' },
            { label: 'Biaya Lain-lain', path: '/transaksi/biaya-lain' },
            { label: 'Gaji Sopir', path: '/transaksi/gaji-sopir' },
        ],
    },
    {
        label: 'Laporan',
        key: 'laporan',
        items: [
            { label: 'Laporan Ritase', path: '/laporan/ritase' },
            { label: 'Laporan Keuangan', path: '/laporan/keuangan' },
            { label: 'Laporan Solar', path: '/laporan/solar' },
        ],
    },
    {
        label: 'Utilitas',
        key: 'utilitas',
        items: [
            { label: 'Pengaturan Sistem', path: '/utilitas/pengaturan' },
            { label: 'Backup Data', path: '/utilitas/backup' },
        ],
    },
    {
        label: 'Koreksi',
        key: 'koreksi',
        items: [
            { label: 'Koreksi Data', path: '/koreksi/data' },
            { label: 'Koreksi Transaksi', path: '/koreksi/transaksi' },
        ],
    },
];

// --- Helper ---
export function formatRupiah(value: number): string {
    return 'Rp. ' + value.toLocaleString('id-ID');
}

export function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
