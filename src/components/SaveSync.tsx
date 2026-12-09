import { useCallback, useEffect, useState } from 'react'
import { FolderOpen, RefreshCw, Download } from 'lucide-react'
import { mapSave, scanScenes, type SceneItem, type SceneKind } from '../services/saveMap'
import PlaceText from './PlaceText'
import type { SaveFile, SaveRead } from '../electron'
type P = { merge: (d: Record<string, boolean>, c: Record<string, number>) => void; counts: Record<string, number> }
export default function SaveSync({ merge, counts }: P) {
  const api = window.electronAPI?.saves
  const [dir, setDir] = useState(''); const [files, setFiles] = useState<SaveFile[]>([]); const [exists, setExists] = useState(true)
  const [slot, setSlot] = useState<number>(() => Number(localStorage.getItem('hk-save-slot')) || 1)
  const [auto, setAuto] = useState(() => localStorage.getItem('hk-save-auto') === '1')
  const [msg, setMsg] = useState(''); const [raw, setRaw] = useState<Record<string, unknown> | null>(null)
  const [scene, setScene] = useState<SceneItem[]>([]); const [kind, setKind] = useState<SceneKind>('grub'); const [q, setQ] = useState(''); const [onlyGot, setOnlyGot] = useState(true)
  const refresh = useCallback(async () => { if (!api) return; const r = await api.list(); setDir(r.dir); setExists(r.exists); setFiles(r.files) }, [api])
  const apply = useCallback((r: SaveRead, label: string) => {
    if (!r.ok || !r.playerData) { setMsg('Não consegui ler o save: ' + (r.error ?? 'formato desconhecido')); return }
    setRaw(r.sceneData ? { playerData: r.playerData, sceneData: r.sceneData } : r.playerData); setScene(scanScenes(r.sceneData))
    const m = mapSave(r.playerData); merge(m.done, m.counts)
    setMsg(`${label} lido às ${new Date().toLocaleTimeString()}: ${Object.keys(m.done).length} itens marcados, ${m.matched} campos reconhecidos.` + (m.matched < 10 ? ' Poucos campos reconhecidos: baixe o diagnóstico abaixo para eu ajustar.' : ''))
  }, [merge])
  const sync = useCallback(async () => { if (api) apply(await api.read(slot), `Save ${slot}`) }, [api, slot, apply])
  const pick = async () => { if (!api) return; const r = await api.pick(); if (r) apply(r, r.file?.split(/[\\/]/).pop() ?? 'Arquivo') }
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { localStorage.setItem('hk-save-slot', String(slot)) }, [slot])
  useEffect(() => { localStorage.setItem('hk-save-auto', auto ? '1' : '0'); if (auto && api) { api.watch(() => { void sync() }); void sync() } }, [auto, api, sync])
  if (!api) return <p className="text-sm text-slate-400">A conexão com o save só existe na versão para PC (Windows).</p>
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(raw, null, 1)], { type: 'application/json' })); a.download = `hollow-knight-save${slot}-diagnostico.json`; a.click() }
  return <div className="space-y-4">
    <h2 className="font-serif text-lg text-gold">Conectar ao jogo (PC)</h2>
    <p className="text-sm text-slate-300">O Hollow Hub lê o seu save (somente leitura, nunca altera) e marca no guia tudo que o jogo já registra. Itens só são marcados, nunca desmarcados.</p>
    <div className="p-3 rounded border border-line bg-panel text-sm space-y-2">
      <div className="text-xs text-slate-400 break-all">Pasta: {dir || '—'} {!exists && <span className="text-red-300">(não encontrada)</span>}</div>
      <div className="flex flex-wrap gap-2">{[1, 2, 3, 4].map(s => { const f = files.find(x => x.slot === s)
        return <button key={s} disabled={!f} onClick={() => setSlot(s)} className={`px-3 py-1 rounded border text-xs ${slot === s ? 'bg-ice text-void border-ice' : 'border-line'} ${!f ? 'opacity-40' : ''}`}>Save {s}{f ? ` · ${new Date(f.mtime).toLocaleDateString()}` : ' (vazio)'}</button> })}</div>
      <div className="flex flex-wrap gap-2 text-xs">
        <button onClick={() => void sync()} className="px-3 py-1 rounded border border-ice/60 text-ice inline-flex items-center gap-1"><RefreshCw size={12} />Sincronizar agora</button>
        <button onClick={() => void api.choose().then(() => refresh())} className="px-3 py-1 rounded border border-line inline-flex items-center gap-1"><FolderOpen size={12} />Escolher pasta</button>
        <button onClick={() => void pick()} className="px-3 py-1 rounded border border-line inline-flex items-center gap-1"><FolderOpen size={12} />Abrir outro arquivo…</button>
        {raw && <button onClick={dl} className="px-3 py-1 rounded border border-line inline-flex items-center gap-1"><Download size={12} />Diagnóstico (JSON)</button>}</div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />Monitorar automaticamente (atualiza quando o jogo salva, ex.: ao sentar num banco)</label>
      {msg && <p className="text-xs text-gold">{msg}</p>}
      {counts.saveCompletion !== undefined && <p className="text-xs">Completude registrada pelo jogo: <b>{counts.saveCompletion}%</b> (compare com a aba "Rumo ao 112%").</p>}
      {counts.saveMask !== undefined && <p className="text-xs text-slate-400">No save: {counts.saveMask} fragmentos de máscara, {counts.saveVessel ?? 0} de receptáculo, {counts.saveNotches ?? 0} entalhes extras, {counts.grubs ?? 0} larvas.</p>}
    </div>
    {scene.length > 0 && (() => {
      const KINDS: [SceneKind, string][] = [['grub', 'Larvas'], ['mask', 'Fragmentos de máscara'], ['vessel', 'Fragmentos de receptáculo'], ['notch', 'Entalhes'], ['ore', 'Minério Pálido'], ['outro', 'Outros itens']]
      const rows = scene.filter(r => r.kind === kind && (!onlyGot || r.got) && (!q || (r.id + r.scene + r.region).toLowerCase().includes(q.toLowerCase())))
      const byRegion = rows.reduce<Record<string, SceneItem[]>>((m, r) => { (m[r.region] ??= []).push(r); return m }, {})
      return <div className="p-3 rounded border border-line bg-panel space-y-2 text-sm">
        <h3 className="font-serif text-gold">Explorador do save: o que foi pego e de onde</h3>
        <div className="flex flex-wrap gap-2 text-xs">{KINDS.map(([k, l]) => { const all = scene.filter(r => r.kind === k); return <button key={k} onClick={() => setKind(k)} className={`px-2 py-1 rounded border ${kind === k ? 'bg-ice text-void border-ice' : 'border-line'}`}>{l}: {all.filter(r => r.got).length}</button> })}</div>
        <div className="flex flex-wrap gap-3 items-center text-xs"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar (sala, região, nome)" className="px-2 py-1 rounded bg-deep border border-line flex-1 min-w-[10rem]" />
          <label className="flex items-center gap-1"><input type="checkbox" checked={onlyGot} onChange={e => setOnlyGot(e.target.checked)} />só coletados</label></div>
        {kind === 'grub' && counts.grubs !== undefined && <p className="text-xs text-slate-400">O jogo conta {counts.grubs} larvas resgatadas; o explorador achou {scene.filter(r => r.kind === 'grub' && r.got).length} registros de larvas no save.</p>}
        {rows.length === 0 ? <p className="text-xs text-slate-400">Nada neste filtro. Os nomes dos objetos no save variam: tente "Outros itens" com a busca.</p> :
          Object.entries(byRegion).sort(([a], [b]) => a.localeCompare(b)).map(([reg, rs]) => <div key={reg}><div className="font-semibold"><PlaceText text={reg} /> <span className="text-xs text-slate-400">({rs.length})</span></div>
            <ul className="text-xs text-slate-300 ml-3 list-disc">{rs.slice(0, 80).map((r, i) => <li key={r.scene + r.id + i} className={r.got ? '' : 'opacity-60'}>sala {r.scene} · {r.id} · {r.got ? 'coletado' : 'não coletado'}</li>)}{rs.length > 80 && <li>… e mais {rs.length - 80}</li>}</ul></div>)}
      </div> })()}
    <p className="text-xs text-slate-500">Os fragmentos de máscara/receptáculo e os entalhes entram como totais (o save não diz quais foram pegos). Os nomes dos campos do save foram escritos de memória do formato do jogo e não pude testar com um save real: se algo não marcar, use "Diagnóstico".</p>
  </div>
}
