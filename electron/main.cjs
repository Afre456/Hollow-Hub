'use strict'
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

// Só uma janela do app por vez.
if (!app.requestSingleInstanceLock()) app.quit()

const INDEX = path.join(__dirname, '..', 'dist', 'index.html')
const INDEX_URL = pathToFileURL(INDEX).href
const stateFile = path.join(app.getPath('userData'), 'window.json')

let win = null

// ---------- tamanho/posição da janela (lembra entre execuções) ----------
function loadState() { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')) } catch (e) { return {} } }
function saveState() {
  if (!win || win.isDestroyed()) return
  const b = win.isMaximized() || win.isFullScreen() ? (win._lastBounds || win.getNormalBounds()) : win.getBounds()
  try { fs.writeFileSync(stateFile, JSON.stringify({ bounds: b, max: win.isMaximized(), full: win.isFullScreen() })) } catch (e) { /* ignora */ }
}

// Botão "voltar": o app web registra window.onBack (ex.: fecha a imagem ampliada).
const goBack = () => { if (win && !win.isDestroyed()) win.webContents.executeJavaScript('(window.onBack?window.onBack():false)', true).catch(() => {}) }

function createWindow() {
  const st = loadState()
  win = new BrowserWindow({
    width: (st.bounds && st.bounds.width) || 1100,
    height: (st.bounds && st.bounds.height) || 800,
    x: st.bounds && st.bounds.x,
    y: st.bounds && st.bounds.y,
    minWidth: 480,
    minHeight: 480,
    backgroundColor: '#07090f',
    title: 'Hollow Hub',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    fullscreen: !!st.full,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  })
  win.setMenuBarVisibility(false)
  if (st.max) win.maximize()
  win.once('ready-to-show', () => win.show())
  win.on('resize', () => { if (!win.isMaximized() && !win.isFullScreen()) win._lastBounds = win.getBounds() })
  win.on('move', () => { if (!win.isMaximized() && !win.isFullScreen()) win._lastBounds = win.getBounds() })
  win.on('close', saveState)
  win.on('closed', () => { win = null })

  win.loadFile(INDEX)

  // Sem navegação para fora do app; links https abrem no navegador do sistema.
  win.webContents.on('will-navigate', (e, url) => {
    if (url !== INDEX_URL && !url.startsWith(INDEX_URL + '#')) {
      e.preventDefault()
      if (/^https:\/\//i.test(url)) shell.openExternal(url)
    }
  })
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })

  // Atalhos: F11 tela cheia, F12 ferramentas (só com HOLLOW_DEV=1), Alt+Esquerda = voltar.
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault() }
    else if (input.key === 'F12' && process.env.HOLLOW_DEV === '1') win.webContents.toggleDevTools()
    else if (input.alt && input.key === 'ArrowLeft') { goBack(); e.preventDefault() }
  })
  win.on('app-command', (e, cmd) => { if (cmd === 'browser-backward') goBack() })
}

// ---------- salvar arquivo (Exportar progresso) com diálogo nativo ----------
ipcMain.handle('hh:saveFile', async (_e, name, text) => {
  if (typeof name !== 'string' || typeof text !== 'string' || text.length > 5 * 1024 * 1024) return false
  const safe = path.basename(name).replace(/[^\w.\- ]+/g, '_') || 'arquivo.json'
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), safe),
    filters: [{ name: 'JSON', extensions: ['json'] }],
  })
  if (r.canceled || !r.filePath) return false
  try { fs.writeFileSync(r.filePath, text, 'utf8'); return true } catch (e) { return false }
})

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
app.whenReady().then(createWindow)
app.on('activate', () => { if (!win) createWindow() })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
