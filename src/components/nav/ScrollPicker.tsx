import { useEffect, useRef } from 'react'
import type { NavItem, View } from './navItems'
const STEP = 58
// Lista vertical "de tambor": o item ativo fica no centro, grande e claro; quanto mais longe do centro, menor e mais escuro.
export default function ScrollPicker({ items, value, onChange, onActivate }: { items: NavItem[]; value: View; onChange: (v: View) => void; onActivate?: () => void }) {
  const idx = Math.max(0, items.findIndex(i => i.id === value))
  const box = useRef<HTMLDivElement>(null)
  const last = useRef(0), acc = useRef(0), drag = useRef<{ y: number; i: number; moved: boolean } | null>(null), idxRef = useRef(idx)
  idxRef.current = idx
  const go = (n: number) => { const c = Math.min(items.length - 1, Math.max(0, n)); if (c !== idxRef.current) { idxRef.current = c; onChange(items[c].id); navigator.vibrate?.(6) } }
  useEffect(() => {
    const el = box.current; if (!el) return
    const w = (e: WheelEvent) => { e.preventDefault(); acc.current += e.deltaY; const now = performance.now()
      if (Math.abs(acc.current) > 40 && now - last.current > 130) { go(idxRef.current + Math.sign(acc.current)); acc.current = 0; last.current = now } }
    el.addEventListener('wheel', w, { passive: false }); return () => el.removeEventListener('wheel', w)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  const down = (e: React.PointerEvent) => { drag.current = { y: e.clientY, i: idxRef.current, moved: false } }
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const dy = d.y - e.clientY
    if (Math.abs(dy) > 6) { d.moved = true; box.current?.setPointerCapture(e.pointerId) }
    if (d.moved) go(d.i + Math.round(dy / STEP)) }
  const up = () => { window.setTimeout(() => { drag.current = null }, 0) }
  const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowDown') { e.preventDefault(); go(idx + 1) } else if (e.key === 'ArrowUp') { e.preventDefault(); go(idx - 1) } else if (e.key === 'Enter') onActivate?.() }
  return <div ref={box} role="listbox" aria-label="Seções" tabIndex={0} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    className="relative overflow-hidden select-none touch-none outline-none" style={{ height: STEP * 7 }}>
    {items.map((it, i) => { const d = i - idx, a = Math.abs(d), on = d === 0, hide = a > 3
      return <button key={it.id} role="option" aria-selected={on} tabIndex={-1} onClick={() => { if (drag.current?.moved) return; if (on) onActivate?.(); else go(i) }}
        className="nav-anim absolute left-1/2 top-1/2 flex items-center gap-3 rounded-2xl px-4 text-left font-medium"
        style={{ height: on ? 54 : 46, width: `${on ? 100 : 88 - a * 6}%`, marginTop: on ? -27 : -23, marginLeft: 0,
          transform: `translate(-50%, ${d * STEP}px) scale(${on ? 1.03 : 1 - a * 0.04})`, opacity: hide ? 0 : 1, pointerEvents: hide ? 'none' : 'auto',
          background: on ? 'linear-gradient(135deg,#bfe3ff,#7fb8ff)' : `hsl(222 ${34 - a * 6}% ${Math.max(7, 27 - a * 7)}%)`, color: on ? '#07101f' : `hsl(215 30% ${Math.max(35, 78 - a * 14)}%)`,
          boxShadow: on ? '0 0 22px rgba(127,184,255,.45)' : 'none', border: on ? '1px solid #dff0ff' : '1px solid rgba(255,255,255,.04)', zIndex: 10 - a }}>
        <it.Icon size={on ? 20 : 17} /><span className="truncate">{it.label}</span></button> })}
  </div>
}
