import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Upload, RotateCcw, Menu, X, Disc3, Volume2, VolumeX } from 'lucide-react'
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
import GameLink from './components/GameLink'
import ScrollPicker from './components/nav/ScrollPicker'
import RadialMenu from './components/nav/RadialMenu'
import DialMenu from './components/nav/DialMenu'
import { navItems, type View } from './components/nav/navItems'
import Ambient from './components/Ambient'
import SoundPanel from './components/SoundPanel'
import { playSfx } from './services/sfx'
import { burst } from './services/fx'
import { setUI, useUI } from './services/uiSettings'
const FILTERS = ['todos', 'concluidos', 'pendentes', 'opcionais', 'obrigatorios', 'extras'] as const
type F = typeof FILTERS[number]
const BASE = import.meta.env.BASE_URL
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
  const ui = useUI()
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
  // Sons e efeitos: troca de tela, menu/roda, marcar/desmarcar (qualquer botão com aria-pressed) e marcos de progresso.
  const prev = useRef({ view, sel, menu, wheel })
  useEffect(() => { const p = prev.current
    if (p.view !== view) playSfx('tab'); if (p.sel !== sel) playSfx('tick')
    if (p.menu !== menu) playSfx(menu ? 'open' : 'close'); if (p.wheel !== wheel) playSfx(wheel ? 'open' : 'close')
    prev.current = { view, sel, menu, wheel } }, [view, sel, menu, wheel])
  useEffect(() => { const h = (e: MouseEvent) => { const b = (e.target as Element | null)?.closest?.('button[aria-pressed]') as HTMLButtonElement | null
      if (!b || b.disabled) return
      const was = b.getAttribute('aria-pressed') === 'true', r = b.getBoundingClientRect()
      playSfx(was ? 'uncheck' : 'check'); if (!was) burst(r.left + r.width / 2, r.top + r.height / 2) }
    document.addEventListener('click', h, true); return () => document.removeEventListener('click', h, true) }, [])
  const doneChapters = chapters.filter(c => c.objectives.every(o => done[o.id])).length
  const marks = useRef({ p: pct(count, total), c: doneChapters })
  useEffect(() => { const m = marks.current, p = pct(count, total)
    if ((p > m.p && [25, 50, 75, 100].some(x => m.p < x && p >= x)) || doneChapters > m.c) playSfx('milestone')
    marks.current = { p, c: doneChapters } }, [count, total, doneChapters])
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
      <Ambient />
      <header className="app-header fixed top-0 inset-x-0 z-20 h-14 flex items-center gap-2 px-3">
        <button aria-label="Abrir abas" aria-expanded={menu} onClick={() => setMenu(true)} className="p-2 rounded border border-line bg-panel"><Menu size={18} /></button>
        <button aria-label="Abrir a roda de seções" title={coarse() ? 'Roda' : 'Roda (Tab)'} onClick={() => setWheel(true)} className="p-2 rounded border border-line bg-panel"><Disc3 size={18} /></button>
        <img src={`${BASE}icon.png`} alt="" width={30} height={30} className="w-[30px] h-[30px] rounded-lg ring-1 ring-white/10 shrink-0" />
        <div className="title-gl font-serif text-xl hidden min-[430px]:block">Hollow Hub</div>
        <div className="ml-auto text-xs text-mist inline-flex items-center gap-1 min-w-0 truncate">{(() => { const c = NAV_ALL.find(n => n.id === view); return c ? <><c.Icon size={20} />{c.label}</> : null })()} · {pct(count, total)}%</div>
        <button aria-label={ui.sound ? 'Desligar sons' : 'Ligar sons'} title={ui.sound ? 'Som ligado' : 'Som desligado'} onClick={() => setUI({ sound: !ui.sound })} className="p-2 rounded border border-line bg-panel text-mist hover:text-ice transition-colors">{ui.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
      </header>
      {/* faixa de borda para o gesto de abrir o menu (funciona também sobre o mapa) */}
      <div className="fixed left-0 top-14 bottom-0 w-4 z-30 md:hidden" onTouchStart={start} onTouchEnd={e => end(e, true)} />
      {menu && <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setMenu(false)} />}
      <aside aria-label="Menu" onTouchStart={start} onTouchEnd={e => end(e, false)}
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-deep border-r border-line p-4 flex flex-col gap-4 overflow-y-auto transition-transform duration-200 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="relative -mx-4 -mt-4 h-36 overflow-hidden shrink-0">
          <img src={`${BASE}img/capa.webp`} alt="" className="absolute inset-0 w-full h-full object-cover opacity-55 scale-110 blur-[2px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/50 to-transparent" />
          <button aria-label="Fechar menu" onClick={() => setMenu(false)} className="absolute top-2 right-2 p-1.5 rounded bg-black/40"><X size={18} /></button>
          <div className="absolute bottom-3 left-4 flex items-center gap-3"><img src={`${BASE}icon.png`} alt="" width={48} height={48} className="w-12 h-12 rounded-xl ring-1 ring-white/15 shadow-lg" /><div><div className="title-gl font-serif text-2xl leading-none">Hollow Hub</div><div className="text-[10px] text-mist tracking-[.25em] uppercase mt-1.5">Guia de Hallownest</div></div></div>
        </div>
        <div className="space-y-1 text-sm"><div className="flex justify-between"><span>Progresso da rota</span><b>{pct(count, total)}%</b></div>
          <div className="h-2 bg-void rounded"><div className="h-2 rounded bar-fill transition-all" style={{ width: `${pct(count, total)}%` }} /></div><div className="text-xs text-slate-400">{count}/{total} objetivos</div></div>
        <ScrollPicker items={NAV_ALL} value={sel} onChange={setSel} onActivate={() => setMenu(false)} />
        <div className="mt-auto space-y-2 text-xs">
          <SoundPanel />
          <div className="orn my-1" />
          <button onClick={exportJson} className="w-full px-2 py-2 border border-line rounded inline-flex gap-2 items-center"><Download size={14} />Exportar progresso</button>
          <button onClick={() => file.current?.click()} className="w-full px-2 py-2 border border-line rounded inline-flex gap-2 items-center"><Upload size={14} />Importar progresso</button>
          <button onClick={() => window.confirm('Apagar todo o progresso? Esta ação não pode ser desfeita.') && reset()} className="w-full px-2 py-2 border border-red-400/60 text-red-300 rounded inline-flex gap-2 items-center"><RotateCcw size={14} />Reiniciar progresso</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={onImport} />
        </div>
      </aside>
      <main key={view} className="view-in relative z-10 max-w-5xl mx-auto px-3 pt-16 pb-6 space-y-4">
        {view === 'mapas' && <MapsView done={done} />}
        {view === 'jogo' && <GameLink merge={merge} counts={counts} onOpenMap={() => go('mapas')} />}
        {view === 'completude' && <Completion112 done={done} counts={counts} toggle={toggle} />}
        {view === 'colecionaveis' && <Collectibles done={done} toggle={toggle} counts={counts} setCount={setCount} />}
        {view === 'amuletos' && <CharmBuilder done={done} toggle={toggle} counts={counts} />}
        {view === 'ferrao' && <NailAbilities done={done} toggle={toggle} />}
        {view === 'chefes' && <BossList done={done} toggle={toggle} />}
        {view === 'habilidades' && <AbilitiesView done={done} toggle={toggle} />}
        {view === 'rota' && <>
          <section className="p-4 rounded border border-line bg-panel space-y-2">
            <div className="flex justify-between text-sm"><span>Progresso geral: <b>{pct(count, total)}%</b></span><span>{count}/{total} objetivos</span></div>
            <div className="h-2 bg-deep rounded"><div className="h-2 rounded bar-fill transition-all" style={{ width: `${pct(count, total)}%` }} /></div>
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
