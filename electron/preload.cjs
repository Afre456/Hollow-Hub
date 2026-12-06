'use strict'
// Ponte "HollowNative": mesma API que o app Android expõe via @JavascriptInterface.
// O app web só chama window.HollowNative.saveFile(nome, texto) quando ela existe.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('HollowNative', {
  platform: process.platform,
  saveFile: (name, text) => ipcRenderer.invoke('hh:saveFile', String(name || 'arquivo.json'), String(text || '')),
})
