const { encode, decode } = require('./save.cjs')
const obj = { playerData: { hasDash: true, fireballLevel: 2, lista: [1, 2, 3], texto: 'x'.repeat(500) } }
const out = decode(encode(obj))
if (JSON.stringify(out) !== JSON.stringify(obj)) { console.error('FALHOU'); process.exit(1) }
console.log('save decode/encode ok')
