/**
 * Proceso principal de Electron - Teleprompter
 *
 * - Sirve la app desde el protocolo propio app://stp/ (origen estable: rutas con
 *   hash, localStorage y BroadcastChannel funcionan igual que en el navegador).
 * - Las ventanas de salida (#/output) se abren a pantalla completa en el monitor
 *   secundario si existe; la de espejo usa un tercer monitor si lo hay.
 * - Sin limitación en segundo plano: el prompter no se frena si la ventana del
 *   operador queda tapada por la salida.
 */

const { app, BrowserWindow, ipcMain, Menu, net, protocol, screen, shell } = require('electron');
const fs = require('fs/promises');
const path = require('path');
const { pathToFileURL } = require('url');

const APP_ORIGIN = 'app://stp';
const DIST_DIR = path.join(__dirname, '..', 'dist');
const DEV_SERVER = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
// En desarrollo se usa el servidor de Vite; STP_USE_DIST=1 fuerza la build de dist/
const useDevServer = !app.isPackaged && process.env.STP_USE_DIST !== '1';
const START_URL = useDevServer ? `${DEV_SERVER}/#/operator` : `${APP_ORIGIN}/index.html#/operator`;
const ICON = path.join(__dirname, '..', 'img', 'icon.png');

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // API y WebSocket del backend opcional (vista de productor)
  "connect-src 'self' http://localhost:3000 ws://localhost:3000 https://api.teleprompter.com wss://api.teleprompter.com",
].join('; ');

// En Windows, Chromium marca como "ocultas" las ventanas que cree tapadas (p. ej. la
// salida en otro monitor) y detiene su animación. Para un prompter eso no es aceptable.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

let mainWindow = null;
let appInitialized = false;
let documentListenerReady = false;
let deliveringDocuments = false;
const pendingDocuments = [];
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

async function deliverDocuments() {
  if (deliveringDocuments || !documentListenerReady || !mainWindow) return;
  deliveringDocuments = true;
  try {
    while (pendingDocuments.length && documentListenerReady && mainWindow) {
      const filePath = pendingDocuments.shift();
      const target = mainWindow;
      let document;
      try {
        const info = await fs.stat(filePath);
        if (!info.isFile()) throw new Error('No es un archivo');
        if (info.size > MAX_DOCUMENT_BYTES) throw new Error('El archivo supera el límite de 20 MB');
        const content = await fs.readFile(filePath);
        if (content.length > MAX_DOCUMENT_BYTES) throw new Error('El archivo supera el límite de 20 MB');
        document = { name: path.basename(filePath), content: content.toString('utf8') };
      } catch (error) {
        document = { name: path.basename(filePath), error: error.message };
      }
      if (target !== mainWindow || target.isDestroyed() || !documentListenerReady) {
        pendingDocuments.unshift(filePath);
        break;
      }
      target.webContents.send('open-document', document);
    }
  } finally {
    deliveringDocuments = false;
    if (pendingDocuments.length && documentListenerReady && mainWindow) void deliverDocuments();
  }
}

function queueDocument(filePath, workingDirectory = process.cwd()) {
  if (typeof filePath !== 'string' || path.extname(filePath).toLowerCase() !== '.stp') return;
  pendingDocuments.push(path.resolve(workingDirectory, filePath));
  void deliverDocuments();
}

app.on('open-file', (event, filePath) => {
  event.preventDefault();
  queueDocument(filePath);
  if (!mainWindow && appInitialized) createMainWindow();
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

ipcMain.on('document-listener-ready', (event) => {
  if (!mainWindow || event.sender !== mainWindow.webContents || event.senderFrame !== mainWindow.webContents.mainFrame) return;
  documentListenerReady = true;
  void deliverDocuments();
});

const webPreferences = {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  backgroundThrottling: false,
};

function isAppUrl(url) {
  return url.startsWith(`${APP_ORIGIN}/`) || (useDevServer && url.startsWith(DEV_SERVER));
}

function registerAppProtocol() {
  protocol.handle('app', async (request) => {
    const { pathname } = new URL(request.url);
    const relative = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html';
    const filePath = path.normalize(path.join(DIST_DIR, relative));
    // Impide salir de dist/ con rutas tipo ../../
    if (!filePath.startsWith(DIST_DIR + path.sep)) {
      return new Response('Forbidden', { status: 403 });
    }
    const response = await net.fetch(pathToFileURL(filePath).toString());
    if (!filePath.endsWith('.html')) return response;
    const headers = new Headers(response.headers);
    headers.set('Content-Security-Policy', CSP);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    return new Response(response.body, { status: response.status, headers });
  });
}

/** Elige el monitor para una salida: secundario para la normal, otro para el espejo */
function outputBounds(isMirror) {
  const primary = screen.getPrimaryDisplay();
  const externals = screen.getAllDisplays().filter((d) => d.id !== primary.id);
  const target = isMirror ? externals[1] || externals[0] : externals[0];
  if (!target) return { width: 1280, height: 720, center: true };
  const { x, y, width, height } = target.bounds;
  return { x, y, width, height, fullscreen: true };
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 920,
    minWidth: 1024,
    minHeight: 640,
    icon: ICON,
    title: 'Teleprompter',
    backgroundColor: '#1b1c1f',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { ...webPreferences, preload: path.join(__dirname, 'preload.js') },
  });

  mainWindow.webContents.on('did-start-loading', () => { documentListenerReady = false; });
  mainWindow.once('ready-to-show', () => mainWindow.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppUrl(url) && url.includes('#/output')) {
      const isMirror = url.includes('mirror=');
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          ...outputBounds(isMirror),
          title: isMirror ? 'Salida presentador (espejo)' : 'Salida del prompter',
          show: true,
          icon: ICON,
          backgroundColor: '#000000',
          autoHideMenuBar: true,
          webPreferences,
        },
      };
    }
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Las ventanas de salida tampoco pueden abrir otras ni navegar fuera de la app
  mainWindow.webContents.on('did-create-window', (child) => {
    child.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    child.webContents.on('will-navigate', (event, url) => {
      if (!isAppUrl(url)) event.preventDefault();
    });
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault();
  });

  mainWindow.webContents.on('did-fail-load', (_event, code, description, url) => {
    console.error(`No se pudo cargar ${url}: ${code} ${description}`);
  });

  mainWindow.loadURL(START_URL);
  if (useDevServer) mainWindow.webContents.openDevTools({ mode: 'detach' });

  // Al cerrar el operador se cierran también las salidas
  mainWindow.on('closed', () => {
    documentListenerReady = false;
    mainWindow = null;
    BrowserWindow.getAllWindows().forEach((w) => w.close());
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  for (const arg of process.argv.slice(app.isPackaged ? 1 : 2)) queueDocument(arg);

  app.on('second-instance', (_event, argv, workingDirectory) => {
    for (const arg of argv.slice(1)) queueDocument(arg, workingDirectory);
    if (!mainWindow && app.isReady()) createMainWindow();
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    // Sin menú en Windows/Linux: evita que F11 (pantalla completa) o Ctrl+R choquen con los atajos
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    registerAppProtocol();
    appInitialized = true;
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
