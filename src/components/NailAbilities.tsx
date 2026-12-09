import { Check } from 'lucide-react'
import { nailArts, nailUpgrades, type NailItem } from '../data/nail'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
import { titleFromUrl } from '../services/wikiImage'
type P = { done: Record<string, boolean>; toggle: (id: string) => void }
const List = ({ title, items, done, toggle }: P & { title: string; items: NailItem[] }) => {
  const n = items.filter(i => done[i.id]).length
  return <section className="space-y-2"><h2 className="font-serif text-lg text-gold">{title} <span className="text-xs text-slate-400">({n}/{items.length})</span></h2>
    <ul className="space-y-2">{items.map(i => <li key={i.id} className={`flex gap-3 p-3 rounded border list-none ${done[i.id] ? 'border-gold/40 bg-deep/60 opacity-80' : 'border-line bg-panel'}`}>
      <button aria-label={`Marcar ${i.name}`} aria-pressed={!!done[i.id]} onClick={() => toggle(i.id)} className={`mt-1 w-6 h-6 shrink-0 rounded border grid place-items-center ${done[i.id] ? 'bg-gold/80 border-gold pop' : 'border-ice/60'}`}>{done[i.id] && <Check size={16} className="text-void" />}</button>
      <GameImage local={localImages('n', i.id)} alt={i.name} href={i.page} wikiTitle={titleFromUrl(i.page)} />
      <div className="text-sm min-w-0"><div className="font-semibold"><WikiLink link={{ url: i.page, verified: true }}>{i.name}</WikiLink></div><p>{i.effect}</p>
        <p className="text-slate-400"><b>Local:</b> {i.where} · <b>Requisito:</b> {i.requirement}</p>{i.note && <p className="text-xs text-gold">{i.note}</p>}</div></li>)}</ul></section>
}
export default function NailAbilities(p: P) {
  return <div className="space-y-6"><List title="Artes do Ferrão" items={nailArts} {...p} /><List title="Melhorias do ferrão" items={nailUpgrades} {...p} /></div>
}
