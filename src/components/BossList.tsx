import { Check } from 'lucide-react'
import { bossGroups } from '../data/bosses'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
import { titleFromUrl } from '../services/wikiImage'
const T: Record<string, string> = { 'b-hornet1': 'Hornet_Protector', 'b-hornet2': 'Hornet_Sentinel', 'b-watchers': 'Watcher_Knights', 'b-uumuu': 'Uumuu', 'b-traitor': 'Traitor_Lord', 'b-hollow': 'The_Hollow_Knight', 'b-mantis': 'Mantis_Lords', 'b-flukemarm': 'Flukemarm', 'b-hive': 'Hive_Knight', 'b-mawlek': 'Brooding_Mawlek', 'b-falseknight': 'False_Knight', 'x-colosseum': 'Colosseum_of_Fools' }
const title = (id: string, name: string, page?: string) => T[id] ?? (/^[wdx]-/.test(id) ? name.replace(/ /g, '_') : titleFromUrl(page))
type P = { done: Record<string, boolean>; toggle: (id: string) => void }
export default function BossList({ done, toggle }: P) {
  const essence = bossGroups.flatMap(g => g.bosses).filter(b => b.essence && done[b.id]).reduce((s, b) => s + (b.essence ?? 0), 0)
  return <div className="space-y-6">
    <div className="p-3 rounded border border-line bg-panel text-sm">Essência dos sonhos derrotados: <b>{essence}</b> <span className="text-slate-400">(meta do Ferrão Despertado: 1800)</span></div>
    {bossGroups.map(g => { const n = g.bosses.filter(b => done[b.id]).length
      return <section key={g.id} className="space-y-2">
        <h2 className="font-serif text-lg text-gold">{g.title} <span className="text-xs text-slate-400">({n}/{g.bosses.length})</span></h2>
        {g.note && <p className="text-xs text-slate-400">{g.note}</p>}
        <ul className="space-y-2">{g.bosses.map(b => <li key={b.id} className={`flex gap-3 p-3 rounded border list-none ${done[b.id] ? 'border-gold/40 bg-deep/60 opacity-80' : 'border-line bg-panel'}`}>
          <button aria-label={`Marcar ${b.name} derrotado`} aria-pressed={!!done[b.id]} onClick={() => toggle(b.id)} className={`mt-1 w-6 h-6 shrink-0 rounded border grid place-items-center ${done[b.id] ? 'bg-gold/80 border-gold pop' : 'border-ice/60'}`}>{done[b.id] && <Check size={16} className="text-void" />}</button>
          <GameImage local={localImages('b', b.id)} alt={b.name} href={b.page} wikiTitle={title(b.id, b.name, b.page)} />
          <div className="text-sm min-w-0 space-y-1"><div className="font-semibold"><WikiLink link={b.page ? { url: b.page, verified: b.verified !== false } : undefined}>{b.name}</WikiLink>{b.extra && <span className="text-xs text-gold"> · {b.extra} (extra)</span>}</div>
            <p className="text-slate-400"><b>Região:</b> {b.region} · <b>Arena:</b> {b.arena}</p>
            <p><b>Requisito:</b> {b.requirement}</p><p><b>Recompensa:</b> {b.reward}</p>
            {b.tip && <p className="text-xs text-slate-400"><b>Dica:</b> {b.tip}</p>}</div></li>)}</ul></section> })}</div>
}
