import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, Maximize2, RefreshCw, Download } from 'lucide-react'
import { chapters } from '../data'
import WikiLink from './WikiLink'
import GameImage from './GameImage'
import { localImages } from '../services/localImage'
import { useSavesApi } from '../services/savesApi'
import { benchForMap, lastBenchFromSave, setLastBench, useLastBench } from '../services/lastBench'
type P = { done: Record<string, boolean> }
const W = 'https://hollowknight.wiki/w/'
const MAP = 'https://scripterswar.com/hollowknight/map'
const LOCAL_MAP = `${import.meta.env.BASE_URL}map/index.html`
// [nome, trecho do nome da região usado nos objetivos, página da wiki]
const regions: [string, string, string][] = [
  ['Encruzilhadas Esquecidas', 'Encruzilhadas', 'Forgotten_Crossroads'], ['Caminho Verde', 'Caminho Verde', 'Greenpath'], ['Cidade das Lágrimas', 'Cidade das Lágrimas', 'City_of_Tears'],
  ['Pico de Cristal', 'Pico de Cristal', 'Crystal_Peak'], ['Campos de Repouso', 'Campos de Repouso', 'Resting_Grounds'], ['Hidrovias Reais', 'Hidrovias', 'Royal_Waterways'],
  ['Bacia Antiga', 'Bacia Antiga', 'Ancient_Basin'], ['Fog Canyon', 'Fog Canyon', 'Fog_Canyon'], ['Jardim da Rainha', 'Jardim da Rainha', 'Queen%27s_Gardens'],
  ['Borda do Reino', 'Borda do Reino', 'Kingdom%27s_Edge'], ['Abismo', 'Abismo', 'The_Abyss'], ['Deepnest', 'Deepnest', 'Deepnest'], ['Palácio Branco', 'Palácio Branco', 'White_Palace']]
