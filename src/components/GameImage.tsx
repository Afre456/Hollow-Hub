import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import ImageViewer from './ImageViewer'
import { wikiImage } from '../services/wikiImage'
const https = (u: string) => u.replace(/^http:\/\//, 'https://')
// Ordem: imagem local do app (public/img) → imagem fixa (https/http) → imagem buscada na wiki pelo título da página.
// Variação local (NNNv), se existir, aparece no visualizador ao tocar na imagem.
export default function GameImage({ src, fallback, alt, href, wikiTitle, local = [] }: { src?: string; fallback?: string; alt: string; href?: string; wikiTitle?: string; local?: string[] }) {
  const [auto, setAuto] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const main = local[0], variant = local[1]
  useEffect(() => { let on = true; if (!main && !src && !fallback && wikiTitle) wikiImage(wikiTitle).then(u => { if (on && u) { setStep(0); setAuto(u) } }); return () => { on = false } }, [main, src, fallback, wikiTitle])
  const list = useMemo(() => { const base = [src, fallback, auto ?? undefined].filter(Boolean) as string[]; return [...(main ? [main] : []), ...new Set(base.flatMap(u => [https(u), u]))] }, [main, src, fallback, auto])
  const cur = list[step]
  if (!cur) return <a href={href} target="_blank" rel="noopener noreferrer" title={alt} className="w-16 h-16 shrink-0 self-start border border-line rounded bg-deep grid place-items-center text-slate-500"><Sparkles size={22} /></a>
  return <>
    <button type="button" aria-label={`Ampliar ${alt}`} onClick={() => setOpen(true)} className="shrink-0 relative self-start">
      <img src={cur} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setStep(s => s + 1)} className="w-16 h-16 object-contain border border-line rounded bg-deep p-1" />
      {variant && <span className="absolute -bottom-1 -right-1 text-[10px] leading-none px-1 py-0.5 rounded bg-panel border border-line text-gold">1/2</span>}</button>
    {open && <ImageViewer src={cur} extra={variant ? [variant] : []} alt={alt} href={href} onClose={() => setOpen(false)} />}</>
}
