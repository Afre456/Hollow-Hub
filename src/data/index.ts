import type { Chapter } from '../types'
import { chapter1 } from './chapter1'
import { chapter2, chapter3, chapter4, chapter5 } from './chapters2to5'
import { chapter6, chapter7, chapter8, chapter9 } from './chapters6to9'
import { objectivePage } from './places'
import { chapter10, chapter11, chapter12, chapter13 } from './chapters10to13'
import { chapter14, chapter15, chapter16, chapter17 } from './chapters14to17'
const B = 'http://cdn.wikimg.net/en/hkwiki/images/'
// Arquivos confirmados na wiki; o caminho hash segue o padrão do MediaWiki (validado em 3 imagens conhecidas).
const IMAGES: Record<string, string> = {
  'c1-greenpath': '7/7f/Greenpath_South_Area.png',
  'c1-soulmaster': 'd/d0/Icon_HK_Desolate_Dive_Art.png',
  'c2-dive': '5/51/Icon_HK_Descending_Dark_Art.png',
  'c2-ore': 'e/eb/Pale_Ore.png', 'c5-ore': 'e/eb/Pale_Ore.png', 'c8-ore': 'e/eb/Pale_Ore.png',
  'c3-dreamnail': 'b/b9/Icon_HK_Dream_Nail_Art.png', 'c3-essence': 'b/b9/Icon_HK_Dream_Nail_Art.png',
  'c9-lurien': '1/1f/Dreamer_shrine_icon.png', 'c9-monomon': '1/1f/Dreamer_shrine_icon.png', 'c9-herrah': '1/1f/Dreamer_shrine_icon.png', 'c9-temple': '1/1f/Dreamer_shrine_icon.png',
  'c6-traitor': '0/0a/Screenshot_HK_Traitor_Lord_01.png',
  'c13-end': '1/12/Ending_3.png',
  'c4-grove': '8/8c/Icon_HK_Isma%27s_Tear.png',
}
export const chapters: Chapter[] = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7, chapter8, chapter9, chapter10, chapter11, chapter12, chapter13, chapter14, chapter15, chapter16, chapter17].map(c => ({
  ...c, objectives: c.objectives.map(o => {
    let img = o.image
    if (img && img.src.includes('/thumb/')) img = { ...img, fallback: img.src, src: img.src.replace('/thumb/', '/').replace(/\/\d+px-[^/]+$/, '') }
    if (!img && IMAGES[o.id]) img = { src: B + IMAGES[o.id], alt: o.name }
    const pg = objectivePage[o.id]
    return { ...o, image: img, wiki: pg ? { url: 'https://hollowknight.wiki/w/' + pg, verified: true } : o.wiki }
  }) })) // rota completa: capítulos 1–13 (jogo base) e 14–17 (conteúdo extra gratuito)
