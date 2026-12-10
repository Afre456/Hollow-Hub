import { useCallback, useEffect, useState } from 'react'
import { Smartphone, RefreshCw, Trash2, ShieldCheck } from 'lucide-react'
import { encodeKey, formatKey, qrPayload } from '../services/linkKey'
import type { LinkStatus } from '../electron'
// PC: liga o servidor de vinculação (rede local), mostra o QR e a chave numérica e lista os celulares vinculados.
export default function PairHost() {
  const api = window.hhLink
  const [st, setSt] = useState<LinkStatus | null>(null), [now, setNow] = useState(Date.now()), [qr, setQr] = useState(''), [err, setErr] = useState('')
  const [ipSel, setIpSel] = useState(() => localStorage.getItem('hh-link-ip') || '')
  const refresh = useCallback(async () => { if (api) setSt(await api.status()) }, [api])
  useEffect(() => { void refresh(); const a = setInterval(() => void refresh(), 2000), b = setInterval(() => setNow(Date.now()), 1000); return () => { clearInterval(a); clearInterval(b) } }, [refresh])
  const ip = st?.ips.find(i => i.address === ipSel) ?? st?.ips[0]
  const live = !!(st?.running && st.pin && ip && st.pinExpires > now)
  const key = live && st && ip && st.pin ? encodeKey(ip.address, st.port, st.pin) : ''
  useEffect(() => { let on = true; if (live && st && ip && st.pin) void import('qrcode').then(m => m.default.toDataURL(qrPayload(ip.address, st.port, st.pin!), { margin: 2, width: 260, color: { dark: '#0a0f1c', light: '#ffffff' } })).then(u => { if (on) setQr(u) }); else setQr(''); return () => { on = false } }, [live, st?.port, st?.pin, ip?.address]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!api) return null
  const toggle = async () => { setErr(''); const r = await api.enable(!st?.running); setSt(r); if (r.ok === false) setErr(r.error ?? 'Não consegui ligar a vinculação.') }
  const left = st && st.pinExpires > now ? Math.max(0, Math.round((st.pinExpires - now) / 1000)) : 0
  return <div className="p-3 rounded border border-line bg-panel space-y-3 text-sm">
    <div className="flex items-center gap-2"><Smartphone size={18} className="text-gold" /><h2 className="font-serif text-lg text-gold flex-1">Vincular celular</h2>
      <button role="switch" aria-checked={!!st?.running} aria-label="Permitir vinculação" onClick={() => void toggle()} className={`sw ${st?.running ? 'sw-on' : ''}`}><i /></button></div>
    <p className="text-xs text-slate-400">Deixa o celular (mesmo Wi-Fi) ler os saves deste PC: o relatório de itens e o mapa funcionam no celular. O servidor só roda enquanto estiver ligado aqui e o app aberto; só aceita aparelhos da rede local.</p>
    {err && <p className="text-xs text-amber-300">{err}</p>}
    {st?.running && st.ips.length === 0 && <p className="text-xs text-amber-300">Não achei uma rede local neste PC. Conecte-se ao Wi-Fi ou ao cabo e ligue de novo.</p>}
    {st?.running && ip && <>
      {st.ips.length > 1 && <label className="text-xs flex items-center gap-2 flex-wrap"><span className="text-slate-400">Rede do PC:</span><select value={ip.address} onChange={e => { setIpSel(e.target.value); localStorage.setItem('hh-link-ip', e.target.value) }} className="bg-deep border border-line rounded px-2 py-1">{st.ips.map(i => <option key={i.address} value={i.address}>{i.address} ({i.name})</option>)}</select></label>}
      {live ? <div className="flex flex-wrap gap-4 items-center">
        {qr && <img src={qr} alt="QR de vinculação" width={180} height={180} className="rounded bg-white p-1" />}
        <div className="space-y-2 min-w-0"><div className="text-xs text-slate-400">Chave numérica (digite no celular):</div>
          <div className="font-mono text-lg tracking-widest text-ice break-all select-all">{formatKey(key)}</div>
          <div className="text-xs text-slate-400">Vale por <b className="text-gold">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b> ou até vincular um aparelho.</div>
          <button onClick={() => void api.newPin().then(setSt)} className="px-3 py-1 rounded border border-line text-xs inline-flex items-center gap-1"><RefreshCw size={12} />Gerar novo código</button></div>
      </div> : <div className="space-y-2"><p className="text-xs text-amber-300">O código expirou ou foi invalidado por tentativas erradas.</p>
        <button onClick={() => void api.newPin().then(setSt)} className="px-3 py-1 rounded border border-ice/60 text-ice text-xs inline-flex items-center gap-1"><RefreshCw size={12} />Gerar novo código</button></div>}
      <p className="text-xs text-slate-500">Se o Windows perguntar sobre o Firewall, permita o Hollow Hub em redes privadas. Em Wi-Fi de visitantes ou redes públicas, a conexão pode ser bloqueada.</p>
    </>}
    {(st?.devices.length ?? 0) > 0 && <div className="space-y-1"><div className="text-xs text-slate-400 flex items-center gap-1"><ShieldCheck size={12} />Celulares vinculados</div>
      {st?.devices.map(d => <div key={d.id} className="flex items-center gap-2 text-xs border border-line rounded px-2 py-1"><span className="flex-1 min-w-0 truncate">{d.name} <span className="text-slate-500">· vinculado {new Date(d.created).toLocaleDateString()} · visto {new Date(d.lastSeen).toLocaleString()}</span></span>
        <button aria-label={`Desvincular ${d.name}`} onClick={() => { if (confirm(`Desvincular "${d.name}"?`)) void api.revoke(d.id).then(setSt) }} className="p-1 text-red-300"><Trash2 size={14} /></button></div>)}</div>}
  </div>
}
