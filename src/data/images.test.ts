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
  it('toda aba tem ícone em public/img/nav', () => {
    const abas = ['mapas', 'rota', 'completude', 'colecionaveis', 'amuletos', 'ferrao', 'chefes', 'habilidades']
    expect(abas.filter(a => !existsSync(`public/img/nav/${a}.webp`))).toEqual([])
  })
  it('ícone e capa do app existem (Windows, web e Android)', () => {
    const arq = ['build/icon.png', 'public/icon.png', 'public/img/capa.webp', ...['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'].flatMap(d => [`build/android-icons/mipmap-${d}/ic_launcher.png`, `build/android-icons/mipmap-${d}/ic_launcher_foreground.png`])]
    expect(arq.filter(a => !existsSync(a))).toEqual([])
  })
  it('imagens de reserva das categorias do save existem', () => {
    const arq = ['054', '062', '091', '055', '051'].map(n => `public/img/${n}.webp`).concat(['mapas', 'amuletos', 'habilidades'].map(n => `public/img/nav/${n}.webp`))
    expect(arq.filter(a => !existsSync(a))).toEqual([])
  })
  it('as 15 categorias do save têm imagem própria em src/assets/jogo', () => {
    const ids = ['grub', 'mask', 'vessel', 'notch', 'ore', 'journal', 'seal', 'idol', 'egg', 'rancid', 'maps', 'pins', 'charms', 'abilities', 'keys']
    expect(ids.filter(i => !existsSync(`src/assets/jogo/${i}.webp`))).toEqual([])
  })
})
