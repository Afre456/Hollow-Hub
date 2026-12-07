// Busca a imagem principal de uma página da wiki oficial pela API do MediaWiki (sem URLs inventadas).
const API = 'https://hollowknight.wiki/api.php'
const KEY = 'hk-wiki-img-v1'
const mem: Record<string, string | null> = {}
const stored = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
const q = (title: string, extra: string) => `${API}?action=query&format=json&origin=*&redirects=1&titles=${encodeURIComponent(title)}&${extra}`
const IMG = /\.(png|jpe?g|webp|gif)$/i
export async function wikiImage(title: string): Promise<string | null> {
  if (title in mem) return mem[title]
  const s = stored(); if (s[title]) return (mem[title] = s[title])
  let url: string | null = null
  try {
    const a = await (await fetch(q(title, 'prop=pageimages&piprop=thumbnail&pithumbsize=400'))).json()
    url = (Object.values(a?.query?.pages ?? {}) as { thumbnail?: { source?: string } }[])[0]?.thumbnail?.source ?? null
    if (!url) {
      const b = await (await fetch(q(title, 'generator=images&gimlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=400'))).json()
      const files = (Object.values(b?.query?.pages ?? {}) as { title: string; imageinfo?: { thumburl?: string; url?: string }[] }[]).filter(p => IMG.test(p.title))
      const token = title.replace(/_/g, ' ').toLowerCase().split(/[ ()]/)[0]
      const pick = files.find(p => p.title.toLowerCase().includes(token)) ?? files[0]
      url = pick?.imageinfo?.[0]?.thumburl ?? pick?.imageinfo?.[0]?.url ?? null
    }
  } catch { url = null }
  mem[title] = url
  if (url) { try { localStorage.setItem(KEY, JSON.stringify({ ...stored(), [title]: url })) } catch { /* sem storage */ } }
  return url
}
export const titleFromUrl = (u?: string) => { const m = u && /hollowknight\.wiki\/w\/([^?#]+)/.exec(u); return m ? decodeURIComponent(m[1]) : undefined }
