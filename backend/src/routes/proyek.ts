import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

router.get('/', (req, res) => {
    const db = getDb();
    const { search, status } = req.query;
    let sql = `SELECT p.*, pel.nama as pelanggan_nama, w.nama as wilayah_nama
    FROM proyek p
    LEFT JOIN pelanggan pel ON p.pelanggan_id = pel.id
    LEFT JOIN wilayah w ON p.wilayah_id = w.id
    WHERE 1=1`;
    const params: any[] = [];
    if (search) { sql += ' AND p.nama LIKE ?'; params.push(`%${search}%`); }
    if (status !== undefined) { sql += ' AND p.status = ?'; params.push(Number(status)); }
    sql += ' ORDER BY p.nama ASC';
    res.json(db.prepare(sql).all(...params));
});

router.get('/:id', (req, res) => {
    const row = getDb().prepare(
        `SELECT p.*, pel.nama as pelanggan_nama, w.nama as wilayah_nama
     FROM proyek p
     LEFT JOIN pelanggan pel ON p.pelanggan_id = pel.id
     LEFT JOIN wilayah w ON p.wilayah_id = w.id
     WHERE p.id = ?`
    ).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});

router.post('/', (req, res) => {
    const { nama, pelanggan_id, wilayah_id, pengawas, telepon_pengawas, alamat_proyek, keterangan, status } = req.body;
    if (!nama || !pelanggan_id || !wilayah_id) return res.status(400).json({ error: 'Nama, Pelanggan, dan Wilayah wajib diisi' });
    const result = getDb().prepare(
        'INSERT INTO proyek (nama, pelanggan_id, wilayah_id, pengawas, telepon_pengawas, alamat_proyek, keterangan, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(nama, pelanggan_id, wilayah_id, pengawas || '', telepon_pengawas || '', alamat_proyek || '', keterangan || '', status ?? 1);
    res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
    const { nama, pelanggan_id, wilayah_id, pengawas, telepon_pengawas, alamat_proyek, keterangan, status } = req.body;
    const result = getDb().prepare(
        'UPDATE proyek SET nama=?, pelanggan_id=?, wilayah_id=?, pengawas=?, telepon_pengawas=?, alamat_proyek=?, keterangan=?, status=?, updated_at=datetime("now","localtime") WHERE id=?'
    ).run(nama, pelanggan_id, wilayah_id, pengawas || '', telepon_pengawas || '', alamat_proyek || '', keterangan || '', status ?? 1, req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM proyek WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
