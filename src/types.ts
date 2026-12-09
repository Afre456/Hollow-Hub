export interface Link { url: string; verified: boolean }
export interface Objective {
  id: string; name: string; description: string; region: string
  prerequisites: string; reward: string; kind: 'obrigatorio' | 'opcional' | 'recomendado' | 'extra'
  wiki?: Link; image?: { src: string; alt: string; fallback?: string }; note?: string
}
export interface Chapter { id: string; title: string; objectives: Objective[] }
