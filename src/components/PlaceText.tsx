import { ExternalLink } from 'lucide-react'
import { findPlace } from '../data/places'
// Texto de "Região": se reconhecer um lugar/NPC, vira link para a página dele na wiki oficial.
export default function PlaceText({ text }: { text: string }) {
  const page = findPlace(text)
  if (!page) return <>{text}</>
  return <a href={'https://hollowknight.wiki/w/' + page} target="_blank" rel="noopener noreferrer" className="text-ice hover:underline inline-flex items-center gap-1">{text}<ExternalLink size={12} /></a>
}
