const API_BASE = import.meta.env.VITE_API_URL || `${window.location.origin}/api`;

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || 'Request failed');
    }
    return res.json();
}

export const api = {
    // Generic CRUD helpers
    list: <T>(path: string, params?: Record<string, string>) => {
        const qs = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<T[]>(`${path}${qs}`);
    },
    get: <T>(path: string, id: number) => request<T>(`${path}/${id}`),
    create: <T>(path: string, data: any) => request<T>(path, { method: 'POST', body: JSON.stringify(data) }),
    update: (path: string, id: number, data: any) => request<{ success: boolean }>(`${path}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    del: (path: string, id: number) => request<{ success: boolean }>(`${path}/${id}`, { method: 'DELETE' }),

    // Specific endpoints
    wilayah: '/wilayah',
    barang: '/barang',
    mobil: '/mobil',
    sopir: '/sopir',
    pelanggan: '/pelanggan',
    proyek: '/proyek',
    sparepart: '/sparepart',
    hargaJual: '/harga-jual',
    suratJalan: '/surat-jalan',
    suratTagihan: '/surat-tagihan',

    // Harga Jual lookup
    lookupHarga: (pelanggan_id: number, wilayah_id: number, barang_id: number, proyek_id?: number) => {
        const params = new URLSearchParams({
            pelanggan_id: String(pelanggan_id),
            wilayah_id: String(wilayah_id),
            barang_id: String(barang_id),
        });
        if (proyek_id) params.set('proyek_id', String(proyek_id));
        return request<any>(`/harga-jual/lookup?${params}`);
    },
};
