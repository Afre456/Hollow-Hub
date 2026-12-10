'use strict'
const { app, BrowserWindow, ipcMain, dialog, shell, session, net } = require('electron')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const os = require('os')
// Leitura (somente leitura) dos saves do próprio jogo: user1-4.dat
const { decode, encode } = require('./save.cjs')
const tiles = require('./tiles.cjs')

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

// ---------- vinculação com o celular pela rede local (ver electron/link.cjs) ----------
const { createLink } = require('./link.cjs')
const linkSaves = {
  list: () => { const d = getDir(); const files = []
    for (let s = 1; s <= 4; s++) { const f = slotFile(d, s); if (f) { try { files.push({ slot: s, mtime: fs.statSync(f).mtimeMs }) } catch { /* sem save */ } } }
    return { exists: fs.existsSync(d), files } },
  read: slot => { try { const f = slotFile(getDir(), slot); if (!f) return { ok: false, error: 'Save ' + slot + ' não encontrado no PC' }
    const obj = decode(fs.readFileSync(f)); return { ok: true, playerData: obj.playerData || obj, sceneData: obj.sceneData || null } } catch (e) { return { ok: false, error: String(e && e.message || e) } } },
  raw: slot => { try { const f = slotFile(getDir(), slot); if (!f) return { ok: false, error: 'Save ' + slot + ' não encontrado no PC' }
    const raw = fs.readFileSync(f); return { ok: true, buffer: f.endsWith('.json') ? encode(JSON.parse(raw.toString('utf8'))) : raw } } catch (e) { return { ok: false, error: String(e && e.message || e) } } },
}
const link = createLink({ storeFile: path.join(app.getPath('userData'), 'link.json'), saves: linkSaves, version: app.getVersion(), pcName: () => os.hostname() })
ipcMain.handle('link:status', () => link.status())
ipcMain.handle('link:enable', async (_e, on) => { try { if (on) await link.start(); else link.stop(); return { ok: true, ...link.status() } } catch (e) { return { ok: false, error: String(e && e.message || e), ...link.status() } } })
ipcMain.handle('link:newpin', () => { link.newPin(); return link.status() })
ipcMain.handle('link:revoke', (_e, id) => { link.revoke(String(id)); return link.status() })
app.on('will-quit', () => link.shutdown())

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

// ---------- save cru para o mapa interativo (o mapa lê o formato original do jogo) ----------
ipcMain.handle('saves:raw', (_e, slot) => {
  const s = Number(slot)
  if (!(s >= 1 && s <= 4)) return { ok: false, error: 'slot inválido' }
  try {
    const f = slotFile(getDir(), s); if (!f) return { ok: false, error: `Não encontrei o save ${s} em ${getDir()}` }
    const raw = fs.readFileSync(f)
    return { ok: true, buffer: f.endsWith('.json') ? encode(JSON.parse(raw.toString('utf8'))) : raw }
  } catch (e) { return { ok: false, error: e.message } }
})

// ---------- mapa offline: tiles do mapa (bundled -> cache -> internet, e guarda no cache o que baixar) ----------
const TILE_HOST = 'scripterswarmap.b-cdn.net'
const tileDir = () => path.join(app.getPath('userData'), 'maptiles')
const bundledTileDir = () => path.join(__dirname, '..', 'dist', 'map', 'tiles')
const ALL_TILES = (() => { try { return require('./map-tiles.json') } catch { return [] } })()
function registerTileHandler() {
  const ses = session && session.defaultSession
  if (!ses || !ses.protocol || !net || typeof ses.protocol.handle !== 'function') return
  ses.protocol.handle('https', async req => {
    try {
      const u = new URL(req.url)
      const mm = u.hostname === TILE_HOST && /^\/(hk_v5|hk_sketch_v3)\/(\d+_\d+_\d+)\.webp$/.exec(u.pathname)
      const m = mm && [mm[0], (mm[1] === 'hk_v5' ? '' : 'sk_') + mm[2]]
      if (m) {
        for (const d of [tileDir(), bundledTileDir()]) {
          try { return new Response(fs.readFileSync(path.join(d, m[1] + '.webp')), { headers: { 'content-type': 'image/webp', 'access-control-allow-origin': '*' } }) } catch { /* não tem aqui */ }
        }
        const r = await net.fetch(req.url, { bypassCustomProtocolHandlers: true })
        if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); try { fs.mkdirSync(tileDir(), { recursive: true }); fs.writeFileSync(path.join(tileDir(), m[1] + '.webp'), b) } catch { /* sem cache */ } return new Response(b, { status: 200, headers: { 'content-type': 'image/webp', 'access-control-allow-origin': '*' } }) }
        return r
      }
    } catch { /* cai no repasse normal */ }
    return net.fetch(req, { bypassCustomProtocolHandlers: true })
  })
}
let tileJob = null
ipcMain.handle('map:status', () => ({ dir: tileDir(), cached: tiles.countCached(tileDir(), bundledTileDir()), total: ALL_TILES.length, running: !!tileJob }))
ipcMain.handle('map:download', async (e, minLevel) => {
  if (tileJob) return { ok: false, error: 'Já existe um download em andamento.' }
  const names = tiles.pick(ALL_TILES, Number(minLevel) || 3); tileJob = { cancel: false }
  try {
    const r = await tiles.download({ names, dir: tileDir(), skipDirs: [bundledTileDir()], concurrency: 6, isCancelled: () => tileJob.cancel, onProgress: p => { try { e.sender.send('map:progress', p) } catch { /* janela fechada */ } } })
    return { ok: r.failed.length === 0 && !r.cancelled, ...r, failed: r.failed.length }
  } catch (err) { return { ok: false, error: err.message } } finally { tileJob = null }
})
ipcMain.handle('map:cancel', () => { if (tileJob) tileJob.cancel = true; return true })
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
app.whenReady().then(() => { registerTileHandler(); createWindow(); if (link.isEnabled()) link.start().catch(() => { /* porta ocupada: o usuário liga de novo */ }) })
app.on('activate', () => { if (!win) createWindow() })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
