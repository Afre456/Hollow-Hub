import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
// Lê o QR do PC com a câmera (nada é gravado nem enviado; só o texto do QR é usado).
export default function QrScanner({ onResult, onClose }: { onResult: (t: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null), cb = useRef(onResult), [err, setErr] = useState('')
  useEffect(() => { cb.current = onResult }, [onResult])
  useEffect(() => { window.onBack = () => { onClose(); return true }; return () => { window.onBack = undefined } }, [onClose])
  useEffect(() => {
    let stop = false, stream: MediaStream | null = null, timer = 0
    const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true })
    ;(async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia || !g) throw new Error('semcamera')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
        if (stop) { stream.getTracks().forEach(t => t.stop()); return }
        const v = video.current; if (!v) return
        const jsQR = (await import('jsqr')).default
        v.srcObject = stream; await v.play()
        const tick = () => {
          if (stop) return
          if (v.videoWidth) {
            const w = Math.min(640, v.videoWidth), h = Math.round((w * v.videoHeight) / v.videoWidth); cv.width = w; cv.height = h
            g.drawImage(v, 0, 0, w, h); const d = g.getImageData(0, 0, w, h)
            const r = jsQR(d.data, w, h, { inversionAttempts: 'dontInvert' })
            if (r?.data) { cb.current(r.data); return }
          }
          timer = window.setTimeout(tick, 150)
        }
        tick()
      } catch (e) {
        const n = e instanceof DOMException ? e.name : String(e)
        setErr(n === 'NotAllowedError' || n === 'SecurityError' ? 'A câmera não foi liberada. Permita a câmera para o Hollow Hub (Configurações do Android → Apps) ou digite a chave numérica.' : 'Não consegui abrir a câmera neste aparelho. Digite a chave numérica mostrada no PC.')
      }
    })()
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()) }
  }, [])
  return <div role="dialog" aria-modal="true" aria-label="Ler QR do PC" className="fixed inset-0 z-50 bg-black flex flex-col">
    <div className="flex items-center justify-between p-3 text-sm text-slate-200"><span>Aponte para o QR na tela do PC</span><button aria-label="Fechar" onClick={onClose} className="p-2 rounded border border-line bg-panel"><X size={18} /></button></div>
    <div className="relative flex-1 min-h-0">
      <video ref={video} muted playsInline className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 grid place-items-center pointer-events-none"><div className="w-[62vmin] h-[62vmin] rounded-2xl border-2 border-ice/80 shadow-[0_0_0_9999px_rgba(0,0,0,.55)]" /></div>
    </div>
    {err && <p className="p-3 text-sm text-amber-300">{err}</p>}
  </div>
}
