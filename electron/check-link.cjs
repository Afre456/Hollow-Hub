// Teste do servidor de vinculação (link.cjs): código, chave, CORS, limites, saves e revogação.
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert')
const { createLink, isPrivateAddr } = require('./link.cjs'), { encode } = require('./save.cjs')
;(async () => {
  for (const a of ['192.168.1.5', '10.0.0.2', '172.16.5.5', '172.31.1.1', '::ffff:192.168.0.9', '127.0.0.1', 'fe80::1']) assert(isPrivateAddr(a), a)
  for (const a of ['8.8.8.8', '172.32.0.1', '172.15.0.1', '203.0.113.9', '2001:db8::1', '']) assert(!isPrivateAddr(a), a)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hhlink-')), store = path.join(tmp, 'link.json')
  const obj = { playerData: { hasDash: true, version: '1.5' }, sceneData: { persistentBoolItems: [{ sceneName: 'X', id: 'Grub', activated: true }] } }
  const raw = encode(obj)
  const link = createLink({ storeFile: store, version: 'T', pcName: () => 'PC-TESTE', saves: {
    list: () => ({ exists: true, files: [{ slot: 1, mtime: 123 }] }),
    read: s => s === 1 ? { ok: true, playerData: obj.playerData, sceneData: obj.sceneData } : { ok: false, error: 'sem save' },
    raw: s => s === 1 ? { ok: true, buffer: raw } : { ok: false, error: 'sem save' } } })
  const port = await link.start(); const U = p => `http://127.0.0.1:${port}${p}`
  const post = (p, b, h) => fetch(U(p), { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b || {}) })
  const get = (p, t) => fetch(U(p), { headers: t ? { Authorization: 'Bearer ' + t } : {} })
  let st = link.status(); assert(st.running && /^\d{6}$/.test(st.pin) && st.port === port)
  const op = await fetch(U('/pair'), { method: 'OPTIONS' }); assert.equal(op.status, 204)
  assert.equal(op.headers.get('access-control-allow-private-network'), 'true'); assert(/authorization/.test(op.headers.get('access-control-allow-headers')))
  assert.equal((await get('/v1/saves')).status, 401); assert.equal((await get('/v1/saves', 'hh1.falso')).status, 401)
  const bad = st.pin === '000000' ? '111111' : '000000'
  for (let i = 0; i < 4; i++) { const r = await post('/pair', { pin: bad }); assert.equal(r.status, 403); assert.equal((await r.json()).error, 'pin') }
  const last = await post('/pair', { pin: bad }); assert.equal((await last.json()).error, 'pin_expirado')   // 5ª falha invalida o código
  assert.equal(link.status().pin, null); assert.equal((await post('/pair', { pin: st.pin })).status, 403)    // mesmo o certo não vale mais
  link.newPin(); st = link.status(); assert(/^\d{6}$/.test(st.pin))
  const ok = await post('/pair', { pin: st.pin, name: 'Pixel Teste' }); assert.equal(ok.status, 200)
  const { token, pcName } = await ok.json(); assert(token.startsWith('hh1.') && token.length > 30 && pcName === 'PC-TESTE')
  assert.notEqual(link.status().pin, st.pin)                                                               // código renovado
  assert.equal((await post('/pair', { pin: st.pin })).status, 403)                                         // não reaproveita
  assert(!fs.readFileSync(store, 'utf8').includes(token), 'a chave não pode ficar em texto no arquivo')
  assert.equal((await (await get('/v1/ping', token)).json()).pcName, 'PC-TESTE')
  const l = await (await get('/v1/saves', token)).json(); assert(l.ok && l.files[0].slot === 1 && !('dir' in l))
  const s1 = await (await get('/v1/save/1', token)).json(); assert(s1.ok && s1.playerData.hasDash === true && s1.sceneData.persistentBoolItems.length === 1 && s1.mtime === 123)
  assert.equal((await get('/v1/save/2', token)).status, 404); assert.equal((await get('/v1/save/9', token)).status, 404)
  const rb = Buffer.from(await (await get('/v1/save/1/raw', token)).arrayBuffer()); assert(rb.equals(Buffer.from(raw)))
  assert.equal(link.status().devices.length, 1); link.revoke(link.status().devices[0].id)
  assert.equal((await get('/v1/saves', token)).status, 401)
  const again = await post('/pair', { pin: link.status().pin, name: 'Outro' }); const t2 = (await again.json()).token
  assert.equal((await post('/v1/unlink', {}, { Authorization: 'Bearer ' + t2 })).status, 200); assert.equal((await get('/v1/ping', t2)).status, 401)
  link.stop(); await new Promise(r => setTimeout(r, 100)); await assert.rejects(get('/v1/ping', t2))
  console.log('link ok (código, chave, CORS, limites, saves, revogação)'); process.exit(0)
})().catch(e => { console.error('link FALHOU:', e && e.stack || e); process.exit(1) })
