// Chave de vinculação PC ↔ celular. Formatos:
//  • QR:     HHLINK1:<ip>:<porta>:<código>      • Chave numérica (19 dígitos): IP (12) + desvio da porta (1) + código (6)
export const BASE_PORT = 51423, SPAN = 10
export interface Target { host: string; port?: number; pin: string }
const ipOk = (ip: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split('.').every(n => Number(n) <= 255)
export function encodeKey(ip: string, port: number, pin: string): string {
  const off = port - BASE_PORT
  if (!ipOk(ip) || off < 0 || off >= SPAN || !/^\d{6}$/.test(pin)) throw new Error('chave inválida')
  return ip.split('.').map(n => n.padStart(3, '0')).join('') + off + pin
}
export const formatKey = (k: string) => k.replace(/(\d{4})(?=\d)/g, '$1 ')
export const qrPayload = (ip: string, port: number, pin: string) => `HHLINK1:${ip}:${port}:${pin}`
export function parseTarget(text: string): Target | null {
  const t = text.trim()
  const q = /^HHLINK1:(\d{1,3}(?:\.\d{1,3}){3}):(\d{4,5}):(\d{6})$/.exec(t)
  if (q) return ipOk(q[1]) ? { host: q[1], port: Number(q[2]), pin: q[3] } : null
  const d = t.replace(/\D/g, '')
  if (d.length !== 19) return null
  const ip = [0, 3, 6, 9].map(i => String(Number(d.slice(i, i + 3)))).join('.')
  return ipOk(ip) && Number(d.slice(0, 3)) <= 255 && Number(d.slice(3, 6)) <= 255 && Number(d.slice(6, 9)) <= 255 && Number(d.slice(9, 12)) <= 255
    ? { host: ip, port: BASE_PORT + Number(d[12]), pin: d.slice(13) } : null
}
