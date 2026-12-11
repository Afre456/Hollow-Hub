import { useEffect, useMemo, useState } from 'react'
import { Bug, BookOpen, Stamp, Crown, Egg, MapPin, Sparkles, Map as MapIcon, Key, Gem, ChevronRight, X, Search, Check, Circle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Report, Section } from '../services/saveReport'
import { playSfx } from '../services/sfx'
// Imagens próprias de cada categoria: coloque src/assets/jogo/<id>.webp (ids: grub, mask, vessel, notch, ore, journal, seal, idol, egg, rancid, maps, pins, charms, abilities, keys).
const custom = import.meta.glob('../assets/jogo/*.{webp,png,jpg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const customUrl = (id: string) => Object.entries(custom).find(([p]) => /([^/]+)\.\w+$/.exec(p)?.[1] === id)?.[1]
const BASE = import.meta.env.BASE_URL
// Enquanto não há imagem própria: usa imagens que o app já tem; sem nenhuma, um ícone.
const FALLBACK: Record<string, string> = { mask: 'img/054.webp', vessel: 'img/062.webp', notch: 'img/091.webp', ore: 'img/055.webp', maps: 'img/nav/mapas.webp', charms: 'img/nav/amuletos.webp', abilities: 'img/nav/habilidades.webp', keys: 'img/051.webp' }
const ICON: Record<string, LucideIcon> = { grub: Bug, mask: Gem, vessel: Gem, notch: Gem, ore: Gem, journal: BookOpen, seal: Stamp, idol: Crown, egg: Egg, rancid: Egg, maps: MapIcon, pins: MapPin, charms: Sparkles, abilities: Sparkles, keys: Key }
const SHORT: Record<string, string> = { maps: 'Mapas comprados', pins: 'Marcadores do mapa', abilities: 'Habilidades', journal: 'Diários', mask: 'Frag. de máscara', vessel: 'Frag. de receptáculo', notch: 'Entalhes', keys: 'Passagens e chaves' }

function TileArt({ id, compact }: { id: string; compact?: boolean }) {
  const list = useMemo(() => [customUrl(id), FALLBACK[id] ? BASE + FALLBACK[id] : undefined].filter(Boolean) as string[], [id])
  const [i, setI] = useState(0), Icon = ICON[id] ?? Sparkles
  // Posição absoluta: a imagem sempre cabe no quadrado (acima do texto, quando houver).
  return <div className={`absolute inset-0 flex items-center justify-center ${compact ? 'p-[10%]' : 'p-[5%] pb-[37%]'}`}>
    {list[i] ? <img src={list[i]} alt="" draggable={false} onError={() => setI(n => n + 1)} className="w-full h-full object-contain" /> : <Icon className="text-ice/70" size={compact ? 30 : 38} strokeWidth={1.4} />}</div>
}

function Sheet({ s, onClose }: { s: Section; onClose: () => void }) {
  const [q, setQ] = useState(''), [miss, setMiss] = useState(false)
  useEffect(() => { window.onBack = () => { onClose(); return true }; const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; window.addEventListener('keydown', h); return () => { window.onBack = undefined; window.removeEventListener('keydown', h) } }, [onClose])
  const rows = s.entries.filter(e => (!miss || !e.got) && (!q || (e.name + e.region + (e.scene ?? '')).toLowerCase().includes(q.toLowerCase())))
  const byRegion = rows.reduce<Record<string, typeof rows>>((m, r) => { (m[r.region || 'Geral'] ??= []).push(r); return m }, {})
  const pct = s.total ? Math.round((s.got / s.total) * 100) : 0
  return <div role="dialog" aria-modal="true" aria-label={s.title} onClick={onClose} className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
    <div onClick={e => e.stopPropagation()} className="sheet-in w-full sm:max-w-2xl max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-line bg-deep shadow-2xl">
      <div className="flex items-center gap-3 p-4 border-b border-line">
        <div className="w-14 h-14 shrink-0 rounded-2xl bg-black border border-line relative overflow-hidden"><TileArt id={s.id} compact /></div>
        <div className="flex-1 min-w-0"><h3 className="font-serif text-lg text-gold truncate">{s.title}</h3>
          <div className="text-xs text-slate-400">{s.got} de {s.total} · {pct}%</div>
          <div className="h-1.5 mt-1 rounded bg-void overflow-hidden"><div className="h-full bar-fill" style={{ width: `${pct}%` }} /></div></div>
        <button aria-label="Fechar detalhes" onClick={onClose} className="p-2 rounded-full border border-line bg-panel"><X size={18} /></button>
      </div>
      <div className="p-3 flex flex-wrap gap-2 items-center text-xs border-b border-line">
        <label className="relative flex-1 min-w-[9rem]"><Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar nome, sala ou região" className="w-full pl-8 pr-2 py-2 rounded-full bg-void border border-line" /></label>
        <button role="switch" aria-checked={miss} onClick={() => setMiss(v => !v)} className="inline-flex items-center gap-2 px-2 py-1"><span className={`sw ${miss ? 'sw-on' : ''}`}><i /></span>só o que falta</button>
      </div>
      <div className="overflow-y-auto p-4 space-y-4 text-sm">
        {s.note && <p className="text-xs text-slate-400">{s.note}</p>}
        {Object.entries(byRegion).sort(([a], [b]) => a.localeCompare(b)).map(([reg, es]) => <section key={reg}>
          <div className="flex items-center gap-2 mb-1"><h4 className="font-semibold">{reg}</h4><span className="text-xs text-slate-400">{es.filter(e => e.got).length}/{es.length}</span><span className="flex-1 h-px bg-gradient-to-r from-gold/40 to-transparent" /></div>
          <ul className="space-y-1">{es.map((e, i) => <li key={e.name + i} className={`flex items-start gap-2 rounded-lg px-2 py-1.5 ${e.got ? 'bg-gold/10 text-gold' : 'bg-panel/60 text-slate-400'}`}>
            {e.got ? <Check size={14} className="mt-0.5 shrink-0" /> : <Circle size={14} className="mt-0.5 shrink-0 opacity-50" />}
            <span className="min-w-0 text-xs">{e.name}{e.scene && <span className="text-slate-500"> · sala {e.scene}</span>}{e.note && <span className="block text-slate-500">{e.note}</span>}</span></li>)}</ul></section>)}
        {rows.length === 0 && <p className="text-xs text-slate-400">Nada neste filtro.</p>}
      </div>
    </div>
  </div>
}

// Grade de categorias: quadrado preto = imagem; tocar abre "Mais detalhes" logo abaixo.
export default function SaveSections({ rep }: { rep: Report }) {
  const [sel, setSel] = useState<string | null>(null), [open, setOpen] = useState<string | null>(null)
  const got = rep.sections.reduce((a, s) => a + s.got, 0), total = rep.sections.reduce((a, s) => a + s.total, 0)
  const cur = rep.sections.find(s => s.id === open)
  return <div className="space-y-3">
    <div className="flex items-end justify-between gap-3 flex-wrap"><div><h3 className="font-serif text-lg text-gold">O que o seu save registra</h3><p className="text-xs text-slate-400">Toque numa categoria para ver o progresso e abrir os detalhes.</p></div>
      <div className="text-xs text-slate-300 text-right"><b className="text-ice">{got}</b> de {total} itens<div className="w-32 h-1.5 mt-1 rounded bg-void overflow-hidden"><div className="h-full bar-fill" style={{ width: `${total ? (got / total) * 100 : 0}%` }} /></div></div></div>
    <div className="grid grid-cols-3 md:grid-cols-5 gap-2.5 md:gap-4 items-start">
      {rep.sections.map(s => { const on = sel === s.id, done = s.total > 0 && s.got >= s.total, pct = s.total ? (s.got / s.total) * 100 : 0
        return <div key={s.id} className={`tile ${on ? 'tile-sel' : ''} ${done ? 'tile-done' : ''}`}>
          <button aria-expanded={on} aria-label={`${s.title}: ${s.got} de ${s.total}`} onClick={() => { playSfx('tick'); setSel(on ? null : s.id) }} className="block w-full text-left">
            <div className="tile-art relative aspect-square rounded-[16px] bg-black overflow-hidden grid place-items-center">
              <TileArt id={s.id} />
              {done && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-gold text-void grid place-items-center"><Check size={12} strokeWidth={3} /></span>}
              <div className="absolute inset-x-0 bottom-0 px-1.5 pb-1.5 pt-6 bg-gradient-to-t from-black via-black/80 to-transparent">
                <div className="text-[10px] sm:text-xs font-semibold leading-tight text-slate-100 line-clamp-2">{SHORT[s.id] ?? s.title}</div>
                <div className="flex items-center gap-1.5 mt-0.5"><span className="text-[10px] sm:text-xs text-ice tabular-nums">{s.got}/{s.total}</span><span className="flex-1 h-1 rounded bg-white/15 overflow-hidden"><span className="block h-full bar-fill" style={{ width: `${pct}%` }} /></span></div>
              </div></div></button>
          <div className={`tile-more ${on ? 'open' : ''}`}><div><button tabIndex={on ? 0 : -1} onClick={() => { playSfx('open'); setOpen(s.id) }} className="pill">Mais detalhes<ChevronRight size={14} /></button></div></div>
        </div> })}
    </div>
    {rep.unmapped.length > 0 && <details className="text-xs text-slate-400"><summary className="cursor-pointer">Outros campos ativos no save ({rep.unmapped.length})</summary><p className="break-words mt-1">{rep.unmapped.join(', ')}</p></details>}
    {cur && <Sheet s={cur} onClose={() => { playSfx('close'); setOpen(null) }} />}
  </div>
}
