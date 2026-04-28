import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// List with filters
router.get('/', (req, res) => {
    const db = getDb();
    const { search, pelanggan_id, sopir_id, tanggal_dari, tanggal_sampai, unbilled } = req.query;
    let sql = `SELECT sj.*, 
    s.nama as sopir_nama, m.no_polisi, pel.nama as pelanggan_nama,
    w.nama as wilayah_nama, p.nama as proyek_nama
    FROM surat_jalan sj
    LEFT JOIN sopir s ON sj.sopir_id = s.id
    LEFT JOIN mobil m ON sj.mobil_id = m.id
    LEFT JOIN pelanggan pel ON sj.pelanggan_id = pel.id
    LEFT JOIN wilayah w ON sj.wilayah_id = w.id
    LEFT JOIN proyek p ON sj.proyek_id = p.id
    WHERE 1=1`;
    const params: any[] = [];
    if (search) { sql += ' AND sj.no_surat_jalan LIKE ?'; params.push(`%${search}%`); }
    if (pelanggan_id) { sql += ' AND sj.pelanggan_id = ?'; params.push(Number(pelanggan_id)); }
    if (sopir_id) { sql += ' AND sj.sopir_id = ?'; params.push(Number(sopir_id)); }
    if (tanggal_dari) { sql += ' AND sj.tanggal >= ?'; params.push(tanggal_dari); }
    if (tanggal_sampai) { sql += ' AND sj.tanggal <= ?'; params.push(tanggal_sampai); }
    if (unbilled === 'true') { sql += ' AND sj.surat_tagihan_id IS NULL'; }
    sql += ' ORDER BY sj.tanggal DESC, sj.id DESC';
    res.json(db.prepare(sql).all(...params));
});

// Lookup by no_surat_jalan
router.get('/lookup/:no', (req, res) => {
    const db = getDb();
    const sj = db.prepare(
        `SELECT sj.*, s.nama as sopir_nama, m.no_polisi, pel.nama as pelanggan_nama,
     w.nama as wilayah_nama, p.nama as proyek_nama
     FROM surat_jalan sj
     LEFT JOIN sopir s ON sj.sopir_id = s.id
     LEFT JOIN mobil m ON sj.mobil_id = m.id
     LEFT JOIN pelanggan pel ON sj.pelanggan_id = pel.id
     LEFT JOIN wilayah w ON sj.wilayah_id = w.id
     LEFT JOIN proyek p ON sj.proyek_id = p.id
     WHERE sj.no_surat_jalan = ?`
    ).get(req.params.no) as any;
    if (!sj) return res.status(404).json({ error: 'Not found' });

    const items = db.prepare(
        `SELECT si.*, b.nama as barang_nama 
     FROM surat_jalan_item si 
     LEFT JOIN barang b ON si.barang_id = b.id
     WHERE si.surat_jalan_id = ?`
    ).all(sj.id);

    res.json({ ...sj, items });
});

// Get single with items
router.get('/:id', (req, res) => {
    const db = getDb();
    const sj = db.prepare(
        `SELECT sj.*, s.nama as sopir_nama, m.no_polisi, pel.nama as pelanggan_nama,
     w.nama as wilayah_nama, p.nama as proyek_nama
     FROM surat_jalan sj
     LEFT JOIN sopir s ON sj.sopir_id = s.id
     LEFT JOIN mobil m ON sj.mobil_id = m.id
     LEFT JOIN pelanggan pel ON sj.pelanggan_id = pel.id
     LEFT JOIN wilayah w ON sj.wilayah_id = w.id
     LEFT JOIN proyek p ON sj.proyek_id = p.id
     WHERE sj.id = ?`
    ).get(req.params.id) as any;
    if (!sj) return res.status(404).json({ error: 'Not found' });

    const items = db.prepare(
        `SELECT si.*, b.nama as barang_nama 
     FROM surat_jalan_item si 
     LEFT JOIN barang b ON si.barang_id = b.id
     WHERE si.surat_jalan_id = ?`
    ).all(sj.id);

    res.json({ ...sj, items });
});

