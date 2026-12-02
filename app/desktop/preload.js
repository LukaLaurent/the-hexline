const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hxDesktop', {
  signIn: base => ipcRenderer.send('signin', String(base)),
  retry: () => ipcRenderer.send('retry'),
  fullscreen: on => ipcRenderer.send('fullscreen', typeof on === 'boolean' ? on : undefined),
  quit: () => ipcRenderer.send('quit'),
  prefs: () => ipcRenderer.invoke('prefs'),
  set: (k, v) => ipcRenderer.send('pref', String(k), v)
});
