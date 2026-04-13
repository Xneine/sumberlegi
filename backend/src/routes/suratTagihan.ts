import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// Generate next tagihan number: MMYY/ST/0001
function generateNoTagihan(db: any, tanggal: string): string {
    const d = new Date(tanggal);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    const prefix = `${mm}${yy}/ST/`;

    const last = db.prepare(
        "SELECT no_tagihan FROM surat_tagihan WHERE no_tagihan LIKE ? ORDER BY no_tagihan DESC LIMIT 1"
    ).get(`${prefix}%`) as any;

    let nextNum = 1;
    if (last) {
        const parts = last.no_tagihan.split('/');
        nextNum = parseInt(parts[2], 10) + 1;
    }
    return `${prefix}${String(nextNum).padStart(4, '0')}`;
}

// List all tagihan
router.get('/', (req, res) => {
    const db = getDb();
    const { pelanggan_id, search } = req.query;
    let sql = `SELECT st.*, pel.nama as pelanggan_nama,
    (SELECT COUNT(*) FROM surat_jalan sj WHERE sj.surat_tagihan_id = st.id) as jumlah_sj,
    (SELECT COALESCE(SUM(sj.total_penjualan), 0) FROM surat_jalan sj WHERE sj.surat_tagihan_id = st.id) as total_tagihan
    FROM surat_tagihan st
    LEFT JOIN pelanggan pel ON st.pelanggan_id = pel.id
    WHERE 1=1`;
    const params: any[] = [];
    if (pelanggan_id) { sql += ' AND st.pelanggan_id = ?'; params.push(Number(pelanggan_id)); }
    if (search) { sql += ' AND (st.no_tagihan LIKE ? OR pel.nama LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    sql += ' ORDER BY st.tanggal DESC, st.id DESC';
    res.json(db.prepare(sql).all(...params));
});

// Get single tagihan with its surat jalan + items (for detail & print)
router.get('/:id', (req, res) => {
    const db = getDb();
    const st = db.prepare(
        `SELECT st.*, pel.nama as pelanggan_nama, pel.alamat as pelanggan_alamat, pel.kota as pelanggan_kota
     FROM surat_tagihan st
     LEFT JOIN pelanggan pel ON st.pelanggan_id = pel.id
     WHERE st.id = ?`
    ).get(req.params.id) as any;
    if (!st) return res.status(404).json({ error: 'Not found' });

    const suratJalanList = db.prepare(
        `SELECT sj.*, s.nama as sopir_nama, m.no_polisi, w.nama as wilayah_nama, p.nama as proyek_nama
     FROM surat_jalan sj
     LEFT JOIN sopir s ON sj.sopir_id = s.id
     LEFT JOIN mobil m ON sj.mobil_id = m.id
     LEFT JOIN wilayah w ON sj.wilayah_id = w.id
     LEFT JOIN proyek p ON sj.proyek_id = p.id
     WHERE sj.surat_tagihan_id = ?
     ORDER BY sj.wilayah_id ASC, sj.tanggal ASC`
    ).all(st.id) as any[];

    // Attach items to each SJ
    const getItems = db.prepare(
        `SELECT si.*, b.nama as barang_nama FROM surat_jalan_item si LEFT JOIN barang b ON si.barang_id = b.id WHERE si.surat_jalan_id = ?`
    );
    for (const sj of suratJalanList) {
        sj.items = getItems.all(sj.id);
    }

    res.json({ ...st, surat_jalan: suratJalanList });
});

// Create tagihan: assign selected surat_jalan to this tagihan
router.post('/', (req, res) => {
    const db = getDb();
    const { pelanggan_id, tanggal, keterangan, surat_jalan_ids } = req.body;

    if (!pelanggan_id || !tanggal || !surat_jalan_ids || surat_jalan_ids.length === 0) {
        return res.status(400).json({ error: 'Pelanggan, tanggal, dan minimal 1 surat jalan wajib diisi' });
    }

    const trx = db.transaction(() => {
        const no_tagihan = generateNoTagihan(db, tanggal);

        const result = db.prepare(
            'INSERT INTO surat_tagihan (no_tagihan, pelanggan_id, tanggal, keterangan) VALUES (?, ?, ?, ?)'
        ).run(no_tagihan, pelanggan_id, tanggal, keterangan || '');

        const stId = result.lastInsertRowid;

        // Link surat jalan to this tagihan
        const updateSj = db.prepare('UPDATE surat_jalan SET surat_tagihan_id = ? WHERE id = ? AND surat_tagihan_id IS NULL');
        for (const sjId of surat_jalan_ids) {
            updateSj.run(stId, sjId);
        }

        return { id: stId, no_tagihan };
    });

    try {
        const result = trx();
        res.status(201).json(result);
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

// Update tagihan: change which SJ are included
router.put('/:id', (req, res) => {
    const db = getDb();
    const { keterangan, surat_jalan_ids } = req.body;

    const trx = db.transaction(() => {
        // Update keterangan if provided
        if (keterangan !== undefined) {
            db.prepare(
                `UPDATE surat_tagihan SET keterangan=?, updated_at=datetime('now','localtime') WHERE id=?`
            ).run(keterangan, req.params.id);
        }

        if (surat_jalan_ids) {
            // Unlink all current SJ from this tagihan
            db.prepare('UPDATE surat_jalan SET surat_tagihan_id = NULL WHERE surat_tagihan_id = ?').run(req.params.id);

            // Re-link the provided SJ ids
            const updateSj = db.prepare('UPDATE surat_jalan SET surat_tagihan_id = ? WHERE id = ?');
            for (const sjId of surat_jalan_ids) {
                updateSj.run(req.params.id, sjId);
            }
        }
    });

    try {
        trx();
        res.json({ success: true });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

router.delete('/:id', (req, res) => {
    const db = getDb();
    const trx = db.transaction(() => {
        // Unlink all SJ first
        db.prepare('UPDATE surat_jalan SET surat_tagihan_id = NULL WHERE surat_tagihan_id = ?').run(req.params.id);
        // Delete tagihan
        db.prepare('DELETE FROM surat_tagihan WHERE id = ?').run(req.params.id);
    });

    try {
        trx();
        res.json({ success: true });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
});

export default router;
