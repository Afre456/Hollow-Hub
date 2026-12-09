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
  list: () => ipcRenderer.invoke('saves:list'), read: slot => ipcRenderer.invoke('saves:read', slot), choose: () => ipcRenderer.invoke('saves:choose'), pick: () => ipcRenderer.invoke('saves:pick'),
  watch: cb => { void ipcRenderer.invoke('saves:watch'); ipcRenderer.on('saves:changed', () => cb()) } },
  game: { detect: () => ipcRenderer.invoke('game:detect'), choose: () => ipcRenderer.invoke('game:choose') } })
