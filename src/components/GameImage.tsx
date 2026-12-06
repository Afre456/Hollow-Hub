import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import ImageViewer from './ImageViewer'
export default function GameImage({ src, fallback, alt, href }: { src?: string; fallback?: string; alt: string; href?: string }) {
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const cur = step === 0 ? src : step === 1 ? fallback : undefined
  if (!cur) return <a href={href} target="_blank" rel="noopener noreferrer" title={alt}
    className="w-16 h-16 shrink-0 border border-line rounded bg-deep grid place-items-center text-slate-500"><Sparkles size={22} /></a>
  return <>
    <button type="button" aria-label={`Ampliar ${alt}`} onClick={() => setOpen(true)} className="shrink-0">
      <img src={cur} alt={alt} loading="lazy" onError={() => setStep(s => s + 1)} className="w-16 h-16 object-contain border border-line rounded bg-deep p-1" /></button>
    {open && <ImageViewer src={cur} alt={alt} href={href} onClose={() => setOpen(false)} />}</>
}
