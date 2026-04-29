import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DB_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, 'sumberlegi.db');

let db: Database.Database | undefined;

type Migration = {
  id: string;
  up: (database: Database.Database) => void;
};

const migrations: Migration[] = [
  {
    id: '001_initial_schema',
    up(database) {
      database.exec(`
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
    },
  },
  {
    id: '002_add_harga_transport_to_surat_jalan_item',
    up(database) {
      const columns = database.prepare('PRAGMA table_info(surat_jalan_item)').all() as { name: string }[];
      if (!columns.some((column) => column.name === 'harga_transport')) {
        database.exec('ALTER TABLE surat_jalan_item ADD COLUMN harga_transport REAL DEFAULT 0');
      }
    },
  },
  {
    id: '003_unique_no_surat_jalan',
    up(database) {
      const rows = database
        .prepare('SELECT id, no_surat_jalan FROM surat_jalan ORDER BY id ASC')
        .all() as { id: number; no_surat_jalan: string }[];
      const existingNumbers = new Set(rows.map((row) => row.no_surat_jalan));
      const usedNumbers = new Set<string>();
      const duplicateCounts = new Map<string, number>();
      const updateNumber = database.prepare('UPDATE surat_jalan SET no_surat_jalan = ? WHERE id = ?');

      for (const row of rows) {
        const originalNumber = row.no_surat_jalan;

        if (!usedNumbers.has(originalNumber)) {
          usedNumbers.add(originalNumber);
          duplicateCounts.set(originalNumber, Math.max(duplicateCounts.get(originalNumber) ?? 1, 1));
          continue;
        }

        let version = Math.max(duplicateCounts.get(originalNumber) ?? 1, 1) + 1;
        let nextNumber = `${originalNumber} - v${version}`;

        while (usedNumbers.has(nextNumber) || existingNumbers.has(nextNumber)) {
          version += 1;
          nextNumber = `${originalNumber} - v${version}`;
        }

        updateNumber.run(nextNumber, row.id);
        existingNumbers.add(nextNumber);
        usedNumbers.add(nextNumber);
        duplicateCounts.set(originalNumber, version);
      }

      database.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_surat_jalan_no_unique ON surat_jalan(no_surat_jalan)');
    },
  },
];

export function getDb(): Database.Database {
  if (!db) {
    const database = new Database(DB_PATH);
    database.pragma('journal_mode = WAL');
    database.pragma('foreign_keys = ON');

    try {
      runMigrations(database);
      db = database;
    } catch (error) {
      database.close();
      throw error;
    }
  }

  return db;
}

function runMigrations(database: Database.Database) {
  ensureMigrationTable(database);
  const appliedMigrations = new Set(
    database.prepare('SELECT id FROM schema_migrations').all().map((row: any) => row.id)
  );

  for (const migration of migrations) {
    if (appliedMigrations.has(migration.id)) {
      continue;
    }

    database.transaction(() => {
      migration.up(database);
      database.prepare('INSERT INTO schema_migrations (id) VALUES (?)').run(migration.id);
    })();
  }
}

function ensureMigrationTable(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);
}

export function getDbPath() {
  return DB_PATH;
}

export function closeDb() {
  if (db) {
    db.close();
    db = undefined;
  }
}
