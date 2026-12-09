const crypto = require('crypto')
// Formato do save do Hollow Knight: cabeçalho BinaryFormatter (22 bytes) + tamanho (7 bits) + base64 de AES-256-ECB (PKCS7) + 0x0B.
const KEY = Buffer.from('UKu52ePUBwetZ9wNX88o54dnfKRu0T1l', 'utf8')
const HEADER = Buffer.from([0, 1, 0, 0, 0, 255, 255, 255, 255, 1, 0, 0, 0, 0, 0, 0, 0, 6, 1, 0, 0, 0])
function decode(buf) {
  if (buf[0] === 0x7b) return JSON.parse(buf.toString('utf8')) // JSON puro
  let i = 22, len = 0, shift = 0
  for (;;) { const b = buf[i++]; len |= (b & 0x7f) << shift; if (!(b & 0x80)) break; shift += 7 }
  const enc = Buffer.from(buf.slice(i, i + len).toString('ascii'), 'base64')
  const d = crypto.createDecipheriv('aes-256-ecb', KEY, null)
  return JSON.parse(Buffer.concat([d.update(enc), d.final()]).toString('utf8'))
}
function encode(obj) { // usado só nos testes
  const c = crypto.createCipheriv('aes-256-ecb', KEY, null)
  const b64 = Buffer.from(Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]).toString('base64'), 'ascii')
  const lenBytes = []; let n = b64.length; do { let x = n & 0x7f; n >>>= 7; if (n) x |= 0x80; lenBytes.push(x) } while (n)
  return Buffer.concat([HEADER, Buffer.from(lenBytes), b64, Buffer.from([0x0b])])
}
module.exports = { decode, encode }
