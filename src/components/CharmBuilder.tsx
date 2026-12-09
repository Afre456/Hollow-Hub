import { useState } from 'react'
import { charms, exclusive, presets } from '../data/charms'
import WikiLink from './WikiLink'
import PlaceText from './PlaceText'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
type P = { done: Record<string, boolean>; toggle: (id: string) => void; counts?: Record<string, number> }
export default function CharmBuilder({ done, toggle, counts = {} }: P) {
  const [msg, setMsg] = useState('')
  const cap = 3 + Math.max([1, 2, 3, 4, 5, 6, 7, 8].filter(n => done[`notch-${n}`]).length, counts.saveNotches ?? 0)
  const eq = charms.filter(c => done[`eq:${c.id}`]), used = eq.reduce((s, c) => s + c.cost, 0)
  const conflict = (id: string) => exclusive.find(g => g.includes(id))?.find(o => o !== id && done[`eq:${o}`])
  const equip = (id: string) => {
    const c = charms.find(x => x.id === id)!
    if (done[`eq:${id}`]) { toggle(`eq:${id}`); setMsg(''); return }
    if (!done[`own:${id}`]) return setMsg(`Marque "${c.name}" como possuído antes de equipar.`)
    if (conflict(id)) return setMsg(`${c.name} não pode ser equipado junto com ${charms.find(x => x.id === conflict(id))!.name}.`)
    if (used + c.cost > cap) return setMsg(`Combinação inválida: ${c.name} custa ${c.cost} e só restam ${cap - used} entalhe(s).`)
    toggle(`eq:${id}`); setMsg('')
  }
  const apply = (ids: string[]) => {
    eq.forEach(c => toggle(`eq:${c.id}`))
    let u = 0; const miss: string[] = []; const put: string[] = []
    ids.forEach(id => { const c = charms.find(x => x.id === id)!
      if (!done[`own:${id}`] || u + c.cost > cap) miss.push(c.name); else { u += c.cost; put.push(id) } })
    put.forEach(id => toggle(`eq:${id}`))
    setMsg(miss.length ? `Não equipados (sem o amuleto ou sem entalhes): ${miss.join(', ')}.` : 'Combinação aplicada.')
  }
  return <div className="space-y-4">
    <h2 className="font-serif text-lg text-gold">Amuletos e simulador</h2>
    <div className="p-3 rounded border border-line bg-panel text-sm space-y-2">
      <div>Entalhes: <b className={used > cap ? 'text-red-300' : ''}>{used}/{cap}</b> <span className="text-slate-400">(3 iniciais + {cap - 3} das marcações em Colecionáveis)</span></div>
      <div className="h-2 bg-deep rounded"><div className="h-2 rounded bg-gold transition-all" style={{ width: `${Math.min(100, (used / cap) * 100)}%` }} /></div>
      <div className="flex flex-wrap gap-2">{presets.map(p => <button key={p.name} onClick={() => apply(p.ids)} className="px-2 py-1 text-xs border border-ice/60 text-ice rounded">{p.name}</button>)}
        <button onClick={() => { eq.forEach(c => toggle(`eq:${c.id}`)); setMsg('') }} className="px-2 py-1 text-xs border border-line rounded">Limpar</button></div>
      {msg && <p className="text-gold text-xs">{msg}</p>}
      <p className="text-xs text-slate-400">As combinações são sugestões do guia, montadas a partir dos efeitos descritos na wiki; só equipam o que você possui e que cabe nos entalhes.</p>
    </div>
    <ul className="space-y-2">{charms.map(c => <li key={c.id} className={`flex gap-3 p-3 rounded border list-none ${done[`eq:${c.id}`] ? 'border-gold bg-deep' : 'border-line bg-panel'}`}>
      <GameImage local={localImages('c', c.id)} src={c.img} alt={c.name} href={c.page} />
      <div className="text-sm min-w-0 space-y-1 flex-1">
        <div className="font-semibold"><WikiLink link={{ url: c.page, verified: true }}>{c.name}</WikiLink> <span className="text-gold text-xs">· {c.cost} entalhe(s){c.extra ? ' · extra' : ''}</span></div>
        <p>{c.effect}</p>
        <p className="text-slate-400 text-xs"><b>Local:</b> <PlaceText text={c.location} />{c.price ? ` · Preço: ${c.price} Geo` : ''} · <b>Requisito:</b> {c.requirement}</p>
        <div className="flex gap-3 text-xs pt-1">
          <label className="flex items-center gap-1"><input type="checkbox" checked={!!done[`own:${c.id}`]} onChange={() => { if (done[`own:${c.id}`] && done[`eq:${c.id}`]) toggle(`eq:${c.id}`); toggle(`own:${c.id}`) }} />Possuo</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={!!done[`eq:${c.id}`]} onChange={() => equip(c.id)} />Equipado</label></div></div></li>)}</ul></div>
}
