import { useRef, useState } from 'react'
import { ExternalLink, Maximize2 } from 'lucide-react'
import { chapters } from '../data'
import WikiLink from './WikiLink'
type P = { done: Record<string, boolean> }
const W = 'https://hollowknight.wiki/w/'
const MAP = 'https://scripterswar.com/hollowknight/map'
// [nome, trecho do nome da região usado nos objetivos, página da wiki, verificada]
const regions: [string, string, string, boolean][] = [
  ['Encruzilhadas Esquecidas', 'Encruzilhadas', 'Forgotten_Crossroads', true], ['Caminho Verde', 'Caminho Verde', 'Greenpath', true],
  ['Cidade das Lágrimas', 'Cidade das Lágrimas', 'City_of_Tears', true], ['Pico de Cristal', 'Pico de Cristal', 'Crystal_Peak', true],
  ['Campos de Repouso', 'Campos de Repouso', 'Resting_Grounds', true], ['Hidrovias Reais', 'Hidrovias', 'Royal_Waterways', true],
  ['Bacia Antiga', 'Bacia Antiga', 'Ancient_Basin', true], ['Jardim da Rainha', 'Jardim da Rainha', 'Queen%27s_Gardens', true],
  ['Borda do Reino', 'Borda do Reino', 'Kingdom%27s_Edge', true], ['Abismo', 'Abismo', 'The_Abyss', true],
  ['Deepnest', 'Deepnest', 'Deepnest', true], ['Palácio Branco', 'Palácio Branco', 'White_Palace', true]]
export default function MapsView({ done }: P) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const all = chapters.flatMap(c => c.objectives)
  return <div className="space-y-4">
    <h2 className="font-serif text-lg text-gold">Mapas</h2>
    <a href={MAP} target="_blank" rel="noopener noreferrer" className="block p-4 rounded border border-ice/60 bg-panel">
      <div className="font-semibold text-ice inline-flex items-center gap-2">Mapa interativo completo <ExternalLink size={14} /></div>
      <p className="text-sm mt-1">Mapa com marcadores e checklist de 112% do site Scripter's War (de Samuel Magnan), gratuito e sem login. Abre em nova aba.</p>
      <p className="text-xs text-slate-400 mt-1">Site de terceiros: o progresso marcado lá é separado do progresso deste guia.</p></a>
    <div className="space-y-2">
      <div className="flex gap-2 text-sm">
        <button onClick={() => setOpen(o => !o)} className="px-3 py-1 rounded border border-ice/60 text-ice">{open ? 'Ocultar mapa' : 'Mostrar o mapa aqui'}</button>
        {open && <button onClick={() => box.current?.requestFullscreen?.()} className="px-3 py-1 rounded border border-line inline-flex items-center gap-1"><Maximize2 size={14} />Tela cheia</button>}
      </div>
      {open && <div ref={box} className="bg-void"><iframe src={MAP} title="Mapa interativo de Hollow Knight (Scripter's War)" loading="lazy" allow="fullscreen" referrerPolicy="no-referrer" className="w-full h-[75vh] rounded border border-line" /></div>}
      {open && <p className="text-xs text-slate-400">Se o quadro aparecer em branco ou com erro, o site não permite ser incorporado: use o cartão acima para abrir em nova aba.</p>}
    </div>
    <p className="text-xs text-slate-400">Este guia não reproduz os mapas oficiais nem desenha mapas próprios: use o mapa acima e as páginas de cada região na wiki.</p>
    <ul className="grid gap-2 sm:grid-cols-2">{regions.map(([name, key, page, v]) => {
      const objs = all.filter(o => o.region.includes(key)), n = objs.filter(o => done[o.id]).length
      return <li key={name} className="p-3 rounded border border-line bg-panel list-none text-sm space-y-1">
        <div className="font-semibold"><WikiLink link={{ url: W + page, verified: v }}>{name}</WikiLink></div>
        <p className="text-slate-400">Objetivos da rota: {n}/{objs.length}</p>
        <div className="h-1.5 bg-deep rounded"><div className="h-1.5 rounded bg-gold" style={{ width: `${objs.length ? (n / objs.length) * 100 : 0}%` }} /></div></li> })}</ul></div>
}
