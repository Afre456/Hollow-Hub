import { useCallback, useEffect, useState } from 'react'
import { FolderOpen, RefreshCw, Download } from 'lucide-react'
import { mapSave } from '../services/saveMap'
import type { SaveFile } from '../electron'
type P = { merge: (d: Record<string, boolean>, c: Record<string, number>) => void; counts: Record<string, number> }
export default function SaveSync({ merge, counts }: P) {
  const api = window.electronAPI?.saves
  const [dir, setDir] = useState(''); const [files, setFiles] = useState<SaveFile[]>([]); const [exists, setExists] = useState(true)
  const [slot, setSlot] = useState<number>(() => Number(localStorage.getItem('hk-save-slot')) || 1)
  const [auto, setAuto] = useState(() => localStorage.getItem('hk-save-auto') === '1')
  const [msg, setMsg] = useState(''); const [raw, setRaw] = useState<Record<string, unknown> | null>(null)
  const refresh = useCallback(async () => { if (!api) return; const r = await api.list(); setDir(r.dir); setExists(r.exists); setFiles(r.files) }, [api])
  const sync = useCallback(async () => {
    if (!api) return
    const r = await api.read(slot)
    if (!r.ok || !r.playerData) { setMsg('Não consegui ler o save: ' + (r.error ?? 'formato desconhecido')); return }
    setRaw(r.playerData)
    const m = mapSave(r.playerData); merge(m.done, m.counts)
    setMsg(`Save ${slot} lido às ${new Date().toLocaleTimeString()}: ${Object.keys(m.done).length} itens marcados, ${m.matched} campos reconhecidos.` + (m.matched < 10 ? ' Poucos campos reconhecidos: baixe o diagnóstico abaixo para eu ajustar.' : ''))
  }, [api, slot, merge])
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
        {raw && <button onClick={dl} className="px-3 py-1 rounded border border-line inline-flex items-center gap-1"><Download size={12} />Diagnóstico (JSON)</button>}</div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />Monitorar automaticamente (atualiza quando o jogo salva, ex.: ao sentar num banco)</label>
      {msg && <p className="text-xs text-gold">{msg}</p>}
      {counts.saveCompletion !== undefined && <p className="text-xs">Completude registrada pelo jogo: <b>{counts.saveCompletion}%</b> (compare com a aba "Rumo ao 112%").</p>}
      {counts.saveMask !== undefined && <p className="text-xs text-slate-400">No save: {counts.saveMask} fragmentos de máscara, {counts.saveVessel ?? 0} de receptáculo, {counts.saveNotches ?? 0} entalhes extras, {counts.grubs ?? 0} larvas.</p>}
    </div>
    <p className="text-xs text-slate-500">Os fragmentos de máscara/receptáculo e os entalhes entram como totais (o save não diz quais foram pegos). Os nomes dos campos do save foram escritos de memória do formato do jogo e não pude testar com um save real: se algo não marcar, use "Diagnóstico".</p>
  </div>
}
