const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hxDesktop', {
  signIn: base => ipcRenderer.send('signin', String(base)),
  retry: () => ipcRenderer.send('retry'),
  fullscreen: () => ipcRenderer.send('fullscreen')
});