// Create with items
router.post('/', (req, res) => {
    const db = getDb();
    const { no_surat_jalan, sopir_id, mobil_id, pelanggan_id, wilayah_id, proyek_id, tanggal, harga_transport, items } = req.body;

    if (!no_surat_jalan || !sopir_id || !mobil_id || !pelanggan_id || !wilayah_id || !proyek_id || !tanggal) {
        return res.status(400).json({ error: 'Field wajib belum lengkap' });
    }

    const trx = db.transaction(() => {
        // Calculate total (barang + transport)
        let total = 0;
        if (items && items.length > 0) {
            for (const item of items) {
                total += (item.qty || 0) * (item.harga || 0) + (item.qty || 0) * (item.harga_transport || 0);
            }
        }

        const result = db.prepare(
            'INSERT INTO surat_jalan (no_surat_jalan, sopir_id, mobil_id, pelanggan_id, wilayah_id, proyek_id, tanggal, harga_transport, total_penjualan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(no_surat_jalan, sopir_id, mobil_id, pelanggan_id, wilayah_id, proyek_id, tanggal, harga_transport || 0, total);

        const sjId = result.lastInsertRowid;

        if (items && items.length > 0) {
            const insertItem = db.prepare(
                'INSERT INTO surat_jalan_item (surat_jalan_id, barang_id, satuan, qty, harga, harga_transport, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            for (const item of items) {
                const subtotal = (item.qty || 0) * (item.harga || 0);
                insertItem.run(sjId, item.barang_id, item.satuan || '', item.qty || 0, item.harga || 0, item.harga_transport || 0, subtotal);
            }
        }

        return sjId;
    });

    try {
        const id = trx();
        res.status(201).json({ id });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// Update with items
router.put('/:id', (req, res) => {
    const db = getDb();
    const { no_surat_jalan, sopir_id, mobil_id, pelanggan_id, wilayah_id, proyek_id, tanggal, harga_transport, items } = req.body;

    const trx = db.transaction(() => {
        let total = 0;
        if (items && items.length > 0) {
            for (const item of items) {
                total += (item.qty || 0) * (item.harga || 0) + (item.qty || 0) * (item.harga_transport || 0);
            }
        }

        const result = db.prepare(
            `UPDATE surat_jalan SET no_surat_jalan=?, sopir_id=?, mobil_id=?, pelanggan_id=?, wilayah_id=?, proyek_id=?, tanggal=?, harga_transport=?, total_penjualan=?, updated_at=datetime('now','localtime') WHERE id=?`
        ).run(no_surat_jalan, sopir_id, mobil_id, pelanggan_id, wilayah_id, proyek_id, tanggal, harga_transport || 0, total, req.params.id);

        if (result.changes === 0) throw new Error('Not found');

        // Replace items
        db.prepare('DELETE FROM surat_jalan_item WHERE surat_jalan_id = ?').run(req.params.id);
        if (items && items.length > 0) {
            const insertItem = db.prepare(
                'INSERT INTO surat_jalan_item (surat_jalan_id, barang_id, satuan, qty, harga, harga_transport, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            for (const item of items) {
                const subtotal = (item.qty || 0) * (item.harga || 0);
                insertItem.run(req.params.id, item.barang_id, item.satuan || '', item.qty || 0, item.harga || 0, item.harga_transport || 0, subtotal);
            }
        }
    });

    try {
        trx();
        res.json({ success: true });
    } catch (e: any) {
        if (e.message === 'Not found') return res.status(404).json({ error: 'Not found' });
        res.status(500).json({ error: e.message });
    }
});

router.delete('/:id', (req, res) => {
    const result = getDb().prepare('DELETE FROM surat_jalan WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
});

export default router;
