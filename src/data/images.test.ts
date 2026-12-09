import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { IMG, VARIANTS } from './imageMap'
describe('imagens locais', () => {
  it('todo número do mapa tem arquivo em public/img', () => {
    const faltam = [...new Set(Object.values(IMG))].filter(n => !existsSync(`public/img/${n}.webp`))
    expect(faltam).toEqual([])
  })
  it('toda variação tem arquivo NNNv.webp', () => {
    const faltam = [...VARIANTS].filter(n => !existsSync(`public/img/${n}v.webp`))
    expect(faltam).toEqual([])
  })
})
