import { useMemo, useRef, useState } from 'react'
import { Download, Upload, RotateCcw, Compass, Gem, Sparkles, Sword, Skull, Map as MapIcon, Wand2 } from 'lucide-react'
import { chapters } from './data'
import { useProgress } from './hooks/useProgress'
import ObjectiveItem from './components/ObjectiveItem'
import Collectibles from './components/Collectibles'
import CharmBuilder from './components/CharmBuilder'
import NailAbilities from './components/NailAbilities'
import BossList from './components/BossList'
import MapsView from './components/MapsView'
import AbilitiesView from './components/AbilitiesView'
const FILTERS = ['todos', 'concluidos', 'pendentes', 'opcionais', 'obrigatorios'] as const
type F = typeof FILTERS[number]
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : 0)
export default function App() {
  const { done, counts, setCount, toggle, reset, exportJson, importJson } = useProgress()
  const [filter, setFilter] = useState<F>('todos')
  const file = useRef<HTMLInputElement>(null)
  const [view, setView] = useState<'rota' | 'colecionaveis' | 'amuletos' | 'ferrao' | 'chefes' | 'mapas' | 'habilidades'>('rota')
  const all = useMemo(() => chapters.flatMap(c => c.objectives), [])
  const total = all.length, count = all.filter(o => done[o.id]).length
  const next = all.find(o => !done[o.id])
  const show = (o: typeof all[number]) => filter === 'todos' || (filter === 'concluidos' && done[o.id]) || (filter === 'pendentes' && !done[o.id]) ||
    (filter === 'opcionais' && o.kind === 'opcional') || (filter === 'obrigatorios' && o.kind === 'obrigatorio')
  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return
    try { await importJson(f) } catch { alert('Arquivo de progresso inválido.') }
    e.target.value = ''
  }
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <header className="text-center space-y-2 pt-4">
        <h1 className="font-serif text-3xl sm:text-5xl text-ice">Hollow Hub</h1>
        <p className="font-serif text-sm sm:text-lg text-gold">Hollow Knight — Jornada até a Radiância</p>
        <div className="orn" />
        <p className="text-sm text-slate-400">Guia de progressão e checklist. Fonte principal: hollowknight.wiki</p>
      </header>
      <div className="md:flex md:gap-6 space-y-4 md:space-y-0">
      <nav aria-label="Seções" className="flex md:flex-col gap-2 text-sm overflow-x-auto md:overflow-visible md:w-44 md:shrink-0 md:sticky md:top-4 md:self-start">
        {([['rota', 'Rota principal', Compass], ['colecionaveis', 'Colecionáveis', Gem], ['amuletos', 'Amuletos', Sparkles], ['ferrao', 'Ferrão', Sword], ['chefes', 'Chefes', Skull], ['mapas', 'Mapas', MapIcon], ['habilidades', 'Habilidades', Wand2]] as const).map(([k, l, Icon]) => <button key={k} onClick={() => setView(k)} className={`px-3 py-2 rounded border whitespace-nowrap inline-flex items-center gap-2 text-left ${view === k ? 'bg-ice text-void border-ice' : 'border-line bg-panel'}`}><Icon size={14} />{l}</button>)}
      </nav>
      <div className="flex-1 min-w-0 space-y-4">
      <section className="p-4 rounded border border-line bg-panel space-y-2">
        <div className="flex justify-between text-sm"><span>Progresso geral: <b>{pct(count, total)}%</b></span><span>{count}/{total} objetivos</span></div>
        <div className="h-2 bg-deep rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${pct(count, total)}%` }} /></div>
        <p className="text-sm">Região atual: <b>{next?.region ?? 'Concluído (neste capítulo)'}</b></p>
        <p className="text-sm flex items-center gap-2"><Compass size={14} className="text-gold" />Próximo: <b>{next?.name ?? '—'}</b></p>
        {next && <button onClick={() => { setView('rota'); setTimeout(() => document.getElementById(next.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60) }} className="text-sm px-3 py-1 rounded border border-ice/60 text-ice">Continuar a rota</button>}
      </section>
      {view === 'habilidades' && <AbilitiesView done={done} toggle={toggle} />}
      {view === 'mapas' && <MapsView done={done} />}
      {view === 'chefes' && <BossList done={done} toggle={toggle} />}
      {view === 'ferrao' && <NailAbilities done={done} toggle={toggle} />}
      {view === 'amuletos' && <CharmBuilder done={done} toggle={toggle} />}
      {view === 'colecionaveis' && <Collectibles done={done} toggle={toggle} counts={counts} setCount={setCount} />}
      <div className="flex flex-wrap gap-2 text-xs">
        {view === 'rota' && FILTERS.map(f => <button key={f} onClick={() => setFilter(f)} className={`px-2 py-1 rounded border ${filter === f ? 'bg-ice text-void border-ice' : 'border-line'}`}>{f}</button>)}
        <span className="flex-1" />
        <button onClick={exportJson} className="px-2 py-1 border border-line rounded inline-flex gap-1 items-center"><Download size={12} />Exportar</button>
        <button onClick={() => file.current?.click()} className="px-2 py-1 border border-line rounded inline-flex gap-1 items-center"><Upload size={12} />Importar</button>
        <button onClick={() => window.confirm('Apagar todo o progresso? Esta ação não pode ser desfeita.') && reset()} className="px-2 py-1 border border-red-400/60 text-red-300 rounded inline-flex gap-1 items-center"><RotateCcw size={12} />Reiniciar</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={onImport} />
      </div>
      {view === 'rota' && chapters.map(c => {
        const d = c.objectives.filter(o => done[o.id]).length, items = c.objectives.filter(show)
        return (
          <section key={c.id} className="space-y-2">
            <h2 className="font-serif text-lg text-gold">{c.title} <span className="text-xs text-slate-400">({pct(d, c.objectives.length)}%)</span></h2>
            <ul className="space-y-2">{items.map(o => <div id={o.id} key={o.id}><ObjectiveItem o={o} done={!!done[o.id]} onToggle={() => toggle(o.id)} /></div>)}</ul>
            {!items.length && <p className="text-sm text-slate-400">Nenhum objetivo neste filtro.</p>}
          </section>)
      })}
      </div></div>
    </div>)
}
