import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Upload, RotateCcw, Menu, X, Disc3 } from 'lucide-react'
import { chapters } from './data'
import { useProgress } from './hooks/useProgress'
import ObjectiveItem from './components/ObjectiveItem'
import Collectibles from './components/Collectibles'
import CharmBuilder from './components/CharmBuilder'
import NailAbilities from './components/NailAbilities'
import BossList from './components/BossList'
import MapsView from './components/MapsView'
import AbilitiesView from './components/AbilitiesView'
import Completion112 from './components/Completion112'
import SaveSync from './components/SaveSync'
import ScrollPicker from './components/nav/ScrollPicker'
import RadialMenu from './components/nav/RadialMenu'
import DialMenu from './components/nav/DialMenu'
import { navItems, type View } from './components/nav/navItems'
const FILTERS = ['todos', 'concluidos', 'pendentes', 'opcionais', 'obrigatorios', 'extras'] as const
type F = typeof FILTERS[number]
const PC = !!window.electronAPI
const NAV_ALL = navItems(PC)
const coarse = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : 0)
export default function App() {
  const { done, counts, merge, setCount, toggle, reset, exportJson, importJson } = useProgress()
  const [filter, setFilter] = useState<F>('todos')
  const [view, setView] = useState<View>('mapas')
  const [sel, setSel] = useState<View>('mapas') // seção destacada na lista (a tela troca após uma pausa)
  const [menu, setMenu] = useState(false)
  const [wheel, setWheel] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const all = useMemo(() => chapters.flatMap(c => c.objectives), [])
  const total = all.length, count = all.filter(o => done[o.id]).length
  const next = all.find(o => !done[o.id])
  const show = (o: typeof all[number]) => filter === 'todos' || (filter === 'concluidos' && done[o.id]) || (filter === 'pendentes' && !done[o.id]) ||
    (filter === 'opcionais' && o.kind === 'opcional') || (filter === 'obrigatorios' && o.kind === 'obrigatorio') || (filter === 'extras' && o.kind === 'extra')
  useEffect(() => { const t = setTimeout(() => setView(sel), 220); return () => clearTimeout(t) }, [sel])
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); else if (e.key === 'Tab' && !coarse() && !wheel && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); setWheel(true) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [wheel])
  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return
    try { await importJson(f) } catch { alert('Arquivo de progresso inválido.') }
    e.target.value = ''
  }
  const go = (v: View) => { setSel(v); setView(v); setMenu(false); setWheel(false); window.scrollTo({ top: 0 }) }
  // Gesto: deslizar para a direita a partir da borda esquerda abre o menu; deslizar para a esquerda fecha.
  const start = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const end = (e: React.TouchEvent, open: boolean) => {
    const s = touch.current; touch.current = null; if (!s) return
    const dx = e.changedTouches[0].clientX - s.x, dy = Math.abs(e.changedTouches[0].clientY - s.y)
    if (dy < 60 && ((open && dx > 40) || (!open && dx < -40))) setMenu(open)
  }
  return (
    <div className="min-h-dvh">
      <header className="fixed top-0 inset-x-0 z-20 h-14 flex items-center gap-3 px-3 bg-void/95 border-b border-line backdrop-blur">
        <button aria-label="Abrir abas" aria-expanded={menu} onClick={() => setMenu(true)} className="p-2 rounded border border-line bg-panel"><Menu size={18} /></button>
        <button aria-label="Abrir a roda de seções" title={coarse() ? 'Roda' : 'Roda (Tab)'} onClick={() => setWheel(true)} className="p-2 rounded border border-line bg-panel"><Disc3 size={18} /></button>
        <div className="font-serif text-xl text-ice">Hollow Hub</div>
        <div className="ml-auto text-xs text-slate-400 inline-flex items-center gap-1">{(() => { const c = NAV_ALL.find(n => n.id === view); return c ? <><c.Icon size={13} />{c.label}</> : null })()} · {pct(count, total)}%</div>
      </header>
      {/* faixa de borda para o gesto de abrir o menu (funciona também sobre o mapa) */}
      <div className="fixed left-0 top-14 bottom-0 w-4 z-30 md:hidden" onTouchStart={start} onTouchEnd={e => end(e, true)} />
      {menu && <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setMenu(false)} />}
      <aside aria-label="Menu" onTouchStart={start} onTouchEnd={e => end(e, false)}
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-deep border-r border-line p-4 flex flex-col gap-4 overflow-y-auto transition-transform duration-200 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between"><span className="font-serif text-xl text-ice">Hollow Hub</span><button aria-label="Fechar menu" onClick={() => setMenu(false)} className="p-1"><X size={18} /></button></div>
        <div className="space-y-1 text-sm"><div className="flex justify-between"><span>Progresso da rota</span><b>{pct(count, total)}%</b></div>
          <div className="h-2 bg-void rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${pct(count, total)}%` }} /></div><div className="text-xs text-slate-400">{count}/{total} objetivos</div></div>
        <ScrollPicker items={NAV_ALL} value={sel} onChange={setSel} onActivate={() => setMenu(false)} />
        <div className="mt-auto space-y-2 text-xs">
          <button onClick={exportJson} className="w-full px-2 py-2 border border-line rounded inline-flex gap-2 items-center"><Download size={14} />Exportar progresso</button>
          <button onClick={() => file.current?.click()} className="w-full px-2 py-2 border border-line rounded inline-flex gap-2 items-center"><Upload size={14} />Importar progresso</button>
          <button onClick={() => window.confirm('Apagar todo o progresso? Esta ação não pode ser desfeita.') && reset()} className="w-full px-2 py-2 border border-red-400/60 text-red-300 rounded inline-flex gap-2 items-center"><RotateCcw size={14} />Reiniciar progresso</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={onImport} />
        </div>
      </aside>
      <main className="max-w-5xl mx-auto px-3 pt-16 pb-6 space-y-4">
        {view === 'mapas' && <MapsView done={done} />}
        {view === 'jogo' && <SaveSync merge={merge} counts={counts} />}
        {view === 'completude' && <Completion112 done={done} counts={counts} toggle={toggle} />}
        {view === 'colecionaveis' && <Collectibles done={done} toggle={toggle} counts={counts} setCount={setCount} />}
        {view === 'amuletos' && <CharmBuilder done={done} toggle={toggle} counts={counts} />}
        {view === 'ferrao' && <NailAbilities done={done} toggle={toggle} />}
        {view === 'chefes' && <BossList done={done} toggle={toggle} />}
        {view === 'habilidades' && <AbilitiesView done={done} toggle={toggle} />}
        {view === 'rota' && <>
          <section className="p-4 rounded border border-line bg-panel space-y-2">
            <div className="flex justify-between text-sm"><span>Progresso geral: <b>{pct(count, total)}%</b></span><span>{count}/{total} objetivos</span></div>
            <div className="h-2 bg-deep rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${pct(count, total)}%` }} /></div>
            <p className="text-sm">Região atual: <b>{next?.region ?? 'Rota concluída'}</b></p>
            <p className="text-sm">Próximo: <b>{next?.name ?? '—'}</b></p>
            {next && <button onClick={() => document.getElementById(next.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="text-sm px-3 py-1 rounded border border-ice/60 text-ice">Continuar a rota</button>}
          </section>
          <div className="flex flex-wrap gap-2 text-xs">{FILTERS.map(f => <button key={f} onClick={() => setFilter(f)} className={`px-2 py-1 rounded border ${filter === f ? 'bg-ice text-void border-ice' : 'border-line'}`}>{f}</button>)}</div>
          {chapters.map(c => {
            const d = c.objectives.filter(o => done[o.id]).length, items = c.objectives.filter(show)
            return <section key={c.id} className="space-y-2">
              <h2 className="font-serif text-lg text-gold">{c.title} <span className="text-xs text-slate-400">({pct(d, c.objectives.length)}%)</span></h2>
              <ul className="space-y-2">{items.map(o => <div id={o.id} key={o.id}><ObjectiveItem o={o} done={!!done[o.id]} onToggle={() => toggle(o.id)} /></div>)}</ul>
              {!items.length && <p className="text-sm text-slate-400">Nenhum objetivo neste filtro.</p>}
            </section>
          })}
        </>}
      </main>
      {wheel && (coarse() ? <DialMenu items={NAV_ALL} value={sel} onChange={v => setSel(v)} onClose={() => setWheel(false)} /> : <RadialMenu items={NAV_ALL} value={sel} onSelect={go} onClose={() => setWheel(false)} />)}
    </div>)
}
