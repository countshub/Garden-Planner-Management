const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');
const { fork } = require('child_process');

let mainWindow;
let backendProcess;
let backendExitedUnexpectedly = false;

const isDev = !app.isPackaged;
const port = process.env.PORT || '5000';
const devUrl = process.env.ELECTRON_START_URL;
const shouldOpenDevTools = process.env.ELECTRON_OPEN_DEVTOOLS === 'true';

function getBackendEntry() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'backend', 'server.js');
  }

  return path.join(app.getAppPath(), 'backend', 'server.js');
}

function getPreloadPath() {
  return path.join(__dirname, 'preload.js');
}

function getWindowIconPath() {
  return path.join(__dirname, 'assets', 'app.ico');
}

function getWritableDataPath() {
  if (isDev) {
    return path.join(app.getAppPath(), 'data');
  }

  return path.join(app.getPath('userData'), 'data');
}

function ensureWritableDataPath() {
  const dataPath = getWritableDataPath();
  fs.mkdirSync(dataPath, { recursive: true });
  return dataPath;
}

function getAppUrl() {
  return devUrl || `http://127.0.0.1:${port}`;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const isReady = await new Promise((resolve) => {
      const request = http.get(url, (response) => {
        response.resume();
        resolve(response.statusCode >= 200 && response.statusCode < 500);
      });

      request.on('error', () => resolve(false));
      request.setTimeout(2000, () => {
        request.destroy();
        resolve(false);
      });
    });

    if (isReady) {
      return true;
    }

    await wait(500);
  }

  throw new Error(`Timed out waiting for ${url}`);
}

function startBackend() {
  if (devUrl || backendProcess) {
    return;
  }

  const backendEntry = getBackendEntry();
  const backendCwd = path.dirname(backendEntry);

  backendProcess = fork(backendEntry, [], {
    cwd: backendCwd,
    env: {
      ...process.env,
      PORT: port,
      NODE_ENV: isDev ? 'development' : 'production',
      APP_DATA_DIR: ensureWritableDataPath()
    },
    stdio: 'inherit'
  });

  backendProcess.on('exit', (code) => {
    if (!app.isQuitting) {
      backendExitedUnexpectedly = true;
      dialog.showErrorBox(
        'Garden Planner Management',
        `The local API stopped unexpectedly with exit code ${code ?? 'unknown'}.`
      );
    }

    backendProcess = null;
  });
}

function stopBackend() {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
}

async function createMainWindow() {
  startBackend();
  await waitForServer(getAppUrl());

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1100,
    minHeight: 760,
    title: 'Garden Planner Management',
    backgroundColor: '#f5f5f5',
    icon: getWindowIconPath(),
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  await mainWindow.loadURL(getAppUrl());

  if (isDev && shouldOpenDevTools) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('before-quit', () => {
  app.isQuitting = true;
  stopBackend();
});

app.whenReady().then(async () => {
  try {
    app.setName('Garden Planner Management');
    await createMainWindow();
  } catch (error) {
    dialog.showErrorBox(
      'Garden Planner Management',
      `The desktop app could not start.

${error.message}`
    );
    app.quit();
  }

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0 && !backendExitedUnexpectedly) {
      await createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
