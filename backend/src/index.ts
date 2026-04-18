import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './database.js';
import wilayahRouter from './routes/wilayah.js';
import barangRouter from './routes/barang.js';
import mobilRouter from './routes/mobil.js';
import sopirRouter from './routes/sopir.js';
import pelangganRouter from './routes/pelanggan.js';
import proyekRouter from './routes/proyek.js';
import sparepartRouter from './routes/sparepart.js';
import hargaJualRouter from './routes/hargaJual.js';
import suratJalanRouter from './routes/suratJalan.js';
import suratTagihanRouter from './routes/suratTagihan.js';
import systemRouter from './routes/system.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Init DB on startup
getDb();

// API Routes
app.use('/api/wilayah', wilayahRouter);
app.use('/api/barang', barangRouter);
app.use('/api/mobil', mobilRouter);
app.use('/api/sopir', sopirRouter);
app.use('/api/pelanggan', pelangganRouter);
app.use('/api/proyek', proyekRouter);
app.use('/api/sparepart', sparepartRouter);
app.use('/api/harga-jual', hargaJualRouter);
app.use('/api/surat-jalan', suratJalanRouter);
app.use('/api/surat-tagihan', suratTagihanRouter);
app.use('/api/system', systemRouter);

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static frontend build (for Electron production mode)
const publicDir = process.env.PUBLIC_DIR || path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// SPA fallback: serve index.html for non-API routes
app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});

// Global Error Handler untuk menangani error sinkron (seperti constraint db) secara rapi
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Server Error:', err);
    
    // SQLite Foreign Key Constraint Error
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
        return res.status(400).json({ error: 'Data ini tidak bisa dihapus karena masih digunakan sebagai referensi di data lain (contoh: di data proyek, transaksi, dll).' });
    }
    
    // SQLite constraint lain (Unique, dll)
    if (err.code && typeof err.code === 'string' && err.code.startsWith('SQLITE_CONSTRAINT')) {
        return res.status(400).json({ error: 'Data tidak valid atau konflik dengan data yang sudah ada.' });
    }

    res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
