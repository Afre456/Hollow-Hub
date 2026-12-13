import { useCallback, useEffect, useState } from 'react'
import { FolderOpen, RefreshCw, Download, Gamepad2 } from 'lucide-react'
import { mapSave } from '../services/saveMap'
import { buildReport, type Report } from '../services/saveReport'
import type { SaveFile, SaveRead, GameInfo } from '../electron'
import { useSavesApi } from '../services/savesApi'
import SaveSections from './SaveSections'
import { lastBenchFromSave, setLastBench, benchForMap, useLastBench } from '../services/lastBench'
type P = { merge: (d: Record<string, boolean>, c: Record<string, number>) => void; counts: Record<string, number>; onOpenMap?: () => void }
function LastBenchCard({ onOpenMap }: { onOpenMap?: () => void }) {
  const lb = useLastBench()
  if (!lb) return null
  const exact = !!benchForMap(lb)
  return <div className="flex items-center gap-3 p-3 rounded-2xl border border-[#7d5fc4]/50 bg-gradient-to-r from-[#241a3d]/80 to-panel">
    <img src={`${import.meta.env.BASE_URL}img/ultimo-banco.webp`} alt="" width={56} height={56} className="w-14 h-14 shrink-0 drop-shadow-[0_2px_8px_rgba(150,110,255,.45)]" />
    <div className="min-w-0 flex-1"><div className="text-[11px] uppercase tracking-widest text-[#b9a2f5]">Último banco</div>
      <div className="font-serif text-lg text-slate-100 truncate">{lb.label}</div>
      <div className="text-xs text-slate-400 truncate">{[lb.area !== lb.label ? lb.area : '', !lb.bench ? 'banco ainda não identificado' : !exact ? 'posição no mapa ainda não identificada' : ''].filter(Boolean).join(' · ')}</div></div>
    {onOpenMap && <button onClick={() => { if (exact) sessionStorage.setItem('hh-focus-bench', '1'); onOpenMap() }} className="px-3 py-2 rounded-full border border-[#9a80e0] text-xs text-[#d6c8ff] whitespace-nowrap">{exact ? 'Ver no mapa' : 'Abrir mapa'}</button>}
  </div>
}
export default function SaveSync({ merge, counts, onOpenMap }: P) {
  const api = useSavesApi(), game = window.electronAPI?.game, local = !!window.electronAPI?.saves
  const [dir, setDir] = useState(''); const [files, setFiles] = useState<SaveFile[]>([]); const [exists, setExists] = useState(true)
  const [slot, setSlot] = useState<number>(() => Number(localStorage.getItem('hk-save-slot')) || 1)
  const [auto, setAuto] = useState(() => localStorage.getItem('hk-save-auto') === '1')
  const [msg, setMsg] = useState(''); const [raw, setRaw] = useState<unknown>(null); const [rep, setRep] = useState<Report | null>(null)
  const [gi, setGi] = useState<GameInfo | null>(null)
  const refresh = useCallback(async () => { if (!api) return; const r = await api.list(); setDir(r.dir); setExists(r.exists); setFiles(r.files) }, [api])
  const apply = useCallback((r: SaveRead, label: string) => {
    if (!r.ok || !r.playerData) { setMsg('Não consegui ler o save: ' + (r.error ?? 'formato desconhecido')); return }
    setRaw(r.sceneData ? { playerData: r.playerData, sceneData: r.sceneData } : r.playerData)
    const m = mapSave(r.playerData), R = buildReport(r.playerData, r.sceneData)
    merge({ ...m.done, ...R.done }, { ...m.counts, ...R.counts }); setRep(R); setLastBench(lastBenchFromSave(r.playerData))
    setMsg(`${label} lido às ${new Date().toLocaleTimeString()}${R.version ? ` (jogo ${R.version})` : ''}: ${Object.keys({ ...m.done, ...R.done }).length} itens marcados, ${m.matched} campos reconhecidos.` + (m.matched < 10 ? ' Poucos campos reconhecidos: baixe o diagnóstico.' : ''))
  }, [merge])
  const sync = useCallback(async () => { if (api) apply(await api.read(slot), `Save ${slot}`) }, [api, slot, apply])
  const pick = async () => { if (!api) return; const r = await api.pick(); if (r) apply(r, r.file?.split(/[\\/]/).pop() ?? 'Arquivo') }
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { if (game) void game.detect().then(setGi) }, [game])
  useEffect(() => { localStorage.setItem('hk-save-slot', String(slot)) }, [slot])
  useEffect(() => { localStorage.setItem('hk-save-auto', auto ? '1' : '0'); if (auto && api) { api.watch(() => { void sync() }); void sync() } }, [auto, api, sync])
  if (!api) return <p className="text-sm text-slate-400">Vincule o celular a um PC (acima) ou use a versão para PC para ler o save.</p>
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(raw, null, 1)], { type: 'application/json' })); a.download = `hollow-knight-save${slot}-diagnostico.json`; a.click() }
  const btn = 'px-3 py-1 rounded border border-line inline-flex items-center gap-1'
  return <div className="space-y-4">
    <h2 className="font-serif text-lg text-gold">Seu save do Hollow Knight</h2>
    <p className="text-sm text-slate-300">Lê o save (somente leitura, nunca altera) e mostra o que você pegou, onde pegou e o que falta. Itens só são marcados no guia, nunca desmarcados.</p>
    <div className="p-3 sm:p-4 rounded-2xl border border-line bg-panel text-sm space-y-3">
      <div className="flex flex-wrap gap-2">{[1, 2, 3, 4].map(n => { const f = files.find(x => x.slot === n)
        return <button key={n} disabled={!f} onClick={() => setSlot(n)} className={`px-3 py-1.5 rounded-full border text-xs ${slot === n ? 'bg-ice text-void border-ice' : 'border-line'} ${!f ? 'opacity-40' : ''}`}>Save {n}{f ? ` · ${new Date(f.mtime).toLocaleDateString()}` : ' (vazio)'}</button> })}</div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => void sync()} className="px-4 py-2 rounded-full bg-ice text-void font-semibold inline-flex items-center gap-2"><RefreshCw size={14} />Sincronizar agora</button>
        <button role="switch" aria-checked={auto} onClick={() => setAuto(v => !v)} className="inline-flex items-center gap-2 text-xs"><span className={`sw ${auto ? 'sw-on' : ''}`}><i /></span>Monitorar automaticamente</button></div>
      {auto && <p className="text-xs text-slate-500">Atualiza sozinho quando o jogo salva (ex.: ao sentar num banco).</p>}
      {msg && <p className="text-xs text-gold flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gold shrink-0" />{msg}</p>}
      {rep?.warnings.map(w => <p key={w} className="text-xs text-amber-300">{w}</p>)}
      {counts.saveCompletion !== undefined && <p className="text-xs">Completude registrada pelo jogo: <b className="text-ice">{counts.saveCompletion}%</b></p>}
      <details className="text-xs text-slate-400"><summary className="cursor-pointer select-none">Opções avançadas</summary>
        <div className="mt-2 space-y-2">
          <div className="break-all">Pasta dos saves: {dir || '—'} {!exists && <span className="text-red-300">(não encontrada)</span>}</div>
          {game && <div className="break-all">Pasta do jogo: {gi?.dir ?? 'não encontrada'}{gi?.dir && <> · {gi.modded ? 'com Modding API' : 'sem mods'}{gi.mods.length > 0 && ` (${gi.mods.length} mods)`}</>}</div>}
          <div className="flex flex-wrap gap-2">
            {local && <button onClick={() => void api.choose().then(() => refresh())} className={btn}><FolderOpen size={12} />Pasta dos saves</button>}
            {game && <button onClick={() => void game.choose().then(r => { if (r) { setGi(r); void refresh() } })} className={btn}><Gamepad2 size={12} />Pasta do jogo</button>}
            {local && <button onClick={() => void pick()} className={btn}><FolderOpen size={12} />Abrir outro arquivo…</button>}
            {raw != null && <button onClick={dl} className={btn}><Download size={12} />Diagnóstico (JSON)</button>}</div>
        </div></details>
    </div>
    {rep && <LastBenchCard onOpenMap={onOpenMap} />}
    {rep && <SaveSections rep={rep} />}
    <p className="text-xs text-slate-500">Se algo não marcar, baixe o "Diagnóstico (JSON)" e envie para ajuste. Larvas, máscaras, receptáculos, entalhes e minério são conferidos sala por sala; relíquias, ovos e mapas usam os contadores do jogo.</p>
  </div>
}
