import { useEffect, useRef, useState } from 'react'
import type { NavItem, View } from './navItems'
const C = 280, RO = 262, RI = 150
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180
const pt = (r: number, deg: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))]
const sector = (a0: number, a1: number) => { const [x0, y0] = pt(RO, a0), [x1, y1] = pt(RO, a1), [x2, y2] = pt(RI, a1), [x3, y3] = pt(RI, a0)
  return `M${x0} ${y0} A${RO} ${RO} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${RI} ${RI} 0 0 0 ${x3} ${y3}Z` }
// Roda radial (PC): abre com Tab; passe o mouse (ou use setas/scroll), clique ou Enter para escolher; Esc/Tab fecha.
export default function RadialMenu({ items, value, onSelect, onClose }: { items: NavItem[]; value: View; onSelect: (v: View) => void; onClose: () => void }) {
  const N = items.length, step = 360 / N
  const [hover, setHover] = useState(Math.max(0, items.findIndex(i => i.id === value)))
  const [shown, setShown] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const hv = useRef(hover); hv.current = hover
  useEffect(() => { const t = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(t) }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); onClose() }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setHover(h => (h + 1) % N) }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setHover(h => (h - 1 + N) % N) }
      else if (e.key === 'Enter') { e.preventDefault(); onSelect(items[hv.current].id); onClose() }
      else if (/^[1-9]$/.test(e.key) && Number(e.key) <= N) { onSelect(items[Number(e.key) - 1].id); onClose() } }
    const w = (e: WheelEvent) => { e.preventDefault(); setHover(h => (h + Math.sign(e.deltaY) + N) % N) }
    window.addEventListener('keydown', k, true); window.addEventListener('wheel', w, { passive: false })
    return () => { window.removeEventListener('keydown', k, true); window.removeEventListener('wheel', w) }
  }, [N, items, onClose, onSelect])
  const onMove = (e: React.MouseEvent) => { const r = box.current!.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
    if (Math.hypot(dx, dy) < r.width * 0.2) return
    const ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; setHover(Math.round(ang / step) % N) }
  const cur = items[hover]
  return <div role="dialog" aria-modal="true" aria-label="Roda de seções" onMouseMove={onMove} onClick={onClose}
    className={`nav-anim fixed inset-0 z-[60] grid place-items-center bg-black/70 backdrop-blur-sm ${shown ? 'opacity-100' : 'opacity-0'}`}>
    <div ref={box} onClick={e => e.stopPropagation()} className="relative nav-anim" style={{ width: 'min(88vmin, 600px)', aspectRatio: '1', transform: shown ? 'scale(1) rotate(0)' : 'scale(.8) rotate(-14deg)', opacity: shown ? 1 : 0 }}>
      <svg viewBox={`0 0 ${C * 2} ${C * 2}`} className="absolute inset-0 w-full h-full">
        <defs><linearGradient id="rm-on" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe9ff" /><stop offset="1" stopColor="#6fa8ff" /></linearGradient>
          <filter id="rm-glow"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <circle cx={C} cy={C} r={RO + 10} fill="none" stroke="rgba(159,211,255,.15)" strokeDasharray="2 8" />
        {items.map((it, i) => { const c = i * step, on = i === hover, cur = it.id === value
          return <path key={it.id} d={sector(c - step / 2 + 1.6, c + step / 2 - 1.6)} onMouseEnter={() => setHover(i)} onClick={() => { onSelect(it.id); onClose() }} className="nav-anim cursor-pointer"
            fill={on ? 'url(#rm-on)' : 'rgba(14,20,32,.94)'} stroke={cur ? '#c9a961' : on ? '#dff0ff' : 'rgba(159,211,255,.28)'} strokeWidth={cur ? 3 : 1.5} filter={on ? 'url(#rm-glow)' : undefined}
            style={{ transformOrigin: `${C}px ${C}px`, transform: on ? 'scale(1.045)' : 'scale(1)' }} /> })}
      </svg>
      {items.map((it, i) => { const [x, y] = pt((RO + RI) / 2, i * step), on = i === hover
        return <div key={it.id} className="nav-anim absolute pointer-events-none flex flex-col items-center gap-1 text-center" style={{ left: `${(x / (C * 2)) * 100}%`, top: `${(y / (C * 2)) * 100}%`, transform: `translate(-50%,-50%) scale(${on ? 1.18 : 1})`, color: on ? '#07101f' : '#9fb4d0', width: '22%' }}>
          <it.Icon size={on ? 38 : 30} /><span className="text-[11px] sm:text-xs font-semibold leading-tight">{it.label}</span><span className="text-[10px] opacity-60">{i + 1}</span></div> })}
      <div className="absolute inset-0 grid place-items-center pointer-events-none"><div className="text-center space-y-1 px-4" style={{ width: `${(RI * 1.5 / (C * 2)) * 100}%` }}>
        <cur.Icon size={52} className="mx-auto text-ice" /><div className="font-serif text-xl text-ice leading-tight">{cur.label}</div>
        <div className="text-[11px] text-slate-400">Clique ou Enter · Esc fecha</div></div></div>
    </div></div>
}
