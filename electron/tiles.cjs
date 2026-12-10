'use strict'
// Download dos tiles (pedaços da imagem) do mapa para uso offline. Pura e testável: recebe a pasta, a lista e a base.
const fs = require('fs'), path = require('path')
const BASE = 'https://scripterswarmap.b-cdn.net/hk_v5/'
const level = n => Number(String(n).split('_')[0])
const pick = (names, minLevel) => names.filter(n => /^\d+_\d+_\d+$/.test(n) && level(n) >= minLevel)
async function download({ names, dir, skipDirs = [], base = BASE, concurrency = 6, onProgress = () => {}, isCancelled = () => false, fetchFn = fetch }) {
  fs.mkdirSync(dir, { recursive: true })
  const todo = names.filter(n => ![dir, ...skipDirs].some(d => fs.existsSync(path.join(d, n + '.webp'))))
  const res = { total: names.length, skipped: names.length - todo.length, done: 0, failed: [] }
  let i = 0
  const report = () => onProgress({ total: names.length, done: res.skipped + res.done, failed: res.failed.length })
  report()
  async function worker() {
    while (i < todo.length && !isCancelled()) {
      const n = todo[i++]
      try {
        const r = await fetchFn(`${base}${n}.webp?v=1`)
        if (!r.ok) throw new Error('HTTP ' + r.status)
        const buf = Buffer.from(await r.arrayBuffer())
        if (buf.length < 16) throw new Error('vazio')
        const f = path.join(dir, n + '.webp'); fs.writeFileSync(f + '.tmp', buf); fs.renameSync(f + '.tmp', f)
        res.done++
      } catch (e) { res.failed.push(n) }
      report()
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker))
  res.cancelled = isCancelled()
  return res
}
const countCached = (...dirs) => { const s = new Set(); for (const d of dirs) { try { fs.readdirSync(d).forEach(f => { if (/^\d+_\d+_\d+\.webp$/.test(f)) s.add(f) }) } catch { /* pasta inexistente */ } } return s.size }
module.exports = { download, pick, countCached, BASE }
