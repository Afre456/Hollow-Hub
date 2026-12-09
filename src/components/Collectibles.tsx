import { Check } from 'lucide-react'
import { maskShards, vesselFragments, paleOre, essence, notches, grubRewards, type Group } from '../data/collectibles'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
const B = 'http://cdn.wikimg.net/en/hkwiki/images/'
const thumb = (p: string) => B + 'thumb/' + p + '/200px-' + p.split('/').pop()
type P = { done: Record<string, boolean>; toggle: (id: string) => void }
type C = P & { counts: Record<string, number>; setCount: (id: string, n: number) => void }
const Box = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) =>
  <button aria-label={label} aria-pressed={on} onClick={onClick} className={`w-6 h-6 shrink-0 rounded border grid place-items-center ${on ? 'bg-gold/80 border-gold pop' : 'border-ice/60'}`}>{on && <Check size={16} className="text-void" />}</button>
const Bar = ({ n, t }: { n: number; t: number }) => <div className="h-2 bg-deep rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${t ? (n / t) * 100 : 0}%` }} /></div>

function GroupView({ g, done, toggle, extra }: P & { g: Group; extra?: (n: number) => string }) {
  const n = g.items.filter(i => done[i.id]).length
  return <section className="space-y-2">
    <h2 className="font-serif text-lg text-gold">{g.title}</h2>
    <div className="text-sm flex justify-between"><span>Encontrados: <b>{n}/{g.total}</b></span><span>{Math.floor(n / g.per)} {g.unit}{extra ? ` · ${extra(n)}` : ''}</span></div>
    <Bar n={n} t={g.total} />
    <ul className="space-y-2">{g.items.map(i => <li key={i.id} className={`flex gap-3 p-3 rounded border list-none ${done[i.id] ? 'border-gold/40 bg-deep/60 opacity-80' : 'border-line bg-panel'}`}>
      {(i.img || localImages('k', i.id).length > 0) && <GameImage local={localImages('k', i.id)} src={i.img ? B + i.img : undefined} fallback={i.img ? thumb(i.img) : undefined} alt={i.name} href={i.wiki?.url} />}
      <Box on={!!done[i.id]} label={`Marcar ${i.name}`} onClick={() => !(i.id === 'mask-grubfather' || i.id === 'ore-grubfather') && toggle(i.id)} />
      <div className="text-sm min-w-0"><div className="font-semibold"><WikiLink link={i.wiki}>{i.name}</WikiLink></div>
        <p className="text-slate-400"><b>Local:</b> {i.location} · <b>Requisito:</b> {i.requirement}</p>{i.note && <p className="text-xs text-gold">{i.note}</p>}</div></li>)}</ul></section>
}
const nail = (n: number) => `ferrão: ${n >= 6 ? 'Puro' : n >= 3 ? 'Enrolado (Coiled)' : n >= 1 ? 'Canalizado' : 'Afiado'} disponível`

export default function Collectibles({ done: raw, toggle, counts, setCount }: C) {
  const grubs = counts.grubs ?? 0
  const done: Record<string, boolean> = { ...raw, 'mask-grubfather': raw['mask-grubfather'] || grubs >= 5, 'ore-grubfather': raw['ore-grubfather'] || grubs >= 31 }
  const en = essence.filter(e => done[e.id]).length
  return <div className="space-y-6">
    <GroupView g={maskShards} done={done} toggle={toggle} />
    <GroupView g={vesselFragments} done={done} toggle={toggle} />
    <GroupView g={paleOre} done={done} toggle={toggle} extra={nail} />
    <GroupView g={notches} done={done} toggle={toggle} extra={n => `total disponível: ${3 + n}`} />
    <section className="space-y-2">
      <h2 className="font-serif text-lg text-gold">Larvas (Grubfather)</h2>
      <div className="flex items-center gap-3 text-sm"><button className="px-3 py-1 border border-line rounded" onClick={() => setCount('grubs', Math.max(0, grubs - 1))}>−</button>
        <span>Resgatadas: <b>{grubs}/46</b></span><button className="px-3 py-1 border border-line rounded" onClick={() => setCount('grubs', Math.min(46, grubs + 1))}>+</button></div>
      <Bar n={grubs} t={46} />
      <ul className="space-y-1 text-sm">{grubRewards.map(r => <li key={r.at} className={`list-none ${grubs >= r.at ? 'text-gold' : 'text-slate-400'}`}>{grubs >= r.at ? '✓' : '○'} {r.at} larvas: {r.reward}</li>)}</ul>
      <p className="text-xs text-slate-400">As recompensas dependem do total resgatado, não de quais larvas. Para os locais, use o Mapa do Colecionador (mostra as larvas pendentes nos mapas comprados) e a página <a className="text-ice underline" href="https://hollowknight.wiki/w/Grubs" target="_blank" rel="noopener noreferrer">Grubs</a> da wiki.</p>
    </section>
    <section className="space-y-2">
      <h2 className="font-serif text-lg text-gold">Essência (Vidente)</h2>
      <div className="text-sm">Metas: <b>{en}/{essence.length}</b></div><Bar n={en} t={essence.length} />
      <ul className="space-y-2">{essence.map(e => <li key={e.id} className="flex gap-3 p-3 rounded border border-line bg-panel list-none">
        <Box on={!!done[e.id]} label={`Marcar ${e.at} de essência`} onClick={() => toggle(e.id)} />
        <div className="text-sm"><b>{e.at}</b> de essência: {e.reward}{e.note && <span className="text-slate-400"> · {e.note}</span>}</div></li>)}</ul>
      <p className="text-xs text-slate-400">Fonte: wiki (Dream Nail) e quatro guias, todos concordando. Itens repetidos entram uma vez só.</p>
    </section></div>
}
