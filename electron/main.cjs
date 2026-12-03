const { app, BrowserWindow, shell, ipcMain } = require('electron');
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Ensure smooth GPU-composited rendering & smooth scrolling across Linux (Wayland/X11) & Windows
app.commandLine.appendSwitch('enable-smooth-scrolling');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');

if (process.platform === 'linux') {
  app.commandLine.appendSwitch(
    'enable-features',
    'UseOzonePlatform,SmoothScrolling,CanvasOopRasterization'
  );
  if (!app.commandLine.hasSwitch('ozone-platform')) {
    app.commandLine.appendSwitch('ozone-platform-hint', 'auto');
  }
  app.commandLine.appendSwitch('no-sandbox');
} else {
  app.commandLine.appendSwitch(
    'enable-features',
    'SmoothScrolling,CanvasOopRasterization'
  );
}

const BACKEND_PORT = Number(process.env.BACKEND_PORT || 4000);
const BACKEND_HEALTH_URL = `http://127.0.0.1:${BACKEND_PORT}/api/health`;
const DEV_FRONTEND_URL =
  process.env.ELECTRON_START_URL || 'http://localhost:5173';
const DIST_INDEX_PATH = path.join(__dirname, '../dist/index.html');

let mainWindow = null;
let backendChild = null;
let ownsBackendProcess = false;
let backendManagedState = 'initializing';
let isQuitting = false;
let backendRecentLogs = [];

function pushBackendLog(line) {
  const clean = String(line || '').trim();
  if (!clean) return;
  backendRecentLogs.push(clean);
  if (backendRecentLogs.length > 40) {
    backendRecentLogs = backendRecentLogs.slice(-40);
  }
}

function httpGetStatus(url, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve({ ok: res.statusCode === 200, status: res.statusCode, body });
      });
    });
    req.on('error', () => resolve({ ok: false, status: 0, body: '' }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, status: 0, body: '' });
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildStatusPageDataUrl({ title, subtitle, details, isError = false }) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Centralized Health Platform</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8faf8;
      color: #101613;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      padding: 24px;
    }
    .card {
      width: min(520px, 100%);
      background: #ffffff;
      border: 1px solid ${isError ? '#faddde' : '#e3eae5'};
      border-radius: 10px;
      padding: 28px;
      box-shadow: 0 8px 24px rgba(16, 22, 19, 0.06);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
    }
    .badge {
      width: 36px;
      height: 36px;
      border-radius: 6px;
      background: ${isError ? '#a3151c' : '#005830'};
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 18px;
    }
    h1 { margin: 0; font-size: 18px; font-weight: 600; }
    p { margin: 8px 0 0; font-size: 14px; color: #5c6b62; line-height: 1.5; }
    .bar {
      margin-top: 18px;
      height: 6px;
      border-radius: 999px;
      background: #eef6f1;
      overflow: hidden;
    }
    .bar > div {
      width: 45%;
      height: 100%;
      background: #005830;
      border-radius: 999px;
      animation: slide 1.3s ease-in-out infinite;
    }
    @keyframes slide {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(260%); }
    }
    pre {
      margin-top: 16px;
      padding: 12px;
      background: #fdf1f1;
      border: 1px solid #faddde;
      border-radius: 6px;
      color: #5e0c10;
      font-size: 12px;
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 220px;
      overflow: auto;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <div class="badge">C</div>
      <div>
        <h1>${escapeHtml(title)}</h1>
      </div>
    </div>
    <p>${escapeHtml(subtitle)}</p>
    ${isError ? '' : '<div class="bar"><div></div></div>'}
    ${details ? `<pre>${escapeHtml(details)}</pre>` : ''}
  </div>
</body>
</html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

function resolveBackendDir() {
  const candidates = app.isPackaged
    ? [
        path.join(process.resourcesPath, 'backend'),
        path.resolve(__dirname, '../../backend'),
      ]
    : [
        path.resolve(__dirname, '../../backend'),
        path.join(process.resourcesPath, 'backend'),
      ];

  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, 'src', 'server.ts')) &&
      fs.existsSync(path.join(dir, 'node_modules', 'tsx', 'dist', 'cli.mjs'))
    ) {
      return dir;
    }
  }
  return null;
}

async function waitForBackendHealth(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (ownsBackendProcess && backendChild && backendChild.exitCode !== null) {
      throw new Error(
        `Backend process exited early with code ${backendChild.exitCode}.\n${backendRecentLogs.slice(-12).join('\n')}`
      );
    }
    const probe = await httpGetStatus(BACKEND_HEALTH_URL, 1500);
    if (probe.ok) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(
    `Timed out waiting for local backend API at ${BACKEND_HEALTH_URL}.\n${backendRecentLogs.slice(-12).join('\n')}`
  );
}

