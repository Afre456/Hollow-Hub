import { ExternalLink } from 'lucide-react'
import type { Link } from '../types'
export default function WikiLink({ link, children }: { link?: Link; children: React.ReactNode }) {
  if (!link) return <>{children}</>
  return <><a href={link.url} target="_blank" rel="noopener noreferrer" className="text-ice hover:underline inline-flex items-center gap-1">{children}<ExternalLink size={12} /></a>
    {!link.verified && <span className="ml-1 text-[10px] text-gold">(link pendente de verificação)</span>}</>
}
