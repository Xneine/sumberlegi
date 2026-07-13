const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  printRaw: (rawText, printerTarget) => ipcRenderer.invoke('print-raw', rawText, printerTarget),
});
