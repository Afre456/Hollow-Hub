import { useCallback, useEffect, useMemo, useState } from 'react'
import { FolderOpen, RefreshCw, Download, Gamepad2 } from 'lucide-react'
import { mapSave } from '../services/saveMap'
import { buildReport, type Report } from '../services/saveReport'
import type { SaveFile, SaveRead, GameInfo } from '../electron'
import { useSavesApi } from '../services/savesApi'
type P = { merge: (d: Record<string, boolean>, c: Record<string, number>) => void; counts: Record<string, number> }
export default function SaveSync({ merge, counts }: P) {
  const api = useSavesApi(), game = window.electronAPI?.game, local = !!window.electronAPI?.saves
  const [dir, setDir] = useState(''); const [files, setFiles] = useState<SaveFile[]>([]); const [exists, setExists] = useState(true)
  const [slot, setSlot] = useState<number>(() => Number(localStorage.getItem('hk-save-slot')) || 1)
  const [auto, setAuto] = useState(() => localStorage.getItem('hk-save-auto') === '1')
  const [msg, setMsg] = useState(''); const [raw, setRaw] = useState<unknown>(null); const [rep, setRep] = useState<Report | null>(null)
  const [tab, setTab] = useState('grub'); const [q, setQ] = useState(''); const [onlyMissing, setOnlyMissing] = useState(false); const [gi, setGi] = useState<GameInfo | null>(null)
  const refresh = useCallback(async () => { if (!api) return; const r = await api.list(); setDir(r.dir); setExists(r.exists); setFiles(r.files) }, [api])
  const apply = useCallback((r: SaveRead, label: string) => {
    if (!r.ok || !r.playerData) { setMsg('Não consegui ler o save: ' + (r.error ?? 'formato desconhecido')); return }
    setRaw(r.sceneData ? { playerData: r.playerData, sceneData: r.sceneData } : r.playerData)
    const m = mapSave(r.playerData), R = buildReport(r.playerData, r.sceneData)
    merge({ ...m.done, ...R.done }, { ...m.counts, ...R.counts }); setRep(R)
    setMsg(`${label} lido às ${new Date().toLocaleTimeString()}${R.version ? ` (jogo ${R.version})` : ''}: ${Object.keys({ ...m.done, ...R.done }).length} itens marcados, ${m.matched} campos reconhecidos.` + (m.matched < 10 ? ' Poucos campos reconhecidos: baixe o diagnóstico.' : ''))
  }, [merge])
  const sync = useCallback(async () => { if (api) apply(await api.read(slot), `Save ${slot}`) }, [api, slot, apply])
  const pick = async () => { if (!api) return; const r = await api.pick(); if (r) apply(r, r.file?.split(/[\\/]/).pop() ?? 'Arquivo') }
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { if (game) void game.detect().then(setGi) }, [game])
  useEffect(() => { localStorage.setItem('hk-save-slot', String(slot)) }, [slot])
  useEffect(() => { localStorage.setItem('hk-save-auto', auto ? '1' : '0'); if (auto && api) { api.watch(() => { void sync() }); void sync() } }, [auto, api, sync])
  const sec = useMemo(() => rep?.sections.find(s => s.id === tab), [rep, tab])
  if (!api) return <p className="text-sm text-slate-400">Vincule o celular a um PC (acima) ou use a versão para PC para ler o save.</p>
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(raw, null, 1)], { type: 'application/json' })); a.download = `hollow-knight-save${slot}-diagnostico.json`; a.click() }
  const rows = (sec?.entries ?? []).filter(e => (!onlyMissing || !e.got) && (!q || (e.name + e.region + (e.scene ?? '')).toLowerCase().includes(q.toLowerCase())))
  const byRegion = rows.reduce<Record<string, typeof rows>>((m, r) => { (m[r.region || 'Geral'] ??= []).push(r); return m }, {})
  const btn = 'px-3 py-1 rounded border border-line inline-flex items-center gap-1'
  return <div className="space-y-4">
    <h2 className="font-serif text-lg text-gold">Conectar ao jogo (PC)</h2>
    <p className="text-sm text-slate-300">Lê o save (somente leitura, nunca altera) e mostra o que você pegou, onde pegou e o que falta. Itens só são marcados no guia, nunca desmarcados.</p>
    <div className="p-3 rounded border border-line bg-panel text-sm space-y-2">
      <div className="text-xs text-slate-400 break-all">Pasta dos saves: {dir || '—'} {!exists && <span className="text-red-300">(não encontrada)</span>}</div>
      {game && <div className="text-xs text-slate-400 break-all">Pasta do jogo: {gi?.dir ?? 'não encontrada'}{gi?.dir && <> · {gi.modded ? 'com Modding API' : 'sem mods'}{gi.mods.length > 0 && ` (${gi.mods.length} mods)`}</>}</div>}
      <div className="flex flex-wrap gap-2">{[1, 2, 3, 4].map(s => { const f = files.find(x => x.slot === s)
        return <button key={s} disabled={!f} onClick={() => setSlot(s)} className={`px-3 py-1 rounded border text-xs ${slot === s ? 'bg-ice text-void border-ice' : 'border-line'} ${!f ? 'opacity-40' : ''}`}>Save {s}{f ? ` · ${new Date(f.mtime).toLocaleDateString()}` : ' (vazio)'}</button> })}</div>
      <div className="flex flex-wrap gap-2 text-xs">
        <button onClick={() => void sync()} className={btn + ' border-ice/60 text-ice'}><RefreshCw size={12} />Sincronizar agora</button>
        {local && <button onClick={() => void api.choose().then(() => refresh())} className={btn}><FolderOpen size={12} />Pasta dos saves</button>}
        {game && <button onClick={() => void game.choose().then(r => { if (r) { setGi(r); void refresh() } })} className={btn}><Gamepad2 size={12} />Pasta do jogo</button>}
        {local && <button onClick={() => void pick()} className={btn}><FolderOpen size={12} />Abrir outro arquivo…</button>}
        {raw != null && <button onClick={dl} className={btn}><Download size={12} />Diagnóstico (JSON)</button>}</div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />Monitorar automaticamente (atualiza quando o jogo salva, ex.: ao sentar num banco)</label>
      {msg && <p className="text-xs text-gold">{msg}</p>}
      {rep?.warnings.map(w => <p key={w} className="text-xs text-amber-300">{w}</p>)}
      {counts.saveCompletion !== undefined && <p className="text-xs">Completude registrada pelo jogo: <b>{counts.saveCompletion}%</b></p>}
    </div>
    {rep && <div className="p-3 rounded border border-line bg-panel space-y-2 text-sm">
      <h3 className="font-serif text-gold">O que o seu save registra</h3>
      <div className="flex flex-wrap gap-2 text-xs">{rep.sections.map(s => <button key={s.id} onClick={() => setTab(s.id)} className={`px-2 py-1 rounded border ${tab === s.id ? 'bg-ice text-void border-ice' : 'border-line'}`}>{s.title}: {s.got}/{s.total}</button>)}</div>
      <div className="flex flex-wrap gap-3 items-center text-xs"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar (nome, sala, região)" className="px-2 py-1 rounded bg-deep border border-line flex-1 min-w-[10rem]" />
        <label className="flex items-center gap-1"><input type="checkbox" checked={onlyMissing} onChange={e => setOnlyMissing(e.target.checked)} />só o que falta</label></div>
      {sec?.note && <p className="text-xs text-slate-400">{sec.note}</p>}
      {Object.entries(byRegion).sort(([a], [b]) => a.localeCompare(b)).map(([reg, es]) => <div key={reg}><div className="font-semibold">{reg} <span className="text-xs text-slate-400">({es.filter(e => e.got).length}/{es.length})</span></div>
        <ul className="text-xs ml-3 list-disc">{es.map((e, i) => <li key={e.name + i} className={e.got ? 'text-gold' : 'text-slate-400'}>{e.got ? '✓' : '○'} {e.name}{e.scene ? ` · sala ${e.scene}` : ''}</li>)}</ul></div>)}
      {rows.length === 0 && <p className="text-xs text-slate-400">Nada neste filtro.</p>}
      {rep.unmapped.length > 0 && <details className="text-xs text-slate-400"><summary>Outros campos ativos no save ({rep.unmapped.length})</summary><p className="break-words">{rep.unmapped.join(', ')}</p></details>}
    </div>}
    <p className="text-xs text-slate-500">Se algo não marcar, baixe o "Diagnóstico (JSON)" e envie para ajuste. Larvas, máscaras, receptáculos, entalhes e minério são conferidos sala por sala; relíquias, ovos e mapas usam os contadores do jogo.</p>
  </div>
}
