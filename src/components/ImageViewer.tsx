import { useEffect } from 'react'
import { X, ExternalLink } from 'lucide-react'
export default function ImageViewer({ src, alt, href, onClose }: { src: string; alt: string; href?: string; onClose: () => void }) {
  useEffect(() => { window.onBack = () => { onClose(); return true }; return () => { window.onBack = undefined } }, [onClose])
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose])
  return <div role="dialog" aria-modal="true" aria-label={alt} onClick={onClose} className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-4 gap-3">
    <button aria-label="Fechar" onClick={onClose} className="absolute top-3 right-3 p-2 rounded border border-line bg-panel"><X size={18} /></button>
    <img src={src} alt={alt} onClick={e => e.stopPropagation()} className="max-h-[80vh] max-w-full object-contain" />
    <div onClick={e => e.stopPropagation()} className="text-sm text-slate-300 text-center">{alt}{href && <> · <a href={href} target="_blank" rel="noopener noreferrer" className="text-ice inline-flex items-center gap-1">fonte <ExternalLink size={12} /></a></>}</div></div>
}
