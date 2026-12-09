import { useCallback, useEffect, useState } from 'react'
const KEY = 'hk-guide-v1'
export type Done = Record<string, boolean>
export type Counts = Record<string, number>
interface Saved { done: Done; counts: Counts }
const load = (): Saved => { try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { done: p.done ?? {}, counts: p.counts ?? {} } } catch { return { done: {}, counts: {} } } }
export function useProgress() {
  const [s, setS] = useState<Saved>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ version: 1, ...s })) } catch { /* sem storage */ } }, [s])
  const toggle = useCallback((id: string) => setS(v => ({ ...v, done: { ...v.done, [id]: !v.done[id] } })), [])
  const setCount = useCallback((id: string, n: number) => setS(v => ({ ...v, counts: { ...v.counts, [id]: Math.max(0, n) } })), [])
  const merge = useCallback((d: Done, c: Counts) => setS(v => ({ done: { ...v.done, ...Object.fromEntries(Object.keys(d).filter(k => d[k]).map(k => [k, true])) }, counts: { ...v.counts, ...Object.fromEntries(Object.entries(c).map(([k, x]) => [k, Math.max(v.counts[k] ?? 0, x)])) } })), [])
  const reset = useCallback(() => setS({ done: {}, counts: {} }), [])
  const exportJson = () => {
    const name = 'hollow-knight-progresso.json'
    const text = JSON.stringify({ version: 1, ...s }, null, 2)
    // No app de Windows/Android o arquivo é salvo pela ponte nativa (diálogo "Salvar como").
    if (window.HollowNative?.saveFile) { void window.HollowNative.saveFile(name, text); return }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = name; a.click()
  }
  const importJson = async (file: File) => {
    const p = JSON.parse(await file.text())
    if (!p || typeof p.done !== 'object') throw new Error('Arquivo inválido')
    setS({ done: p.done, counts: p.counts && typeof p.counts === 'object' ? p.counts : {} })
  }
  return { done: s.done, counts: s.counts, merge, toggle, setCount, reset, exportJson, importJson }
}
