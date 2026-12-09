import { useEffect, useState } from 'react'
import { X, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
export default function ImageViewer({ src, extra = [], alt, href, onClose }: { src: string; extra?: string[]; alt: string; href?: string; onClose: () => void }) {
  const list = [src, ...extra], [i, setI] = useState(0)
  useEffect(() => { window.onBack = () => { onClose(); return true }; return () => { window.onBack = undefined } }, [onClose])
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') setI(x => Math.min(x + 1, list.length - 1)); else if (e.key === 'ArrowLeft') setI(x => Math.max(x - 1, 0)) }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose, list.length])
  const nav = (d: number) => (e: React.MouseEvent) => { e.stopPropagation(); setI(x => Math.min(Math.max(x + d, 0), list.length - 1)) }
  return <div role="dialog" aria-modal="true" aria-label={alt} onClick={onClose} className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-4 gap-3">
    <button aria-label="Fechar" onClick={onClose} className="absolute top-3 right-3 p-2 rounded border border-line bg-panel"><X size={18} /></button>
    <div className="flex items-center gap-2 max-w-full">
      {list.length > 1 && <button aria-label="Imagem anterior" disabled={i === 0} onClick={nav(-1)} className="p-2 rounded border border-line bg-panel disabled:opacity-30"><ChevronLeft size={18} /></button>}
      <img src={list[i]} alt={alt} onClick={e => e.stopPropagation()} className="max-h-[75vh] max-w-full object-contain min-w-0" />
      {list.length > 1 && <button aria-label="Próxima imagem" disabled={i === list.length - 1} onClick={nav(1)} className="p-2 rounded border border-line bg-panel disabled:opacity-30"><ChevronRight size={18} /></button>}
    </div>
    <div onClick={e => e.stopPropagation()} className="text-sm text-slate-300 text-center">{alt}{list.length > 1 && <> · {i + 1}/{list.length}</>}{href && <> · <a href={href} target="_blank" rel="noopener noreferrer" className="text-ice inline-flex items-center gap-1">fonte <ExternalLink size={12} /></a></>}</div></div>
}
