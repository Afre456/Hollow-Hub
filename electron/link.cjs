'use strict'
// Vinculação PC ↔ celular pela rede local (Wi-Fi). O PC abre um servidor HTTP pequeno, protegido por:
//  1) código de 6 dígitos (vale 10 min, 5 tentativas) para vincular um aparelho novo;
//  2) uma chave aleatória por aparelho (guardada só como hash no PC) para ler os saves;
//  3) só aceita conexões de endereços da rede local; o servidor só roda se o usuário ligar.
const http = require('http'), os = require('os'), fs = require('fs'), crypto = require('crypto')
const BASE_PORT = 51423, SPAN = 10, PIN_MS = 10 * 60 * 1000, MAX_PIN_FAILS = 5

function isPrivateAddr(a) {
  if (!a) return false
  a = a.replace(/^::ffff:/i, '')
  if (a === '::1') return true
  if (/^fe80:/i.test(a) || /^f[cd][0-9a-f]{2}:/i.test(a)) return true
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(a); if (!m) return false
  const [x, y] = [Number(m[1]), Number(m[2])]
  return x === 10 || x === 127 || (x === 192 && y === 168) || (x === 172 && y >= 16 && y <= 31) || (x === 169 && y === 254)
}
function lanAddresses() {
  const out = []
  for (const [name, list] of Object.entries(os.networkInterfaces())) for (const i of list || []) {
    if (i.family === 'IPv4' && !i.internal && isPrivateAddr(i.address) && !i.address.startsWith('169.254.')) out.push({ name, address: i.address })
  }
  const score = n => (/wi-?fi|wlan|wireless|ethernet|^eth|^en\d/i.test(n) ? 0 : /virtual|vbox|vmware|wsl|docker|hyper-v|vethernet|tailscale|zerotier|loopback/i.test(n) ? 2 : 1)
  return out.sort((a, b) => score(a.name) - score(b.name))
}
const sha = t => crypto.createHash('sha256').update(t).digest('hex')
const newPin = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0')
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y) }

