import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

function startMain(args: string[], files: Record<string, string>, platform = 'win32') {
  const app = Object.assign(new EventEmitter(), {
    isPackaged: true,
    commandLine: { appendSwitch: vi.fn() },
    requestSingleInstanceLock: () => true,
    whenReady: () => Promise.resolve(),
    isReady: () => true,
  });
  const ipcMain = new EventEmitter();
  const windows: FakeWindow[] = [];

  class FakeWindow extends EventEmitter {
    static getAllWindows() { return windows; }
    webContents = Object.assign(new EventEmitter(), {
      mainFrame: {},
      send: vi.fn(),
      setWindowOpenHandler: vi.fn(),
    });
    constructor() { super(); windows.push(this); }
    loadURL = vi.fn();
    isDestroyed = () => false;
    isMinimized = () => false;
    focus = vi.fn();
    close = vi.fn();
  }

  const electron = {
    app, BrowserWindow: FakeWindow, ipcMain,
    Menu: { setApplicationMenu: vi.fn() },
    protocol: { registerSchemesAsPrivileged: vi.fn(), handle: vi.fn() },
    net: {}, screen: {}, shell: {},
  };
  const fs = {
    stat: vi.fn(async (file: string) => {
      if (!(file in files)) throw new Error('Archivo inexistente');
      return { isFile: () => true, size: Buffer.byteLength(files[file]) };
    }),
    readFile: vi.fn(async (file: string) => Buffer.from(files[file])),
  };
  const mainPath = path.resolve(__dirname, '../../../electron/main.js');
  vm.runInNewContext(readFileSync(mainPath, 'utf8'), {
    require: (id: string) => id === 'electron' ? electron : id === 'fs/promises' ? fs : require(id),
    __dirname: path.dirname(mainPath),
    process: { argv: ['Teleprompter Pro.exe', ...args], cwd: () => path.resolve('.'), platform, env: {} },
    console, Buffer,
  });
  return { app, ipcMain, windows };
}

describe('apertura de documentos desde el sistema', () => {
  it('espera al operador y entrega el archivo al iniciar y al abrir otra instancia', async () => {
    const first = path.resolve('primero.stp');
    const second = path.resolve('segundo.stp');
    const { app, ipcMain, windows } = startMain([first], { [first]: '{"name":"primero"}', [second]: '{"name":"segundo"}' });
    await vi.waitFor(() => expect(windows).toHaveLength(1));
    const window = windows[0];
    expect(window.webContents.send).not.toHaveBeenCalled();
    ipcMain.emit('document-listener-ready', { sender: window.webContents, senderFrame: window.webContents.mainFrame });
    await vi.waitFor(() => expect(window.webContents.send).toHaveBeenCalledWith(
      'open-document', { name: 'primero.stp', content: '{"name":"primero"}' }
    ));
    app.emit('second-instance', {}, ['Teleprompter Pro.exe', second], path.dirname(second));
    await vi.waitFor(() => expect(window.webContents.send).toHaveBeenCalledWith(
      'open-document', { name: 'segundo.stp', content: '{"name":"segundo"}' }
    ));
  });

  it('informa errores de lectura sin abrir archivos de otras extensiones', async () => {
    const { ipcMain, windows } = startMain([path.resolve('inexistente.stp'), path.resolve('otro.json')], {});
    await vi.waitFor(() => expect(windows).toHaveLength(1));
    const window = windows[0];
    ipcMain.emit('document-listener-ready', { sender: window.webContents, senderFrame: window.webContents.mainFrame });
    await vi.waitFor(() => expect(window.webContents.send).toHaveBeenCalledWith(
      'open-document', { name: 'inexistente.stp', error: 'Archivo inexistente' }
    ));
    expect(window.webContents.send).toHaveBeenCalledTimes(1);
  });

  it('pone en cola el evento open-file de macOS hasta que el operador esté listo', async () => {
    const file = path.resolve('mac.stp');
    const { app, ipcMain, windows } = startMain([], { [file]: '{"name":"mac"}' }, 'darwin');
    const preventDefault = vi.fn();
    app.emit('open-file', { preventDefault }, file);
    await vi.waitFor(() => expect(windows).toHaveLength(1));
    const window = windows[0];
    ipcMain.emit('document-listener-ready', { sender: window.webContents, senderFrame: {} });
    expect(window.webContents.send).not.toHaveBeenCalled();
    ipcMain.emit('document-listener-ready', { sender: window.webContents, senderFrame: window.webContents.mainFrame });
    await vi.waitFor(() => expect(window.webContents.send).toHaveBeenCalledWith(
      'open-document', { name: 'mac.stp', content: '{"name":"mac"}' }
    ));
    expect(preventDefault).toHaveBeenCalledOnce();
  });
});
