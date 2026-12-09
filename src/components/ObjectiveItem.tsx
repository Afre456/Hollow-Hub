import { Check } from 'lucide-react'
import type { Objective } from '../types'
import WikiLink from './WikiLink'
import PlaceText from './PlaceText'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
import { titleFromUrl } from '../services/wikiImage'
const tag = { obrigatorio: 'Obrigatório', opcional: 'Opcional', recomendado: 'Recomendado', extra: 'Conteúdo extra (DLC gratuito)' }
export default function ObjectiveItem({ o, done, onToggle }: { o: Objective; done: boolean; onToggle: () => void }) {
  return (
    <li className={`flex gap-3 p-3 rounded border list-none ${done ? 'border-gold/40 bg-deep/60 opacity-80' : 'border-line bg-panel'}`}>
      <button aria-label={`Marcar ${o.name}`} aria-pressed={done} onClick={onToggle}
        className={`mt-1 w-6 h-6 shrink-0 rounded border grid place-items-center ${done ? 'bg-gold/80 border-gold pop' : 'border-ice/60'}`}>{done && <Check size={16} className="text-void" />}</button>
      <GameImage local={localImages('o', o.id)} src={o.image?.src} fallback={o.image?.fallback} alt={o.image?.alt ?? o.name} href={o.wiki?.url} wikiTitle={titleFromUrl(o.wiki?.url)} />
      <div className="min-w-0 text-sm space-y-1">
        <div className={`font-semibold ${done ? 'line-through' : ''}`}><WikiLink link={o.wiki}>{o.name}</WikiLink></div>
        <p>{o.description}</p>
        <p className="text-slate-400"><b>Região:</b> <PlaceText text={o.region} /> · <b>Requisito:</b> {o.prerequisites} · <b>Recompensa:</b> {o.reward}</p>
        <p className="text-xs"><span className="text-gold">{tag[o.kind]}</span>{o.note && <span className="text-slate-400"> · {o.note}</span>}</p>
      </div>
    </li>)
}
