import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

router.get('/', (req, res) => {
    const db = getDb();
    const { search, status } = req.query;
    let sql = 'SELECT * FROM pelanggan WHERE 1=1';
    const params: any[] = [];
    if (search) { sql += ' AND nama LIKE ?'; params.push(`%${search}%`); }
    if (status !== undefined) { sql += ' AND status = ?'; params.push(Number(status)); }
    sql += ' ORDER BY nama ASC';
    res.json(db.prepare(sql).all(...params));
});

router.get('/:id', (req, res) => {
    const row = getDb().prepare('SELECT * FROM pelanggan WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});

router.post('/', (req, res) => {
    const { nama, alamat, kota, no_hp, no_telepon, no_rekening_bank, keterangan, status } = req.body;
    if (!nama) return res.status(400).json({ error: 'Nama wajib diisi' });
    const result = getDb().prepare(
        'INSERT INTO pelanggan (nama, alamat, kota, no_hp, no_telepon, no_rekening_bank, keterangan, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(nama, alamat || '', kota || '', no_hp || '', no_telepon || '', no_rekening_bank || '', keterangan || '', status ?? 1);
    res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
    const { nama, alamat, kota, no_hp, no_telepon, no_rekening_bank, keterangan, status } = req.body;
    const result = getDb().prepare(
        'UPDATE pelanggan SET nama=?, alamat=?, kota=?, no_hp=?, no_telepon=?, no_rekening_bank=?, keterangan=?, status=?, updated_at=datetime("now","localtime") WHERE id=?'
    ).run(nama, alamat || '', kota || '', no_hp || '', no_telepon || '', no_rekening_bank || '', keterangan || '', status ?? 1, req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM pelanggan WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
