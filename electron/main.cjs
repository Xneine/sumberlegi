const { app, BrowserWindow } = require('electron');
const { fork } = require('child_process');
const path = require('path');
const http = require('http');

// Linux sandbox fix
app.commandLine.appendSwitch('no-sandbox');

const PORT = 3001;
const isDev = !app.isPackaged;

let backendProcess = null;
let mainWindow = null;

function getBackendPath() {
  if (isDev) {
    return null; // In dev, backend runs separately
  }
  // In production, extraFiles places backend/ alongside the app executable
  const appDir = path.dirname(app.getPath('exe'));
  return path.join(appDir, 'backend', 'dist', 'index.js');
}

function getDbPath() {
  if (isDev) {
    return path.join(__dirname, '..', 'backend', 'data');
  }
  // In production, store DB in user data directory
  return path.join(app.getPath('userData'), 'data');
}

function startBackend() {
  return new Promise((resolve, reject) => {
    const dbPath = getDbPath();
    const env = {
      ...process.env,
      PORT: String(PORT),
      DB_DIR: dbPath,
      NODE_ENV: isDev ? 'development' : 'production',
    };

    if (isDev) {
      // In dev mode, backend is already running via concurrently
      // Just wait for it to be ready
      waitForServer(resolve, reject, 30);
      return;
    }

    // Production: fork the backend
    const backendPath = getBackendPath();
    backendProcess = fork(backendPath, [], { env, silent: false });

    backendProcess.on('error', (err) => {
      console.error('Backend failed to start:', err);
      reject(err);
    });

    // Wait for server to be ready
    waitForServer(resolve, reject, 30);
  });
}

function waitForServer(resolve, reject, retriesLeft) {
  if (retriesLeft <= 0) {
    reject(new Error('Backend server did not start in time'));
    return;
  }

  http.get(`http://localhost:${PORT}/api/health`, (res) => {
    if (res.statusCode === 200) {
      resolve();
    } else {
      setTimeout(() => waitForServer(resolve, reject, retriesLeft - 1), 500);
    }
  }).on('error', () => {
    setTimeout(() => waitForServer(resolve, reject, retriesLeft - 1), 500);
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
    },
  });

  mainWindow.loadURL(url);
  mainWindow.maximize();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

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
  if (backendProcess) {
    backendProcess.kill();
  }
  app.quit();
});

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});
