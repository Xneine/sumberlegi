import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// List all, optionally filter by pelanggan_id, wilayah_id, barang_id
router.get('/', (req, res) => {
    const db = getDb();
    const { pelanggan_id, wilayah_id, proyek_id, barang_id } = req.query;
    let sql = `SELECT h.*, 
    pel.nama as pelanggan_nama, 
    w.nama as wilayah_nama, 
    p.nama as proyek_nama, 
    b.nama as barang_nama, b.jenis as barang_jenis, b.satuan as barang_satuan
    FROM harga_jual h
    LEFT JOIN pelanggan pel ON h.pelanggan_id = pel.id
    LEFT JOIN wilayah w ON h.wilayah_id = w.id
    LEFT JOIN proyek p ON h.proyek_id = p.id
    LEFT JOIN barang b ON h.barang_id = b.id
    WHERE 1=1`;
    const params: any[] = [];
    if (pelanggan_id) { sql += ' AND h.pelanggan_id = ?'; params.push(Number(pelanggan_id)); }
    if (wilayah_id) { sql += ' AND h.wilayah_id = ?'; params.push(Number(wilayah_id)); }
    if (proyek_id) { sql += ' AND h.proyek_id = ?'; params.push(Number(proyek_id)); }
    if (barang_id) { sql += ' AND h.barang_id = ?'; params.push(Number(barang_id)); }
    sql += ' ORDER BY pel.nama ASC, b.nama ASC';
    res.json(db.prepare(sql).all(...params));
});

// Lookup specific price: GET /api/harga-jual/lookup?pelanggan_id=&wilayah_id=&barang_id=
router.get('/lookup', (req, res) => {
    const { pelanggan_id, wilayah_id, barang_id, proyek_id } = req.query;
    if (!pelanggan_id || !wilayah_id || !barang_id) {
        return res.status(400).json({ error: 'pelanggan_id, wilayah_id, barang_id required' });
    }
    let sql = `SELECT h.*, b.satuan as barang_satuan FROM harga_jual h 
    LEFT JOIN barang b ON h.barang_id = b.id
    WHERE h.pelanggan_id = ? AND h.wilayah_id = ? AND h.barang_id = ?`;
    const params: any[] = [Number(pelanggan_id), Number(wilayah_id), Number(barang_id)];
    if (proyek_id) { sql += ' AND h.proyek_id = ?'; params.push(Number(proyek_id)); }
    sql += ' LIMIT 1';
    const row = getDb().prepare(sql).get(...params);
    res.json(row || null);
});

router.get('/:id', (req, res) => {
    const row = getDb().prepare(
        `SELECT h.*, pel.nama as pelanggan_nama, w.nama as wilayah_nama, p.nama as proyek_nama, b.nama as barang_nama, b.satuan as barang_satuan
     FROM harga_jual h
     LEFT JOIN pelanggan pel ON h.pelanggan_id = pel.id
     LEFT JOIN wilayah w ON h.wilayah_id = w.id
     LEFT JOIN proyek p ON h.proyek_id = p.id
     LEFT JOIN barang b ON h.barang_id = b.id
     WHERE h.id = ?`
    ).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
});

router.post('/', (req, res) => {
    const { pelanggan_id, wilayah_id, proyek_id, barang_id, harga_biji, harga_ritase, harga_volume, harga_transport } = req.body;
    if (!pelanggan_id || !wilayah_id || !barang_id) {
        return res.status(400).json({ error: 'Pelanggan, Wilayah, dan Barang wajib diisi' });
    }
    const result = getDb().prepare(
        'INSERT INTO harga_jual (pelanggan_id, wilayah_id, proyek_id, barang_id, harga_biji, harga_ritase, harga_volume, harga_transport) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(pelanggan_id, wilayah_id, proyek_id || null, barang_id, harga_biji || 0, harga_ritase || 0, harga_volume || 0, harga_transport || 0);
    res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
    const { pelanggan_id, wilayah_id, proyek_id, barang_id, harga_biji, harga_ritase, harga_volume, harga_transport } = req.body;
    const result = getDb().prepare(
        'UPDATE harga_jual SET pelanggan_id=?, wilayah_id=?, proyek_id=?, barang_id=?, harga_biji=?, harga_ritase=?, harga_volume=?, harga_transport=?, updated_at=datetime("now","localtime") WHERE id=?'
    ).run(pelanggan_id, wilayah_id, proyek_id || null, barang_id, harga_biji || 0, harga_ritase || 0, harga_volume || 0, harga_transport || 0, req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM harga_jual WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