export default function MapsView({ done }: P) {
  const box = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null), ready = useRef(false)
  const all = chapters.flatMap(c => c.objectives)
  const saves = useSavesApi(), tiles = window.electronAPI?.map
  const lb = useLastBench(), [msg, setMsg] = useState(''), [err, setErr] = useState(false)
  const [tl, setTl] = useState<{ cached: number; total: number } | null>(null), [prog, setProg] = useState<{ done: number; total: number } | null>(null)
  const send = useCallback(async () => {
    if (!saves?.raw || !ready.current) return
    const slot = Number(localStorage.getItem('hk-save-slot')) || 1
    const r = await saves.raw(slot)
    if (!r.ok || !r.buffer) { setErr(true); setMsg('Save não enviado ao mapa: ' + (r.error ?? 'não encontrado')); return }
    frame.current?.contentWindow?.postMessage({ type: 'hk-save', buffer: r.buffer }, '*')
    const rd = await saves.read(slot); if (rd.ok) setLastBench(lastBenchFromSave(rd.playerData))   // último banco (marcador no mapa)
  }, [saves])
  const postBench = useCallback(() => {
    if (!ready.current) return
    const w = frame.current?.contentWindow; w?.postMessage({ type: 'hk-lastbench', bench: benchForMap(lb) }, '*')
    if (sessionStorage.getItem('hh-focus-bench')) { sessionStorage.removeItem('hh-focus-bench'); w?.postMessage({ type: 'hk-lastbench-focus' }, '*') }
  }, [lb])
  useEffect(() => { postBench() }, [postBench])
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data) return
      if (e.data.type === 'hk-map-ready') { ready.current = true; postBench(); void send() }
      if (e.data.type === 'hk-map-status') { setErr(!!e.data.error); setMsg(String(e.data.text)) }
    }
    window.addEventListener('message', on); return () => { window.removeEventListener('message', on); ready.current = false }
  }, [send, postBench])
  useEffect(() => { if (saves?.raw) saves.watch(() => { void send() }) }, [saves, send])
  useEffect(() => { void tiles?.status().then(setTl); return tiles?.onProgress(p => setProg(p)) }, [tiles])
  const dl = async (lv: number) => { if (!tiles) return; setProg({ done: 0, total: 1 }); const r = await tiles.download(lv); setProg(null); setTl(await tiles.status()); setErr(!r.ok); setMsg(r.ok ? 'Mapa offline baixado.' : r.error ?? `Download incompleto (${r.failed ?? 0} falhas): verifique a internet e tente de novo.`) }
  return <div className="space-y-4">
    <div ref={box} className="bg-void">
      <iframe ref={frame} src={LOCAL_MAP} title="Mapa interativo de Hollow Knight" allow="fullscreen" className="w-full h-[calc(100dvh-8.5rem)] rounded border border-line" />
    </div>
    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
      <button onClick={() => box.current?.requestFullscreen?.()} className="px-2 py-1 rounded border border-line inline-flex items-center gap-1 text-slate-200"><Maximize2 size={12} />Tela cheia</button>
      {benchForMap(lb) && <button onClick={() => frame.current?.contentWindow?.postMessage({ type: 'hk-lastbench-focus' }, '*')} className="px-2 py-1 rounded border border-line inline-flex items-center gap-1 text-slate-200"><img src={`${import.meta.env.BASE_URL}img/ultimo-banco.webp`} alt="" width={14} height={14} />Ir ao último banco</button>}
      {saves?.raw && <button onClick={() => void send()} className="px-2 py-1 rounded border border-ice/60 inline-flex items-center gap-1 text-ice"><RefreshCw size={12} />Atualizar do save</button>}
      <a href={MAP} target="_blank" rel="noopener noreferrer" className="text-ice inline-flex items-center gap-1">Mapa original (online) <ExternalLink size={12} /></a>
      {msg && <span className={err ? 'text-amber-300' : 'text-gold'}>{msg}</span>}
    </div>
    <p className="text-xs text-slate-500">{saves?.raw ? 'O mapa lê o seu save sozinho: o que você pegou aparece marcado no lugar onde fica no mapa, e atualiza quando o jogo salva (ative "Monitorar" na aba Jogo (PC) ou use o botão acima).' : 'Para o mapa ler o save sozinho, vincule este celular ao PC na aba Jogo (PC). Sem isso, use o botão de disquete do próprio mapa ("Load save file") e escolha o user1.dat.'} Mapa do Scripter's War (Samuel Magnan / RainingChain), imagem do mapa por Nook. O progresso marcado no mapa fica só neste app.</p>
    {tiles && <div className="p-3 rounded border border-line bg-panel text-xs space-y-2">
      <div className="text-slate-300">Mapa offline: {tl ? `${tl.cached} de ${tl.total} pedaços da imagem guardados no PC` : '…'}. Sem eles, o mapa baixa cada pedaço da internet na primeira vez que você olha aquela região (e guarda).</div>
      <div className="flex flex-wrap gap-2"><button disabled={!!prog} onClick={() => void dl(3)} className="px-2 py-1 rounded border border-line inline-flex items-center gap-1 text-slate-200 disabled:opacity-50"><Download size={12} />Baixar essencial (~270 pedaços)</button>
        <button disabled={!!prog} onClick={() => void dl(1)} className="px-2 py-1 rounded border border-line inline-flex items-center gap-1 text-slate-200 disabled:opacity-50"><Download size={12} />Baixar completo (~3000 pedaços, pode passar de 200 MB)</button>
        {prog && <button onClick={() => void tiles.cancel()} className="px-2 py-1 rounded border border-line text-amber-300">Cancelar</button>}</div>
      {prog && <div><div className="h-1.5 bg-deep rounded"><div className="h-1.5 rounded bg-gold" style={{ width: `${Math.min(100, (prog.done / Math.max(1, prog.total)) * 100)}%` }} /></div><span>{prog.done}/{prog.total}</span></div>}
    </div>}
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
