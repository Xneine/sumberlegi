const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const { pathToFileURL } = require('url');

// Linux sandbox fix
app.commandLine.appendSwitch('no-sandbox');
// Force Indonesian locale for date inputs (DD/MM/YYYY)
app.commandLine.appendSwitch('lang', 'id-ID');

const PORT = 3001;
const isDev = !app.isPackaged;

let mainWindow = null;

function getDbPath() {
  if (isDev) {
    return path.join(__dirname, '..', 'backend', 'data');
  }
  return path.join(app.getPath('userData'), 'data');
}

function getPublicDir() {
  if (isDev) {
    return path.join(__dirname, '..', 'backend', 'public');
  }
  // In production, backend/public is inside the asar
  return path.join(app.getAppPath(), 'backend', 'public');
}

function getBackendEntry() {
  if (isDev) {
    return null;
  }
  return path.join(app.getAppPath(), 'backend', 'dist', 'index.js');
}

async function startBackend() {
  if (isDev) {
    // In dev mode, backend is already running via `npm run dev:backend`
    return waitForServer(30);
  }

  // Set env vars before importing backend
  process.env.PORT = String(PORT);
  process.env.DB_DIR = getDbPath();
  process.env.PUBLIC_DIR = getPublicDir();
  process.env.NODE_ENV = 'production';

  // Dynamic import of the backend ESM module — runs Express in same process
  const backendPath = getBackendEntry();
  const backendURL = pathToFileURL(backendPath).href;
  await import(backendURL);

  // Wait for server to be ready
  return waitForServer(30);
}

function waitForServer(retriesLeft) {
  return new Promise((resolve, reject) => {
    function check() {
      if (retriesLeft <= 0) {
        reject(new Error('Backend server did not start in time'));
        return;
      }
      http.get(`http://localhost:${PORT}/api/health`, (res) => {
        if (res.statusCode === 200) {
          resolve();
        } else {
          retriesLeft--;
          setTimeout(check, 500);
        }
      }).on('error', () => {
        retriesLeft--;
        setTimeout(check, 500);
      });
    }
    check();
  });
}

function createWindow() {
  const url = isDev ? 'http://localhost:5173' : `http://localhost:${PORT}`;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Sumber Legi ERP',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  mainWindow.loadURL(url);
  mainWindow.maximize();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function printRaw(rawText, printerTarget) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') {
      resolve({ success: false, error: 'Cetak RAW hanya didukung di Windows.' });
      return;
    }
    const tempFile = path.join(os.tmpdir(), `tagihan-${Date.now()}.prn`);
    // powershell.exe is an external process — it can't read files packed inside app.asar,
    // so the packaged build must reach the asarUnpack'd copy on real disk instead.
    const scriptPath = app.isPackaged
      ? path.join(process.resourcesPath, 'app.asar.unpacked', 'electron', 'print-raw.ps1')
      : path.join(__dirname, 'print-raw.ps1');
    // latin1: setiap byte (termasuk kode kontrol ESC/P) ditulis apa adanya, tanpa transkode UTF-8.
    fs.writeFile(tempFile, rawText, 'latin1', (writeErr) => {
      if (writeErr) {
        resolve({ success: false, error: writeErr.message });
        return;
      }
      const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-FilePath', tempFile];
      if (printerTarget) args.push('-PrinterName', printerTarget);
      execFile('powershell.exe', args, (execErr, _stdout, stderr) => {
        fs.unlink(tempFile, () => {});
        resolve(execErr ? { success: false, error: (stderr || execErr.message).trim() } : { success: true });
      });
    });
  });
}

ipcMain.handle('print-raw', (_event, rawText, printerTarget) => printRaw(rawText, printerTarget));

app.whenReady().then(async () => {
  try {
    await startBackend();
    createWindow();
  } catch (err) {
    console.error('Failed to start application:', err);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  app.quit();
});
