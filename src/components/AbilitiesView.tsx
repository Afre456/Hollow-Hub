import { Check } from 'lucide-react'
import { abilities } from '../data/abilities'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
import { titleFromUrl } from '../services/wikiImage'
type P = { done: Record<string, boolean>; toggle: (id: string) => void }
const titles = { movimento: 'Habilidades de movimento', sonho: 'Ferrão dos Sonhos', feitico: 'Feitiços' } as const
export default function AbilitiesView({ done, toggle }: P) {
  return <div className="space-y-6">{(['movimento', 'sonho', 'feitico'] as const).map(k => { const items = abilities.filter(a => a.kind === k), n = items.filter(a => done[a.id]).length
    return <section key={k} className="space-y-2"><h2 className="font-serif text-lg text-gold">{titles[k]} <span className="text-xs text-slate-400">({n}/{items.length})</span></h2>
      <ul className="space-y-2">{items.map(a => <li key={a.id} className={`flex gap-3 p-3 rounded border list-none ${done[a.id] ? 'border-gold/40 bg-deep/60 opacity-80' : 'border-line bg-panel'}`}>
        <button aria-label={`Marcar ${a.name}`} aria-pressed={!!done[a.id]} onClick={() => toggle(a.id)} className={`mt-1 w-6 h-6 shrink-0 rounded border grid place-items-center ${done[a.id] ? 'bg-gold/80 border-gold pop' : 'border-ice/60'}`}>{done[a.id] && <Check size={16} className="text-void" />}</button>
        <GameImage local={localImages('a', a.id)} src={a.img ? 'http://cdn.wikimg.net/en/hkwiki/images/' + a.img : undefined} alt={a.name} href={a.page} wikiTitle={titleFromUrl(a.page)} />
        <div className="text-sm min-w-0 space-y-1"><div className="font-semibold"><WikiLink link={{ url: a.page, verified: a.verified !== false }}>{a.name}</WikiLink></div><p>{a.effect}</p>
          <p className="text-slate-400"><b>Local:</b> {a.where} · <b>Requisito:</b> {a.requirement}</p><p className="text-xs"><b>Quando:</b> {a.when}</p>{a.how && <p className="text-xs"><b>Como:</b> {a.how}</p>}<p className="text-xs"><b>Desbloqueia:</b> {a.unlocks}</p></div></li>)}</ul></section> })}</div>
}
