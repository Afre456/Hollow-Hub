import { useState } from 'react'
import { Check } from 'lucide-react'
import { groups, effectiveDone, entryDone, sum, maxPct } from '../data/completion'
import { chapters } from '../data'
import WikiLink from './WikiLink'
type P = { done: Record<string, boolean>; counts: Record<string, number>; toggle: (id: string) => void }
export default function Completion112({ done, counts, toggle }: P) {
  const [onlyMissing, setOnlyMissing] = useState(false)
  const d = effectiveDone(done, counts)
  const base = groups.filter(g => !g.dlc), dlc = groups.filter(g => g.dlc)
  const total = sum(groups, d, counts), max = maxPct(groups)
  const order = chapters.flatMap(c => c.objectives.map(o => o.id))
  const rank = (any?: string[]) => Math.min(...(any ?? []).map(a => { const i = order.indexOf(a); return i < 0 ? 999 : i }), 999)
  const next = groups.flatMap(g => g.entries.map(en => ({ g, en }))).filter(x => !entryDone(x.en, d, counts)).sort((a, b) => rank(a.en.any) - rank(b.en.any)).slice(0, 8)
  return <div className="space-y-5">
    <section className="p-4 rounded border border-line bg-panel space-y-2">
      <div className="flex justify-between items-end"><span className="font-serif text-lg text-gold">Rumo ao 112%</span><span className="text-3xl font-serif text-ice">{total}%<span className="text-sm text-slate-400"> / {max}%</span></span></div>
      <div className="h-2 bg-deep rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${(total / max) * 100}%` }} /></div>
      <p className="text-sm">Base: <b>{sum(base, d, counts)}/{maxPct(base)}%</b> · Conteúdo extra gratuito: <b>{sum(dlc, d, counts)}/{maxPct(dlc)}%</b>{counts.saveCompletion !== undefined && <> · O jogo informa: <b>{counts.saveCompletion}%</b></>}</p>
      <p className="text-xs text-slate-400">A conquista Completion exige 100% e um final; Pure Completion exige 112%. Itens marcados em outras abas já contam aqui (a lista é a da wiki). Máscaras e receptáculos são calculados pelos fragmentos de Colecionáveis.</p>
      <div className="pt-1"><p className="text-sm font-semibold text-gold">Próximos passos sugeridos (na ordem da rota)</p>
        <ol className="text-sm list-decimal ml-5 space-y-0.5">{next.map(x => <li key={x.g.id + x.en.label}>{x.en.label} <span className="text-xs text-slate-400">· {x.g.title.replace(/ \(.*/, '')} · +{x.en.pct}%</span></li>)}</ol></div>
      <button onClick={() => setOnlyMissing(v => !v)} className={`text-xs px-2 py-1 rounded border ${onlyMissing ? 'bg-ice text-void border-ice' : 'border-line'}`}>Mostrar só o que falta</button>
    </section>
    {groups.map(g => { const es = g.entries.filter(en => !onlyMissing || !entryDone(en, d, counts)), got = sum([g], d, counts)
      if (!es.length) return null
      return <section key={g.id} className="space-y-2"><h2 className="font-serif text-lg text-gold">{g.title} <span className="text-xs text-slate-400">({got}/{maxPct([g])}%)</span></h2>
        <ul className="grid gap-2 sm:grid-cols-2">{es.map(en => { const on = entryDone(en, d, counts), id = en.any?.[0]
          return <li key={en.label} className={`flex items-center gap-3 p-2 rounded border list-none text-sm ${on ? 'border-gold/40 bg-deep/60' : 'border-line bg-panel'}`}>
            <button aria-label={`Marcar ${en.label}`} aria-pressed={on} disabled={!id} onClick={() => id && toggle(id)} className={`w-6 h-6 shrink-0 rounded border grid place-items-center ${on ? 'bg-gold/80 border-gold' : 'border-ice/60'} ${!id ? 'opacity-70' : ''}`}>{on && <Check size={16} className="text-void" />}</button>
            <span className="min-w-0 flex-1">{en.page ? <WikiLink link={{ url: 'https://hollowknight.wiki/w/' + en.page, verified: true }}>{en.label}</WikiLink> : en.label}</span>
            <span className="text-xs text-gold">+{en.pct}%</span></li> })}</ul></section> })}
  </div>
}
