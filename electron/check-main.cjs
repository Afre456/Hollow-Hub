// Carrega electron/main.cjs com um "electron" falso para pegar erros de execução (ex.: handler IPC registrado duas vezes).
const Module = require('module'), path = require('path')
const handlers = new Set()
const noop = new Proxy(function () {}, { get: (_t, k) => (k === 'then' ? undefined : noop), apply: () => noop, construct: () => noop })
const win = new Proxy({}, { get: (_t, k) => (k === 'webContents' ? noop : () => false) })
const fake = {
  app: { requestSingleInstanceLock: () => true, quit() {}, getPath: () => require('os').tmpdir(), getVersion: () => '0.0.0', on() {}, whenReady: () => ({ then: fn => fn() }) },
  ipcMain: { handle(name) { if (handlers.has(name)) throw new Error(`handler duplicado: ${name}`); handlers.add(name) } },
  BrowserWindow: function () { return win }, shell: { openExternal() {} }, dialog: {}, session: { defaultSession: { protocol: { handle() {} } } }, net: { fetch() {} },
}
const load = Module._load
Module._load = function (req, ...r) { return req === 'electron' ? fake : load.call(this, req, ...r) }
try { require(path.join(__dirname, 'main.cjs')) } catch (e) { console.error('main.cjs falhou ao carregar:', e.message); process.exit(1) }
const need = ['saves:list', 'saves:read', 'saves:pick', 'saves:choose', 'saves:watch', 'saves:raw', 'map:status', 'map:download', 'map:cancel', 'game:detect', 'game:choose', 'link:status', 'link:enable', 'link:newpin', 'link:revoke', 'hh:saveFile']
const faltam = need.filter(n => !handlers.has(n))
if (faltam.length) { console.error('handlers ausentes:', faltam.join(', ')); process.exit(1) }
console.log('main.cjs carrega ok (' + handlers.size + ' handlers)')
