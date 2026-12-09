import { IMG, VARIANTS } from '../data/imageMap'
const base = import.meta.env.BASE_URL
// Imagens que vão dentro do app (public/img). [principal, variação?]; vazio se o item não tem imagem local.
export function localImages(kind: string, id: string): string[] {
  const n = IMG[kind + ':' + id]
  if (!n) return []
  return [`${base}img/${n}.webp`, ...(VARIANTS.has(n) ? [`${base}img/${n}v.webp`] : [])]
}