// opts: { storeFile, saves: { list(), read(slot), raw(slot) }, version, pcName }
function createLink(opts) {
  let server = null, port = 0, pin = null, pinExp = 0, pinFails = 0, enabled = false, lastWrite = 0
  const fails = new Map()   // ip -> { n, t } (limite de tentativas ruins por minuto)
  let store = { enabled: false, devices: [] }
  try { store = { ...store, ...JSON.parse(fs.readFileSync(opts.storeFile, 'utf8')) } } catch { /* primeiro uso */ }
  const save = () => { try { fs.writeFileSync(opts.storeFile, JSON.stringify(store, null, 1)) } catch { /* sem permissão */ } }
  const refreshPin = () => { pin = newPin(); pinExp = Date.now() + PIN_MS; pinFails = 0 }
  const pinOk = () => pin !== null && Date.now() < pinExp
  const tooMany = ip => { const f = fails.get(ip); return !!f && Date.now() - f.t < 60000 && f.n >= 20 }
  const fail = ip => { const f = fails.get(ip); if (!f || Date.now() - f.t > 60000) fails.set(ip, { n: 1, t: Date.now() }); else f.n++ }

  const send = (res, code, body, type) => {
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body))
    res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Content-Length': buf.length, 'Cache-Control': 'no-store' }); res.end(buf)
  }
  const readBody = req => new Promise((ok, no) => {
    let n = 0; const ch = []
    req.on('data', c => { n += c.length; if (n > 4096) { no(new Error('grande')); req.destroy() } else ch.push(c) })
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(ch).toString('utf8') || '{}')) } catch { no(new Error('json')) } })
    req.on('error', no)
  })
  const deviceFor = req => {
    const m = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || ''); if (!m) return null
    const h = sha(m[1]); return store.devices.find(d => safeEq(d.hash, h)) || null
  }

  async function handle(req, res) {
    const ip = req.socket.remoteAddress
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Private-Network', 'true')
    res.setHeader('Access-Control-Max-Age', '600')
    if (!isPrivateAddr(ip)) return send(res, 403, { ok: false, error: 'rede' })
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }
    if (tooMany(ip)) return send(res, 429, { ok: false, error: 'muitas tentativas' })
    const url = new URL(req.url, 'http://x'), p = url.pathname
    try {
      if (req.method === 'POST' && p === '/pair') {
        const b = await readBody(req)
        if (!pinOk()) { fail(ip); return send(res, 403, { ok: false, error: 'pin_expirado' }) }
        if (!safeEq(String(b.pin || ''), pin)) {
          fail(ip); pinFails++
          if (pinFails >= MAX_PIN_FAILS) pin = null
          return send(res, 403, { ok: false, error: pin ? 'pin' : 'pin_expirado' })
        }
        const token = 'hh1.' + crypto.randomBytes(24).toString('base64url')
        const dev = { id: crypto.randomBytes(6).toString('hex'), name: String(b.name || 'Celular').slice(0, 40), hash: sha(token), created: Date.now(), lastSeen: Date.now() }
        store.devices.push(dev); save(); refreshPin()
        return send(res, 200, { ok: true, token, id: dev.id, pcName: opts.pcName(), version: opts.version })
      }
      const dev = deviceFor(req)
      if (!dev) { fail(ip); return send(res, 401, { ok: false, error: 'nao_autorizado' }) }
      if (Date.now() - lastWrite > 60000) { dev.lastSeen = Date.now(); lastWrite = Date.now(); save() } else dev.lastSeen = Date.now()
      if (req.method === 'GET' && p === '/v1/ping') return send(res, 200, { ok: true, pcName: opts.pcName(), version: opts.version })
      if (req.method === 'GET' && p === '/v1/saves') return send(res, 200, { ok: true, pcName: opts.pcName(), ...opts.saves.list() })
      let m = /^\/v1\/save\/([1-4])$/.exec(p)
      if (req.method === 'GET' && m) { const r = opts.saves.read(Number(m[1])); const f = opts.saves.list().files.find(x => x.slot === Number(m[1])); return send(res, r.ok ? 200 : 404, { ...r, mtime: f ? f.mtime : null }) }
      m = /^\/v1\/save\/([1-4])\/raw$/.exec(p)
      if (req.method === 'GET' && m) { const r = opts.saves.raw(Number(m[1])); return r.ok ? send(res, 200, Buffer.from(r.buffer), 'application/octet-stream') : send(res, 404, r) }
      if (req.method === 'POST' && p === '/v1/unlink') { store.devices = store.devices.filter(d => d.id !== dev.id); save(); return send(res, 200, { ok: true }) }
      return send(res, 404, { ok: false, error: 'nao_encontrado' })
    } catch (e) { return send(res, 400, { ok: false, error: String(e && e.message || e) }) }
  }

  function listen(i = 0) {
    return new Promise((ok, no) => {
      if (i >= SPAN) return no(new Error('Nenhuma porta livre entre ' + BASE_PORT + ' e ' + (BASE_PORT + SPAN - 1)))
      const s = http.createServer((q, r) => { void handle(q, r) })
      s.on('error', e => { if (e.code === 'EADDRINUSE') listen(i + 1).then(ok, no); else no(e) })
      s.listen(BASE_PORT + i, '0.0.0.0', () => { server = s; port = BASE_PORT + i; ok(port) })
    })
  }
  const api = {
    BASE_PORT,
    async start() { if (server) return port; await listen(); enabled = true; store.enabled = true; save(); if (!pinOk()) refreshPin(); return port },
    stop() { enabled = false; store.enabled = false; save(); if (server) { try { server.closeAllConnections && server.closeAllConnections(); server.close() } catch { /* já fechado */ } server = null; port = 0 } pin = null },
    isEnabled: () => store.enabled,
    shutdown() { if (server) { try { server.closeAllConnections && server.closeAllConnections(); server.close() } catch { /* já fechado */ } server = null; port = 0 } },
    newPin() { refreshPin(); return pin },
    revoke(id) { store.devices = store.devices.filter(d => d.id !== id); save() },
    status() {
      return { enabled, running: !!server, port, ips: lanAddresses(), pin: pinOk() ? pin : null, pinExpires: pinOk() ? pinExp : 0, hostname: opts.pcName(),
        devices: store.devices.map(d => ({ id: d.id, name: d.name, created: d.created, lastSeen: d.lastSeen })) }
    },
  }
  return api
}
module.exports = { createLink, isPrivateAddr, lanAddresses, BASE_PORT, SPAN }
