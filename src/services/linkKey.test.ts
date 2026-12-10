import { describe, it, expect } from 'vitest'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { encodeKey, formatKey, parseTarget, qrPayload, BASE_PORT } from './linkKey'
describe('chave de vinculação', () => {
  it('chave numérica ida e volta', () => {
    const k = encodeKey('192.168.1.10', BASE_PORT + 2, '048291'); expect(k).toBe('1921680010102048291'); expect(k).toHaveLength(19)
    expect(parseTarget(k)).toEqual({ host: '192.168.1.10', port: BASE_PORT + 2, pin: '048291' })
    expect(parseTarget(formatKey(k) + ' ')).toEqual({ host: '192.168.1.10', port: BASE_PORT + 2, pin: '048291' })
    expect(parseTarget(k.replace(/(\d{3})/g, '$1-'))).toEqual(parseTarget(k))
  })
  it('QR ida e volta e rejeita lixo', () => {
    expect(parseTarget(qrPayload('10.0.0.5', BASE_PORT, '000123'))).toEqual({ host: '10.0.0.5', port: BASE_PORT, pin: '000123' })
    for (const x of ['', 'abc', '123', 'HHLINK1:999.1.1.1:51423:123456', '9999999999990123456', 'HHLINK1:10.0.0.5:51423:12']) expect(parseTarget(x)).toBeNull()
    expect(() => encodeKey('192.168.1.10', 80, '123456')).toThrow()
  })
  it('o QR gerado é lido de volta pelo leitor da câmera', async () => {
    const qr = QRCode.create(qrPayload('192.168.1.10', BASE_PORT + 1, '482915'), { errorCorrectionLevel: 'M' }), n = qr.modules.size, S = 8, M = 4, W = (n + 2 * M) * S
    const px = new Uint8ClampedArray(W * W * 4).fill(255)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (((y + M) * S + j) * W + (x + M) * S + i) * 4; px[o] = px[o + 1] = px[o + 2] = 0 }
    const r = jsQR(px, W, W); expect(r?.data).toBe('HHLINK1:192.168.1.10:51424:482915')
  })
})
