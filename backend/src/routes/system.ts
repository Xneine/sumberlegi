import express, { Router } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { closeDb, getDb, getDbPath } from '../database.js';

const router = Router();

router.get('/backup', async (_req, res) => {
  try {
    const database = getDb();
    const backupPath = path.join(os.tmpdir(), `sumberlegi_backup_${Date.now()}.db`);

    await database.backup(backupPath);

    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
    const downloadName = `sumberlegi_${timestamp}.db`;

    res.download(backupPath, downloadName, (error) => {
      if (fs.existsSync(backupPath)) {
        fs.unlinkSync(backupPath);
      }

      if (error && !res.headersSent) {
        console.error('Backup download error:', error);
        res.status(500).json({ error: 'Failed to download backup' });
      }
    });
  } catch (error: any) {
    console.error('Backup error:', error);
    res.status(500).json({ error: error.message || 'Failed to create backup' });
  }
});

router.post(
  '/restore',
  express.raw({ type: ['application/octet-stream', 'application/x-sqlite3', 'application/vnd.sqlite3'], limit: '256mb' }),
  (req, res) => {
    const targetDbPath = getDbPath();
    const tempUploadPath = path.join(os.tmpdir(), `sumberlegi_restore_${Date.now()}.db`);
    const safetyBackupPath = `${targetDbPath}.restore-backup`;

    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ error: 'No database file provided' });
      }

      const sqliteHeader = req.body.subarray(0, 16).toString('utf8');
      if (sqliteHeader !== 'SQLite format 3\0') {
        return res.status(400).json({ error: 'Invalid SQLite database file' });
      }

      fs.writeFileSync(tempUploadPath, req.body);

      if (fs.existsSync(targetDbPath)) {
        fs.copyFileSync(targetDbPath, safetyBackupPath);
      }

      closeDb();
      fs.copyFileSync(tempUploadPath, targetDbPath);
      fs.unlinkSync(tempUploadPath);

      try {
        getDb();
      } catch (reopenError) {
        if (fs.existsSync(safetyBackupPath)) {
          fs.copyFileSync(safetyBackupPath, targetDbPath);
          fs.unlinkSync(safetyBackupPath);
          getDb();
        }
        throw reopenError;
      }

      if (fs.existsSync(safetyBackupPath)) {
        fs.unlinkSync(safetyBackupPath);
      }

      res.json({ success: true, message: 'Database successfully restored' });
    } catch (error: any) {
      console.error('Restore error:', error);

      try {
        if (fs.existsSync(safetyBackupPath)) {
          fs.copyFileSync(safetyBackupPath, targetDbPath);
          fs.unlinkSync(safetyBackupPath);
        }
        getDb();
      } catch {
        // Ignore secondary recovery errors here; the original error is returned below.
      }

      if (fs.existsSync(tempUploadPath)) {
        fs.unlinkSync(tempUploadPath);
      }

      res.status(500).json({ error: error.message || 'Failed to restore database' });
    }
  }
);

export default router;
