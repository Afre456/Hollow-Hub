import { useSyncExternalStore } from 'react'
import type { SavesApi } from '../electron'
import { BASE_PORT, SPAN, type Target } from './linkKey'
// Lado do celular: guarda a vinculação com o PC (endereço + chave) e lê os saves dele pela rede local.
export interface LinkInfo { host: string; port: number; token: string; pcName: string; linkedAt: number }
const KEY = 'hh-link-v1'
let info: LinkInfo | null = (() => { try { const p = JSON.parse(localStorage.getItem(KEY) || 'null'); return p && p.token && p.host ? p : null } catch { return null } })()
const subs = new Set<() => void>()
const set = (v: LinkInfo | null) => { info = v; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY) } catch { /* sem storage */ } subs.forEach(f => f()) }
export const getLink = () => info
export const clearLink = () => set(null)
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useLink = () => useSyncExternalStore(sub, getLink)
// Aviso mostrado quando o PC desvincula este celular (a chave deixou de valer)
let notice = ''
const setNotice = (m: string) => { notice = m; subs.forEach(f => f()) }
export const useLinkNotice = () => useSyncExternalStore(sub, () => notice)

const NET = 'Não consegui falar com o PC. Confira se o PC está ligado com o Hollow Hub aberto e a vinculação ativada, e se os dois estão no mesmo Wi-Fi.'
export class LinkError extends Error { constructor(m: string, public code: 'rede' | 'pin' | 'expirado' | 'recusado' | 'auth' | 'outro') { super(m) } }
async function http(url: string, init: RequestInit = {}, ms = 4000): Promise<Response> {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms)
  try { return await fetch(url, { ...init, signal: ac.signal, cache: 'no-store' }) }
  catch { throw new LinkError(NET, 'rede') } finally { clearTimeout(t) }
}
export const deviceName = () => { const m = /Android [\d.]+;\s*([^;)]+?)(?:\sBuild|[;)])/.exec(navigator.userAgent); return m ? m[1].trim() : /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : 'Celular' }

/** Vincula com o PC usando o endereço e o código. Sem porta definida, procura nas portas padrão. */
export async function pairWith(t: Target, name = deviceName()): Promise<LinkInfo> {
  const ports = t.port ? [t.port] : Array.from({ length: SPAN }, (_, i) => BASE_PORT + i)
  let reach = false
  for (const port of ports) {
    let r: Response
    try { r = await http(`http://${t.host}:${port}/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: t.pin, name }) }, ports.length > 1 ? 1800 : 5000) }
    catch { continue }
    reach = true
    const j = await r.json().catch(() => ({}))
    if (r.ok && j.ok) { const v = { host: t.host, port, token: j.token, pcName: j.pcName || 'PC', linkedAt: Date.now() }; notice = ''; set(v); return v }
    if (j.error === 'pin') throw new LinkError('Código incorreto. Confira os números na tela do PC.', 'pin')
    if (j.error === 'pin_expirado') throw new LinkError('O código expirou ou houve tentativas demais. No PC, toque em "Gerar novo código".', 'expirado')
    if (j.error === 'rede') throw new LinkError('O PC recusou a conexão: o celular não está na mesma rede local.', 'recusado')
  }
  throw new LinkError(reach ? 'O PC respondeu, mas não aceitou a vinculação.' : NET, reach ? 'outro' : 'rede')
}
async function call(path: string, init: RequestInit = {}, ms = 6000): Promise<Response> {
  const l = info; if (!l) throw new LinkError('Este celular não está vinculado a um PC.', 'auth')
  const r = await http(`http://${l.host}:${l.port}${path}`, { ...init, headers: { ...(init.headers || {}), Authorization: `Bearer ${l.token}` } }, ms)
  if (r.status === 401) { const m = 'O PC não reconhece mais este celular (foi desvinculado). Vincule de novo.'; notice = m; clearLink(); throw new LinkError(m, 'auth') }
  return r
}
export async function unlinkRemote() { try { await call('/v1/unlink', { method: 'POST' }, 2500) } catch { /* PC fora do ar: só desvincula aqui */ } clearLink() }
export async function pingPc(): Promise<{ ok: boolean; pcName?: string; error?: string }> {
  try { const j = await (await call('/v1/ping', {}, 3500)).json(); return { ok: !!j.ok, pcName: j.pcName } } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) } }
}

// Mesma interface da API do PC, para o relatório do save e o mapa funcionarem no celular sem mudanças.
let cbs: (() => void) | null = null, timer: ReturnType<typeof setInterval> | null = null, sig = ''
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))
export const remoteSaves: SavesApi = {
  async list() { try { const j = await (await call('/v1/saves')).json(); return { dir: `${j.pcName ?? 'PC'} (rede local)`, exists: !!j.exists, files: j.files ?? [] } } catch (e) { return { dir: msg(e), exists: false, files: [] } } },
  async read(slot) { try { const r = await call(`/v1/save/${slot}`, {}, 25000), j = await r.json(); return r.ok ? j : { ok: false, error: j.error } } catch (e) { return { ok: false, error: msg(e) } } },
  async raw(slot) { try { const r = await call(`/v1/save/${slot}/raw`, {}, 25000); return r.ok ? { ok: true, buffer: new Uint8Array(await r.arrayBuffer()) } : { ok: false, error: (await r.json().catch(() => ({}))).error } } catch (e) { return { ok: false, error: msg(e) } } },
  async pick() { return null }, async choose() { return '' },
  watch(cb) { // vigia por consulta a cada 12 s: avisa quando o PC grava um save novo
    cbs = cb; if (timer) return
    timer = setInterval(async () => {
      if (document.hidden || !info) return
      const l = await remoteSaves.list(); const s = l.files.map(f => `${f.slot}:${f.mtime}`).join('|')
      if (sig && s && s !== sig) cbs?.(); if (s) sig = s
    }, 12000)
  },
}
