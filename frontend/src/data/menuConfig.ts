export interface MenuItem {
    label: string;
    path: string;
}

export interface MenuGroup {
    label: string;
    children: MenuItem[];
}

export const menuConfig: MenuGroup[] = [
    {
        label: 'Master',
        children: [
            { label: 'Barang', path: '/master/barang' },
            { label: 'Mobil / Armada', path: '/master/mobil' },
            { label: 'Sopir', path: '/master/sopir' },
            { label: 'Pelanggan', path: '/master/pelanggan' },
            { label: 'Proyek', path: '/master/proyek' },
            { label: 'Sparepart', path: '/master/sparepart' },
            { label: 'Wilayah', path: '/master/wilayah' },
            { label: 'Harga Jual Muatan', path: '/master/harga-jual' },
        ],
    },
    {
        label: 'Transaksi',
        children: [
            { label: 'Surat Jalan', path: '/transaksi/surat-jalan' },
            { label: 'Surat Tagihan', path: '/transaksi/surat-tagihan' },
        ],
    },
];
