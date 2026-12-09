import { useSyncExternalStore } from 'react'
// Preferências de som e efeitos, salvas neste aparelho.
export interface UI { sound: boolean; volume: number; fx: boolean }
const KEY = 'hh-ui-v1'
const clamp = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0.5))
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
function load(): UI {
  const d: UI = { sound: true, volume: 0.5, fx: !reduced() }
  try { const p = JSON.parse(localStorage.getItem(KEY) || 'null'); if (p) return { sound: p.sound ?? d.sound, volume: clamp(p.volume ?? d.volume), fx: p.fx ?? d.fx } } catch { /* sem storage */ }
  return d
}
let state: UI = load()
const subs = new Set<() => void>()
const apply = () => { document.documentElement.dataset.fx = state.fx ? 'on' : 'off' }
apply()
export const getUI = () => state
export function setUI(p: Partial<UI>) {
  state = { ...state, ...p, volume: clamp(p.volume ?? state.volume) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* sem storage */ }
  apply(); subs.forEach(f => f())
}
export const useUI = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, getUI)
