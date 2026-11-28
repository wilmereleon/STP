const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stpDesktop', {
  onOpenDocument(callback) {
    const listener = (_event, document) => callback(document);
    ipcRenderer.on('open-document', listener);
    ipcRenderer.send('document-listener-ready');
    return () => ipcRenderer.removeListener('open-document', listener);
  },
});
