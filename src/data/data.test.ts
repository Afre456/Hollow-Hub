import { describe, it, expect } from 'vitest'
import { chapters } from './index'
import { maskShards, vesselFragments, paleOre, notches, essence } from './collectibles'
import { charms, exclusive, presets } from './charms'
import { bossGroups } from './bosses'
import { abilities } from './abilities'
import { nailArts, nailUpgrades } from './nail'

const allIds = (xs: { id: string }[]) => xs.map(x => x.id)
const unique = (xs: string[]) => new Set(xs).size === xs.length

describe('dados do guia', () => {
  it('objetivos da rota têm ids únicos e campos preenchidos', () => {
    const objs = chapters.flatMap(c => c.objectives)
    expect(unique(allIds(objs))).toBe(true)
    objs.forEach(o => { expect(o.name && o.description && o.region && o.prerequisites && o.reward).toBeTruthy() })
    expect(chapters).toHaveLength(17)
  })
  it('totais dos colecionáveis batem com a wiki', () => {
    expect(maskShards.items).toHaveLength(16); expect(maskShards.total).toBe(16)
    expect(vesselFragments.items).toHaveLength(9); expect(vesselFragments.total).toBe(9)
    expect(paleOre.items).toHaveLength(6); expect(notches.items).toHaveLength(8)
    const all = [maskShards, vesselFragments, paleOre, notches].flatMap(g => g.items)
    expect(unique(allIds(all))).toBe(true)
  })
  it('essência compartilha ids com os grupos (sem contar em dobro)', () => {
    const ids = new Set([maskShards, vesselFragments, paleOre].flatMap(g => g.items.map(i => i.id)))
    ;['ore-seer', 'vessel-seer', 'mask-seer'].forEach(id => { expect(ids.has(id)).toBe(true); expect(essence.some(e => e.id === id)).toBe(true) })
    expect(essence.map(e => e.at)).toEqual([...essence.map(e => e.at)].sort((a, b) => a - b))
  })
  it('45 amuletos, exclusões e combinações válidas (limite de 11 entalhes)', () => {
    expect(charms).toHaveLength(45); expect(unique(allIds(charms))).toBe(true)
    exclusive.flat().forEach(id => expect(charms.some(c => c.id === id)).toBe(true))
    presets.forEach(p => {
      const cs = p.ids.map(id => { const c = charms.find(x => x.id === id); expect(c).toBeTruthy(); return c! })
      expect(cs.reduce((s, c) => s + c.cost, 0)).toBeLessThanOrEqual(11)
      exclusive.forEach(g => expect(g.filter(id => p.ids.includes(id)).length).toBeLessThanOrEqual(1))
    })
  })
  it('chefes, habilidades e ferrão com ids únicos', () => {
    const ids = [...bossGroups.flatMap(g => g.bosses), ...abilities, ...nailArts, ...nailUpgrades].map(x => x.id)
    expect(unique(ids)).toBe(true)
    expect(bossGroups.find(g => g.id === 'warriors')!.bosses.reduce((s, b) => s + (b.essence ?? 0), 0)).toBe(1100)
  })
  it('links da wiki usam o domínio oficial', () => {
    const urls = [...chapters.flatMap(c => c.objectives).map(o => o.wiki?.url), ...charms.map(c => c.page), ...abilities.map(a => a.page)].filter(Boolean) as string[]
    urls.forEach(u => expect(u.startsWith('https://hollowknight.wiki/w/')).toBe(true))
  })
})

import { groups, maxPct } from './completion'
describe('completude 112%', () => {
  it('soma 100% do jogo base e 12% de conteúdo extra', () => {
    expect(maxPct(groups.filter(g => !g.dlc))).toBe(100)
    expect(maxPct(groups.filter(g => g.dlc))).toBe(12)
    expect(groups.find(g => g.id === 'charms')!.entries).toHaveLength(36)
  })
  it('os ids de amuletos usados existem', () => {
    const ids = new Set(charms.map(c => c.id))
    groups.find(g => g.id === 'charms')!.entries.forEach(en => en.any!.forEach(a => expect(ids.has(a.replace('own:', ''))).toBe(true)))
  })
})
