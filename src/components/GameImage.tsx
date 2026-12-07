import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import ImageViewer from './ImageViewer'
import { wikiImage } from '../services/wikiImage'
const https = (u: string) => u.replace(/^http:\/\//, 'https://')
// Tenta, em ordem: imagem (https), miniatura (https), versões http; sem imagem conhecida, busca na wiki pelo título da página.
export default function GameImage({ src, fallback, alt, href, wikiTitle }: { src?: string; fallback?: string; alt: string; href?: string; wikiTitle?: string }) {
  const [auto, setAuto] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => { let on = true; if (!src && !fallback && wikiTitle) wikiImage(wikiTitle).then(u => { if (on && u) { setStep(0); setAuto(u) } }); return () => { on = false } }, [src, fallback, wikiTitle])
  const list = useMemo(() => { const base = [src, fallback, auto ?? undefined].filter(Boolean) as string[]; return [...new Set(base.flatMap(u => [https(u), u]))] }, [src, fallback, auto])
  const cur = list[step]
  if (!cur) return <a href={href} target="_blank" rel="noopener noreferrer" title={alt} className="w-16 h-16 shrink-0 border border-line rounded bg-deep grid place-items-center text-slate-500"><Sparkles size={22} /></a>
  return <>
    <button type="button" aria-label={`Ampliar ${alt}`} onClick={() => setOpen(true)} className="shrink-0">
      <img src={cur} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setStep(s => s + 1)} className="w-16 h-16 object-contain border border-line rounded bg-deep p-1" /></button>
    {open && <ImageViewer src={cur} alt={alt} href={href} onClose={() => setOpen(false)} />}</>
}
