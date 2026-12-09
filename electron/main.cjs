'use strict'
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const os = require('os')
// Leitura (somente leitura) dos saves do próprio jogo: user1-4.dat
const { decode } = require('./save.cjs')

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

// ---------- leitura dos saves do Hollow Knight (somente leitura) ----------
const cfgFile = () => path.join(app.getPath('userData'), 'save-dir.json')
const defaultDir = () => process.platform === 'win32' ? path.join(process.env.USERPROFILE || os.homedir(), 'AppData', 'LocalLow', 'Team Cherry', 'Hollow Knight')
  : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support', 'unity.Team Cherry.Hollow Knight')
  : path.join(os.homedir(), '.config', 'unity3d', 'Team Cherry', 'Hollow Knight')
const slotFile = (d, s) => [`user${s}.dat`, `user${s}.modded.json`].map(n => path.join(d, n)).find(p => fs.existsSync(p)) || null
let dir = null, watcher = null
const getDir = () => { if (dir) return dir; try { dir = JSON.parse(fs.readFileSync(cfgFile(), 'utf8')).dir } catch { /* padrão */ } return (dir = dir || defaultDir()) }
ipcMain.handle('saves:list', () => {
  const d = getDir(); const files = []
  for (let s = 1; s <= 4; s++) { const f = slotFile(d, s); if (f) { try { files.push({ slot: s, mtime: fs.statSync(f).mtimeMs }) } catch { /* sem save */ } } }
  return { dir: d, exists: fs.existsSync(d), files }
})
ipcMain.handle('saves:read', (_e, slot) => {
  try {
    const s = Number(slot); if (![1, 2, 3, 4].includes(s)) return { ok: false, error: 'Slot inválido' }
    const f = slotFile(getDir(), s); if (!f) return { ok: false, error: `Não encontrei user${s}.dat em ${getDir()}` }
    const obj = decode(fs.readFileSync(f))
    return { ok: true, playerData: obj.playerData || obj, sceneData: obj.sceneData || null }
  } catch (err) { return { ok: false, error: String(err && err.message || err) } }
})
ipcMain.handle('saves:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], title: 'Abrir arquivo de save do Hollow Knight', defaultPath: getDir(), filters: [{ name: 'Saves (.dat, .bak, .json)', extensions: ['dat', 'bak', 'json'] }] })
  if (r.canceled || !r.filePaths[0]) return null
  try { const obj = decode(fs.readFileSync(r.filePaths[0])); return { ok: true, file: r.filePaths[0], playerData: obj.playerData || obj, sceneData: obj.sceneData || null } }
  catch (err) { return { ok: false, file: r.filePaths[0], error: String(err && err.message || err) } }
})
ipcMain.handle('saves:choose', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'], title: 'Pasta dos saves do Hollow Knight' })
  if (!r.canceled && r.filePaths[0]) { dir = r.filePaths[0]; try { fs.writeFileSync(cfgFile(), JSON.stringify({ dir })) } catch { /* sem permissão */ } if (watcher) { watcher.close(); watcher = null } }
  return getDir()
})
ipcMain.handle('saves:watch', () => {
  if (watcher) return true
  let t = null
  try { watcher = fs.watch(getDir(), (_ev, name) => { if (name && /^user[1-4](\.dat|\.modded\.json)$/.test(name)) { clearTimeout(t); t = setTimeout(() => win && win.webContents.send('saves:changed'), 800) } }); return true } catch { return false }
})

// ---------- pasta do jogo (Steam/GOG): detecta instalação, Modding API e mods ----------
const gameCfg = () => path.join(app.getPath('userData'), 'game-dir.json')
const isGame = d => { try { return !!d && (fs.existsSync(path.join(d, 'hollow_knight_Data')) || fs.existsSync(path.join(d, 'Hollow Knight.app')) || fs.existsSync(path.join(d, 'hollow_knight.exe'))) } catch { return false } }
function steamLibs() {
  const roots = process.platform === 'win32' ? [process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', process.env.ProgramFiles || 'C:\\Program Files'].map(p => path.join(p, 'Steam'))
    : process.platform === 'darwin' ? [path.join(os.homedir(), 'Library', 'Application Support', 'Steam')] : [path.join(os.homedir(), '.steam', 'steam'), path.join(os.homedir(), '.local', 'share', 'Steam')]
  const libs = new Set(roots)
  for (const r of roots) { try { const t = fs.readFileSync(path.join(r, 'steamapps', 'libraryfolders.vdf'), 'utf8'); for (const x of t.matchAll(/"path"\s+"([^"]+)"/g)) libs.add(x[1].replace(/\\\\/g, '\\')) } catch { /* sem steam */ } }
  return [...libs]
}
function findGame() {
  try { const c = JSON.parse(fs.readFileSync(gameCfg(), 'utf8')).dir; if (isGame(c)) return c } catch { /* nenhum salvo */ }
  const cands = steamLibs().map(l => path.join(l, 'steamapps', 'common', 'Hollow Knight'))
  if (process.platform === 'win32') for (const dr of ['C', 'D', 'E', 'F']) cands.push(`${dr}:\\GOG Games\\Hollow Knight`, `${dr}:\\Program Files (x86)\\GOG Galaxy\\Games\\Hollow Knight`, `${dr}:\\Games\\Hollow Knight`, `${dr}:\\XboxGames\\Hollow Knight\\Content`)
  return cands.find(isGame) || null
}
function gameInfo(d) {
  if (!d) return { dir: null, modded: false, mods: [] }
  const data = fs.existsSync(path.join(d, 'hollow_knight_Data')) ? path.join(d, 'hollow_knight_Data') : path.join(d, 'Hollow Knight.app', 'Contents', 'Resources', 'Data')
  const man = path.join(data, 'Managed'); let mods = []
  try { mods = fs.readdirSync(path.join(man, 'Mods'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) } catch { /* sem mods */ }
  return { dir: d, modded: fs.existsSync(path.join(man, 'Assembly-CSharp.mod')), mods }
}
ipcMain.handle('game:detect', () => gameInfo(findGame()))
ipcMain.handle('game:choose', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'], title: 'Pasta de instalação do Hollow Knight' })
  if (r.canceled || !r.filePaths[0]) return null
  if (!isGame(r.filePaths[0])) return gameInfo(null)
  try { fs.writeFileSync(gameCfg(), JSON.stringify({ dir: r.filePaths[0] })) } catch { /* sem permissão */ }
  return gameInfo(r.filePaths[0])
})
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
