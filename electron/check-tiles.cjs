// Testa o download de tiles contra um servidor local falso (sem internet).
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path')
const { download, pick } = require('./tiles.cjs')
const names = require('./map-tiles.json')
const fail = m => { console.error('check-tiles:', m); process.exit(1) }
if (names.length < 2000) fail('lista de tiles incompleta: ' + names.length)
const essential = pick(names, 3)
if (essential.length < 200 || essential.length > 400) fail('nível 3+ deveria ter ~266 tiles, tem ' + essential.length)
const srv = http.createServer((q, r) => { if (q.url.includes('3_0_0')) { r.statusCode = 404; return r.end() } r.setHeader('content-type', 'image/webp'); r.end(Buffer.alloc(64, 7)) })
srv.listen(0, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-'))
  const base = `http://127.0.0.1:${srv.address().port}/`
  const sub = ['3_0_0', '3_0_1', '4_0_0', '5_1_0']
  const r1 = await download({ names: sub, dir, base })
  if (r1.done !== 3 || r1.failed.join() !== '3_0_0') fail('download parcial errado: ' + JSON.stringify(r1))
  const r2 = await download({ names: sub, dir, base })
  if (r2.skipped !== 3) fail('não pulou tiles já baixados: ' + JSON.stringify(r2))
  const r3 = await download({ names: sub, dir: fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-')), base, isCancelled: () => true })
  if (!r3.cancelled || r3.done !== 0) fail('cancelamento não funcionou')
  const skipDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-')); fs.writeFileSync(path.join(skipDir, '4_0_0.webp'), Buffer.alloc(32))
  const r4 = await download({ names: ['4_0_0', '4_0_1'], dir: fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-')), skipDirs: [skipDir], base })
  if (r4.skipped !== 1 || r4.done !== 1) fail('não pulou tile do pacote do app: ' + JSON.stringify(r4))
  if (require('./tiles.cjs').countCached(skipDir, dir) < 3) fail('contagem de tiles errada')
  srv.close(); console.log('tiles ok (' + names.length + ' tiles na lista, ' + essential.length + ' no pacote essencial)')
})
