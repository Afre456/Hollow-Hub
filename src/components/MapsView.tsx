import { useRef } from 'react'
import { ExternalLink, Maximize2 } from 'lucide-react'
import { chapters } from '../data'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
type P = { done: Record<string, boolean> }
const W = 'https://hollowknight.wiki/w/'
const MAP = 'https://scripterswar.com/hollowknight/map'
// [nome, trecho do nome da região usado nos objetivos, página da wiki]
const regions: [string, string, string][] = [
  ['Encruzilhadas Esquecidas', 'Encruzilhadas', 'Forgotten_Crossroads'], ['Caminho Verde', 'Caminho Verde', 'Greenpath'], ['Cidade das Lágrimas', 'Cidade das Lágrimas', 'City_of_Tears'],
  ['Pico de Cristal', 'Pico de Cristal', 'Crystal_Peak'], ['Campos de Repouso', 'Campos de Repouso', 'Resting_Grounds'], ['Hidrovias Reais', 'Hidrovias', 'Royal_Waterways'],
  ['Bacia Antiga', 'Bacia Antiga', 'Ancient_Basin'], ['Fog Canyon', 'Fog Canyon', 'Fog_Canyon'], ['Jardim da Rainha', 'Jardim da Rainha', 'Queen%27s_Gardens'],
  ['Borda do Reino', 'Borda do Reino', 'Kingdom%27s_Edge'], ['Abismo', 'Abismo', 'The_Abyss'], ['Deepnest', 'Deepnest', 'Deepnest'], ['Palácio Branco', 'Palácio Branco', 'White_Palace']]
export default function MapsView({ done }: P) {
  const box = useRef<HTMLDivElement>(null)
  const all = chapters.flatMap(c => c.objectives)
  return <div className="space-y-4">
    <div ref={box} className="bg-void">
      <iframe src={MAP} title="Mapa interativo de Hollow Knight (Scripter's War)" allow="fullscreen" referrerPolicy="no-referrer" className="w-full h-[calc(100dvh-8.5rem)] rounded border border-line" />
    </div>
    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
      <button onClick={() => box.current?.requestFullscreen?.()} className="px-2 py-1 rounded border border-line inline-flex items-center gap-1 text-slate-200"><Maximize2 size={12} />Tela cheia</button>
      <a href={MAP} target="_blank" rel="noopener noreferrer" className="text-ice inline-flex items-center gap-1">Abrir em nova aba <ExternalLink size={12} /></a>
      <span>Mapa do Scripter's War (Samuel Magnan). Em branco? O site bloqueou a incorporação: use o link. O progresso marcado lá é separado.</span>
    </div>
    <h2 className="font-serif text-lg text-gold">Regiões</h2>
    <ul className="grid gap-2 sm:grid-cols-2">{regions.map(([name, key, page]) => {
      const objs = all.filter(o => o.region.includes(key)), n = objs.filter(o => done[o.id]).length
      return <li key={name} className="p-3 rounded border border-line bg-panel list-none text-sm flex gap-3">
        <GameImage local={localImages('r', page)} alt={name} href={W + page} wikiTitle={decodeURIComponent(page)} />
        <div className="min-w-0 flex-1 space-y-1"><div className="font-semibold"><WikiLink link={{ url: W + page, verified: true }}>{name}</WikiLink></div>
        <p className="text-slate-400">Objetivos da rota: {n}/{objs.length}</p>
        <div className="h-1.5 bg-deep rounded"><div className="h-1.5 rounded bg-gold" style={{ width: `${objs.length ? (n / objs.length) * 100 : 0}%` }} /></div></div></li> })}</ul>
  </div>
}
