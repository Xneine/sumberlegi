import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DB_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, 'sumberlegi.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    migrate(db);
  }
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS wilayah (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS barang (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      jenis TEXT NOT NULL DEFAULT 'Batu',
      satuan TEXT NOT NULL DEFAULT '["Ritase"]',
      harga_harian REAL DEFAULT 0,
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS mobil (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      no_polisi TEXT NOT NULL UNIQUE,
      merk TEXT DEFAULT '',
      jenis TEXT DEFAULT 'Colt Diesel',
      isi_silinder INTEGER DEFAULT 0,
      tahun_produksi INTEGER DEFAULT 2000,
      tahun_rakit INTEGER DEFAULT 2000,
      warna TEXT DEFAULT '',
      no_rangka TEXT DEFAULT '',
      no_mesin TEXT DEFAULT '',
      nama_bpkb TEXT DEFAULT '',
      perpanjangan_stnk TEXT DEFAULT '',
      perpanjangan_kir TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS sopir (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      alamat TEXT DEFAULT '',
      kota TEXT DEFAULT '',
      no_hp TEXT DEFAULT '',
      no_telepon TEXT DEFAULT '',
      no_rekening_bank TEXT DEFAULT '',
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS pelanggan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      alamat TEXT DEFAULT '',
      kota TEXT DEFAULT '',
      no_hp TEXT DEFAULT '',
      no_telepon TEXT DEFAULT '',
      no_rekening_bank TEXT DEFAULT '',
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS proyek (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      pelanggan_id INTEGER NOT NULL,
      wilayah_id INTEGER NOT NULL,
      pengawas TEXT DEFAULT '',
      telepon_pengawas TEXT DEFAULT '',
      alamat_proyek TEXT DEFAULT '',
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id),
      FOREIGN KEY (wilayah_id) REFERENCES wilayah(id)
    );

    CREATE TABLE IF NOT EXISTS sparepart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      jenis TEXT DEFAULT '',
      satuan TEXT DEFAULT '',
      minimum_stok INTEGER DEFAULT 0,
      harga_beli REAL DEFAULT 0,
      stok_saat_ini INTEGER DEFAULT 0,
      keterangan TEXT DEFAULT '',
      status INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS harga_jual (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pelanggan_id INTEGER NOT NULL,
      wilayah_id INTEGER NOT NULL,
      proyek_id INTEGER,
      barang_id INTEGER NOT NULL,
      harga_biji REAL DEFAULT 0,
      harga_ritase REAL DEFAULT 0,
      harga_volume REAL DEFAULT 0,
      harga_transport REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id),
      FOREIGN KEY (wilayah_id) REFERENCES wilayah(id),
      FOREIGN KEY (proyek_id) REFERENCES proyek(id),
      FOREIGN KEY (barang_id) REFERENCES barang(id)
    );

    CREATE TABLE IF NOT EXISTS surat_jalan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      no_surat_jalan TEXT NOT NULL,
      sopir_id INTEGER NOT NULL,
      mobil_id INTEGER NOT NULL,
      pelanggan_id INTEGER NOT NULL,
      wilayah_id INTEGER NOT NULL,
      proyek_id INTEGER,
      tanggal TEXT NOT NULL,
      harga_transport REAL DEFAULT 0,
      total_penjualan REAL DEFAULT 0,
      surat_tagihan_id INTEGER,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (sopir_id) REFERENCES sopir(id),
      FOREIGN KEY (mobil_id) REFERENCES mobil(id),
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id),
      FOREIGN KEY (wilayah_id) REFERENCES wilayah(id),
      FOREIGN KEY (proyek_id) REFERENCES proyek(id),
      FOREIGN KEY (surat_tagihan_id) REFERENCES surat_tagihan(id)
    );

    CREATE TABLE IF NOT EXISTS surat_jalan_item (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surat_jalan_id INTEGER NOT NULL,
      barang_id INTEGER NOT NULL,
      satuan TEXT NOT NULL,
      qty REAL DEFAULT 0,
      harga REAL DEFAULT 0,
      harga_transport REAL DEFAULT 0,
      subtotal REAL DEFAULT 0,
      FOREIGN KEY (surat_jalan_id) REFERENCES surat_jalan(id) ON DELETE CASCADE,
      FOREIGN KEY (barang_id) REFERENCES barang(id)
    );

    CREATE TABLE IF NOT EXISTS surat_tagihan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      no_tagihan TEXT NOT NULL UNIQUE,
      pelanggan_id INTEGER NOT NULL,
      tanggal TEXT NOT NULL,
      keterangan TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id)
    );
  `);

  // Migration: add harga_transport to surat_jalan_item if not exists
  const cols = db.prepare("PRAGMA table_info(surat_jalan_item)").all() as any[];
  if (!cols.find((c: any) => c.name === 'harga_transport')) {
    db.exec("ALTER TABLE surat_jalan_item ADD COLUMN harga_transport REAL DEFAULT 0");
  }
}