async function ensureBackendRunning() {
  const existing = await httpGetStatus(BACKEND_HEALTH_URL, 1200);
  if (existing.ok) {
    ownsBackendProcess = false;
    backendManagedState = 'external';
    console.log(
      `[Desktop] Reusing already-running backend API on port ${BACKEND_PORT}.`
    );
    return;
  }

  const backendDir = resolveBackendDir();
  if (!backendDir) {
    throw new Error(
      'Could not locate the backend directory with installed dependencies (backend/src/server.ts and tsx). Run "npm install" inside backend/.'
    );
  }

  const tsxCli = path.join(
    backendDir,
    'node_modules',
    'tsx',
    'dist',
    'cli.mjs'
  );
  const serverEntry = path.join(backendDir, 'src', 'server.ts');

  const childEnv = {
    ...process.env,
    ELECTRON_RUN_AS_NODE: '1',
    PORT: String(BACKEND_PORT),
  };

  // In a packaged read-only bundle (AppImage / installed binary), store PostgreSQL data
  // and optional user .env inside the writable OS userData directory.
  if (app.isPackaged) {
    const userDataDir = app.getPath('userData');
    childEnv.PG_DATA_DIR = path.join(userDataDir, 'pgdata');
    childEnv.UMP_ENV_FILE = path.join(userDataDir, '.env');
  }

  console.log(`[Desktop] Starting embedded backend from ${backendDir}...`);
  backendRecentLogs = [];
  backendManagedState = 'starting';
  ownsBackendProcess = true;

  backendChild = spawn(process.execPath, [tsxCli, serverEntry], {
    cwd: backendDir,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  backendChild.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    process.stdout.write(`[Backend] ${text}`);
    text.split(/\r?\n/).forEach(pushBackendLog);
  });

  backendChild.stderr.on('data', (chunk) => {
    const text = chunk.toString();
    process.stderr.write(`[Backend] ${text}`);
    text.split(/\r?\n/).forEach(pushBackendLog);
  });

  backendChild.on('exit', (code, signal) => {
    console.log(
      `[Desktop] Managed backend exited (code=${code}, signal=${signal}).`
    );
    backendManagedState = 'stopped';
  });

  await waitForBackendHealth(60000);
  backendManagedState = 'managed';
  console.log(`[Desktop] Embedded backend ready on port ${BACKEND_PORT}.`);
}

async function stopManagedBackend() {
  if (!ownsBackendProcess || !backendChild || backendChild.exitCode !== null) {
    return;
  }
  const child = backendChild;
  ownsBackendProcess = false;
  console.log('[Desktop] Stopping managed backend & local PostgreSQL...');

  await new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(killTimer);
      resolve();
    };
    child.once('exit', finish);
    try {
      child.kill('SIGTERM');
    } catch {
      finish();
      return;
    }
    const killTimer = setTimeout(() => {
      try {
        if (child.exitCode === null) {
          child.kill('SIGKILL');
        }
      } catch {
        // ignore
      }
      finish();
    }, 5000);
  });
}

async function loadFrontendIntoWindow(win) {
  const preferDevServer =
    !app.isPackaged && process.env.ELECTRON_USE_DIST !== 'true';

  if (preferDevServer) {
    const devProbe = await httpGetStatus(DEV_FRONTEND_URL, 1000);
    if (devProbe.ok) {
      await win.loadURL(DEV_FRONTEND_URL);
      return;
    }
  }

  if (fs.existsSync(DIST_INDEX_PATH)) {
    await win.loadFile(DIST_INDEX_PATH);
    return;
  }

  await win.loadURL(DEV_FRONTEND_URL);
}

async function createWindow() {
  const isHeadlessTest = process.env.ELECTRON_HEADLESS === '1';

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1080,
    minHeight: 700,
    show: !isHeadlessTest,
    title: 'Centralized Health Platform — National Integrated Healthcare System',
    backgroundColor: '#f8faf8',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      ...(isHeadlessTest ? { offscreen: true } : {}),
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Quick check first: if backend is already healthy, skip splash screen completely
  const existing = await httpGetStatus(BACKEND_HEALTH_URL, 900);
  if (existing.ok) {
    ownsBackendProcess = false;
    backendManagedState = 'external';
    console.log(
      `[Desktop] Reusing already-running backend API on port ${BACKEND_PORT}.`
    );
    if (mainWindow && !mainWindow.isDestroyed()) {
      await loadFrontendIntoWindow(mainWindow);
    }
    return;
  }

  // Backend needs to be spawned: start backend immediately alongside the splash screen
  const backendPromise = ensureBackendRunning();

  if (!isHeadlessTest) {
    try {
      await mainWindow.loadURL(
        buildStatusPageDataUrl({
          title: 'Centralized Health Platform',
          subtitle:
            'Starting local PostgreSQL database and backend API server. This takes a few seconds...',
        })
      );
    } catch {
      // Ignore splash navigation interruption
    }
  }

  try {
    await backendPromise;
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.webContents.isLoading()) {
        mainWindow.webContents.stop();
      }
      await loadFrontendIntoWindow(mainWindow);
    }
  } catch (err) {
    console.error('[Desktop] Startup error:', err);
    if (mainWindow && !mainWindow.isDestroyed()) {
      await mainWindow
        .loadURL(
          buildStatusPageDataUrl({
            title: 'Unable to Start Backend Server',
            subtitle:
              'The Centralized Health Platform desktop app could not initialize the local backend service.',
            details: err && err.message ? err.message : String(err),
            isError: true,
          })
        )
        .catch(() => {});
    }
  }
}

ipcMain.handle('platform:info', () => ({
  platform: process.platform,
  arch: process.arch,
  electronVersion: process.versions.electron,
  isDesktop: true,
  backendPort: BACKEND_PORT,
  backendState: backendManagedState,
}));

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    void createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow();
      }
    });
  });

  app.on('before-quit', (event) => {
    if (isQuitting) return;
    if (ownsBackendProcess && backendChild && backendChild.exitCode === null) {
      event.preventDefault();
      isQuitting = true;
      void stopManagedBackend().finally(() => {
        app.quit();
      });
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  process.on('SIGINT', () => {
    app.quit();
  });

  process.on('SIGTERM', () => {
    app.quit();
  });
}
