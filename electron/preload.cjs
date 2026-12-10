'use strict'
// Ponte "HollowNative": mesma API que o app Android expõe via @JavascriptInterface.
// O app web só chama window.HollowNative.saveFile(nome, texto) quando ela existe.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('HollowNative', {
  platform: process.platform,
  saveFile: (name, text) => ipcRenderer.invoke('hh:saveFile', String(name || 'arquivo.json'), String(text || '')),
})

// Leitura dos saves do jogo (aba "Jogo (PC)").
contextBridge.exposeInMainWorld('electronAPI', { saves: {
  list: () => ipcRenderer.invoke('saves:list'), read: slot => ipcRenderer.invoke('saves:read', slot), raw: slot => ipcRenderer.invoke('saves:raw', slot), choose: () => ipcRenderer.invoke('saves:choose'), pick: () => ipcRenderer.invoke('saves:pick'),
  watch: cb => { void ipcRenderer.invoke('saves:watch'); ipcRenderer.on('saves:changed', () => cb()) } },
  map: { status: () => ipcRenderer.invoke('map:status'), download: lv => ipcRenderer.invoke('map:download', lv), cancel: () => ipcRenderer.invoke('map:cancel'), onProgress: cb => { const h = (_e, p) => cb(p); ipcRenderer.on('map:progress', h); return () => ipcRenderer.removeListener('map:progress', h) } },
  game: { detect: () => ipcRenderer.invoke('game:detect'), choose: () => ipcRenderer.invoke('game:choose') } })

// Vinculação com o celular (aba Jogo (PC) → "Vincular celular").
contextBridge.exposeInMainWorld('hhLink', { status: () => ipcRenderer.invoke('link:status'), enable: on => ipcRenderer.invoke('link:enable', !!on), newPin: () => ipcRenderer.invoke('link:newpin'), revoke: id => ipcRenderer.invoke('link:revoke', id) })
