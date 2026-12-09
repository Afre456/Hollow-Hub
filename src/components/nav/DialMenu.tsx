import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { NavItem, View } from './navItems'
const W = 400, H = 340, CX = 200, CY = 330, RO = 318, RI = 196
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180
const pt = (r: number, deg: number) => [CX + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))]
const sector = (a0: number, a1: number) => { const [x0, y0] = pt(RO, a0), [x1, y1] = pt(RO, a1), [x2, y2] = pt(RI, a1), [x3, y3] = pt(RI, a0)
  return `M${x0} ${y0} A${RO} ${RO} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${RI} ${RI} 0 0 0 ${x3} ${y3}Z` }
const mod = (n: number, m: number) => ((n % m) + m) % m
// Roda rotativa (celular): um semicírculo na base da tela; arraste para os lados (ou role) e a roda gira, trazendo a opção para o topo.
export default function DialMenu({ items, value, onChange, onClose }: { items: NavItem[]; value: View; onChange: (v: View) => void; onClose: () => void }) {
  const N = items.length, step = 360 / N
  const start = Math.max(0, items.findIndex(i => i.id === value))
  const [k, setK] = useState(start) // posição contínua: a roda pode girar sem limite
  const [shown, setShown] = useState(false)
  const kRef = useRef(k); kRef.current = k
  const drag = useRef<{ x: number; k: number; moved: boolean } | null>(null), acc = useRef(0)
  useEffect(() => { const t = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(t) }, [])
  const set = (n: number) => { if (n !== kRef.current) { kRef.current = n; setK(n); onChange(items[mod(n, N)].id); navigator.vibrate?.(8) } }
  const active = mod(k, N)
  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, k: kRef.current, moved: false }; (e.currentTarget as Element).setPointerCapture(e.pointerId) }
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const dx = d.x - e.clientX; if (Math.abs(dx) > 6) d.moved = true; if (d.moved) set(d.k + Math.round(dx / 46)) }
  const up = () => { window.setTimeout(() => { drag.current = null }, 0) }
  const wheel = (e: React.WheelEvent) => { acc.current += e.deltaY + e.deltaX; if (Math.abs(acc.current) > 40) { set(kRef.current + Math.sign(acc.current)); acc.current = 0 } }
  const cur = items[active]
  return <div role="dialog" aria-modal="true" aria-label="Roda de seções" className={`nav-anim fixed inset-0 z-[60] flex flex-col justify-end bg-black/60 backdrop-blur-[2px] ${shown ? 'opacity-100' : 'opacity-0'}`} onClick={onClose}>
    <div className="nav-anim relative w-full" style={{ transform: shown ? 'translateY(0)' : 'translateY(40%)' }} onClick={e => e.stopPropagation()}>
      <button aria-label="Fechar roda" onClick={onClose} className="absolute right-3 -top-12 p-2 rounded-full border border-line bg-panel"><X size={18} /></button>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} style={{ maxHeight: '58vh' }} preserveAspectRatio="xMidYMax meet">
        <defs><linearGradient id="dm-on" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe9ff" /><stop offset="1" stopColor="#6fa8ff" /></linearGradient></defs>
        <circle cx={CX} cy={CY} r={RO + 8} fill="rgba(7,10,18,.92)" stroke="rgba(159,211,255,.2)" />
        <g className="nav-anim" style={{ transformOrigin: `${CX}px ${CY}px`, transform: `rotate(${-k * step}deg)` }}>
          {items.map((it, i) => { const on = i === active
            return <g key={it.id} transform={`rotate(${i * step} ${CX} ${CY})`}>
              <path d={sector(-step / 2 + 1.4, step / 2 - 1.4)} fill={on ? 'url(#dm-on)' : `hsl(222 34% 14%)`} stroke={on ? '#dff0ff' : 'rgba(159,211,255,.22)'} strokeWidth={on ? 2 : 1} className="nav-anim"
                onClick={() => { if (!drag.current?.moved) { const diff = mod(i - active + N / 2, N) - N / 2; set(kRef.current + diff) } }} />
              <g className="nav-anim pointer-events-none" style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `rotate(${k * step - i * step}deg)` }}>
                <foreignObject x={CX - 40} y={CY - (RO + RI) / 2 - 30} width="80" height="60"><div className="flex flex-col items-center justify-center h-full" style={{ color: on ? '#07101f' : '#9fb4d0' }}>
                  <it.Icon size={on ? 26 : 20} /><span className="text-[9px] font-semibold text-center leading-tight mt-0.5">{it.label}</span></div></foreignObject></g></g> })}
        </g>
        <polygon points={`${CX - 9},${CY - RO - 16} ${CX + 9},${CY - RO - 16} ${CX},${CY - RO - 2}`} fill="#c9a961" />
        <foreignObject x={CX - 90} y={CY - RI + 24} width="180" height="110"><div className="flex flex-col items-center text-center text-ice"><cur.Icon size={34} /><div className="font-serif text-xl leading-tight mt-1">{cur.label}</div>
          <div className="text-[10px] text-slate-400 mt-1">Arraste para girar · toque fora para fechar</div></div></foreignObject>
      </svg></div></div>
}
