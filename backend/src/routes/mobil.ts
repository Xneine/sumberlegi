import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

router.get('/', (req, res) => {
    const db = getDb();
    const { search, status } = req.query;
    let sql = 'SELECT * FROM mobil WHERE 1=1';
    const params: any[] = [];
    if (search) { sql += ' AND (no_polisi LIKE ? OR merk LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (status !== undefined) { sql += ' AND status = ?'; params.push(Number(status)); }
    sql += ' ORDER BY no_polisi ASC';
    res.json(db.prepare(sql).all(...params));
});

router.get('/:id', (req, res) => {
    const row = getDb().prepare('SELECT * FROM mobil WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});

router.post('/', (req, res) => {
    const { no_polisi, merk, jenis, isi_silinder, tahun_produksi, tahun_rakit, warna, no_rangka, no_mesin, nama_bpkb, perpanjangan_stnk, perpanjangan_kir, status } = req.body;
    if (!no_polisi) return res.status(400).json({ error: 'No. Polisi wajib diisi' });
    try {
        const result = getDb().prepare(
            'INSERT INTO mobil (no_polisi, merk, jenis, isi_silinder, tahun_produksi, tahun_rakit, warna, no_rangka, no_mesin, nama_bpkb, perpanjangan_stnk, perpanjangan_kir, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(no_polisi, merk || '', jenis || 'Colt Diesel', isi_silinder || 0, tahun_produksi || 2000, tahun_rakit || 2000, warna || '', no_rangka || '', no_mesin || '', nama_bpkb || '', perpanjangan_stnk || '', perpanjangan_kir || '', status ?? 1);
        res.status(201).json({ id: result.lastInsertRowid });
    } catch (e: any) {
        if (e.message?.includes('UNIQUE')) return res.status(409).json({ error: 'No. Polisi sudah terdaftar' });
        throw e;
    }
});

router.put('/:id', (req, res) => {
    const { no_polisi, merk, jenis, isi_silinder, tahun_produksi, tahun_rakit, warna, no_rangka, no_mesin, nama_bpkb, perpanjangan_stnk, perpanjangan_kir, status } = req.body;
    try {
        const result = getDb().prepare(
            `UPDATE mobil SET no_polisi=?, merk=?, jenis=?, isi_silinder=?, tahun_produksi=?, tahun_rakit=?, warna=?, no_rangka=?, no_mesin=?, nama_bpkb=?, perpanjangan_stnk=?, perpanjangan_kir=?, status=?, updated_at=datetime('now','localtime') WHERE id=?`
        ).run(no_polisi, merk || '', jenis, isi_silinder || 0, tahun_produksi || 2000, tahun_rakit || 2000, warna || '', no_rangka || '', no_mesin || '', nama_bpkb || '', perpanjangan_stnk || '', perpanjangan_kir || '', status ?? 1, req.params.id);
        if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true });
    } catch (e: any) {
        if (e.message?.includes('UNIQUE')) return res.status(409).json({ error: 'No. Polisi sudah terdaftar' });
        throw e;
    }
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM mobil WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
