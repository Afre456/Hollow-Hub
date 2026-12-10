import { useState } from 'react'
import { QrCode, Link2, Unplug, Wifi } from 'lucide-react'
import QrScanner from './QrScanner'
import { parseTarget } from '../services/linkKey'
import { clearLink, pairWith, pingPc, unlinkRemote, useLink, useLinkNotice } from '../services/link'
const btn = 'px-3 py-2 rounded border border-line inline-flex items-center gap-2 text-sm'
// Celular: vincula ao PC lendo o QR ou digitando a chave numérica; depois lê o save do PC pela rede local.
export default function PhoneLink() {
  const link = useLink(), notice = useLinkNotice(), [text, setText] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [ok, setOk] = useState(false), [scan, setScan] = useState(false)
  const go = async (t: string) => {
    const tg = parseTarget(t)
    if (!tg) { setOk(false); setMsg('Chave inválida. Use o QR ou os 19 números mostrados no PC.'); return }
    setBusy(true); setMsg('Conectando ao PC…'); setOk(false)
    try { const v = await pairWith(tg); setOk(true); setMsg(`Vinculado ao ${v.pcName}!`); setText('') } catch (e) { setOk(false); setMsg(e instanceof Error ? e.message : String(e)) }
    setBusy(false)
  }
  const test = async () => { setBusy(true); setMsg('Testando…'); const r = await pingPc(); setOk(r.ok); setMsg(r.ok ? `Conexão ok com ${r.pcName ?? 'o PC'}.` : (r.error ?? 'Sem resposta do PC.')); setBusy(false) }
  return <div className="space-y-3">
    <h2 className="font-serif text-lg text-gold">Vincular ao PC</h2>
    {!link && notice && <p role="alert" className="text-xs text-amber-300">{notice}</p>}
    {link ? <div className="p-3 rounded border border-line bg-panel space-y-3 text-sm">
      <div className="flex items-center gap-2 text-ice"><Wifi size={16} />Vinculado a <b>{link.pcName}</b> <span className="text-xs text-slate-400">({link.host})</span></div>
      <p className="text-xs text-slate-400">Os saves do jogo são lidos do PC pela rede local (precisa estar no mesmo Wi-Fi, com o Hollow Hub aberto no PC). Vinculado em {new Date(link.linkedAt).toLocaleString()}.</p>
      <div className="flex flex-wrap gap-2"><button disabled={busy} onClick={() => void test()} className={btn + ' border-ice/60 text-ice'}><Wifi size={14} />Testar conexão</button>
        <button disabled={busy} onClick={() => { if (confirm('Desvincular este celular do PC?')) void unlinkRemote() }} className={btn}><Unplug size={14} />Desvincular</button>
        <button disabled={busy} onClick={() => { if (confirm('Esquecer o PC neste celular sem avisá-lo? (o PC continuará listando este aparelho)')) clearLink() }} className={btn + ' text-slate-400'}>Esquecer aqui</button></div>
    </div> : <div className="p-3 rounded border border-line bg-panel space-y-3 text-sm">
      <ol className="list-decimal ml-5 text-slate-300 space-y-1 text-xs"><li>No PC, abra o Hollow Hub → <b>Jogo (PC)</b> → <b>Vincular celular</b> e ligue a vinculação.</li><li>Deixe o celular no <b>mesmo Wi-Fi</b> do PC.</li><li>Leia o QR ou digite a chave de 19 números.</li></ol>
      <button disabled={busy} onClick={() => setScan(true)} className={btn + ' border-ice/60 text-ice w-full justify-center'}><QrCode size={16} />Ler QR do PC</button>
      <div className="flex gap-2"><input value={text} onChange={e => setText(e.target.value)} inputMode="numeric" autoComplete="off" placeholder="Chave numérica (19 dígitos)" aria-label="Chave numérica" className="flex-1 min-w-0 px-3 py-2 rounded bg-deep border border-line tracking-wider" />
        <button disabled={busy || !text.trim()} onClick={() => void go(text)} className={btn + ' border-ice/60 text-ice disabled:opacity-40'}><Link2 size={14} />Vincular</button></div>
    </div>}
    {msg && <p role="status" className={`text-xs ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{msg}</p>}
    {scan && <QrScanner onClose={() => setScan(false)} onResult={t => { setScan(false); void go(t) }} />}
  </div>
}
