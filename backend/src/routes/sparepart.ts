import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

router.get('/', (req, res) => {
    const db = getDb();
    const { search, status } = req.query;
    let sql = 'SELECT * FROM sparepart WHERE 1=1';
    const params: any[] = [];
    if (search) { sql += ' AND nama LIKE ?'; params.push(`%${search}%`); }
    if (status !== undefined) { sql += ' AND status = ?'; params.push(Number(status)); }
    sql += ' ORDER BY nama ASC';
    res.json(db.prepare(sql).all(...params));
});

router.get('/:id', (req, res) => {
    const row = getDb().prepare('SELECT * FROM sparepart WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});

router.post('/', (req, res) => {
    const { nama, jenis, satuan, minimum_stok, harga_beli, stok_saat_ini, keterangan, status } = req.body;
    if (!nama) return res.status(400).json({ error: 'Nama wajib diisi' });
    const result = getDb().prepare(
        'INSERT INTO sparepart (nama, jenis, satuan, minimum_stok, harga_beli, stok_saat_ini, keterangan, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(nama, jenis || '', satuan || '', minimum_stok || 0, harga_beli || 0, stok_saat_ini || 0, keterangan || '', status ?? 1);
    res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
    const { nama, jenis, satuan, minimum_stok, harga_beli, stok_saat_ini, keterangan, status } = req.body;
    const result = getDb().prepare(
        'UPDATE sparepart SET nama=?, jenis=?, satuan=?, minimum_stok=?, harga_beli=?, stok_saat_ini=?, keterangan=?, status=?, updated_at=datetime("now","localtime") WHERE id=?'
    ).run(nama, jenis || '', satuan || '', minimum_stok || 0, harga_beli || 0, stok_saat_ini || 0, keterangan || '', status ?? 1, req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM sparepart WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
