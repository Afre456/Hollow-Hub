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

import { mapSave, CHARM_BY_NUMBER } from '../services/saveMap'
import { essence as ess } from './collectibles'
describe('leitura do save', () => {
  it('converte campos do save em ids do guia', () => {
    const r = mapSave({ hasDash: true, fireballLevel: 2, gotCharm_1: true, gotCharm_36: true, royalCharmState: 4, maxHealthBase: 6, heartPieces: 2, MPReserveMax: 66, vesselFragments: 1, charmSlots: 6, killedFalseKnight: true, bossDoorStateTier1: { completed: true } })
    expect(r.done['ab-mothwing'] && r.done['sp-vengeful'] && r.done['sp-shadesoul'] && r.done['own:gathering-swarm'] && r.done['own:void-heart'] && r.done['b-falseknight'] && r.done['pan-master']).toBe(true)
    expect(r.counts.saveMask).toBe(6); expect(r.counts.saveVessel).toBe(7); expect(r.counts.saveNotches).toBe(3)
  })
  it('todo id gerado existe no guia', () => {
    const known = new Set<string>([...chapters.flatMap(c => c.objectives.map(o => o.id)), ...charms.map(c => 'own:' + c.id), ...bossGroups.flatMap(g => g.bosses.map(b => b.id)), ...abilities.map(a => a.id),
      ...nailArts.map(a => a.id), ...nailUpgrades.map(a => a.id), ...ess.map(e => e.id), ...groups.flatMap(g => g.entries.flatMap(en => en.any ?? []))])
    const all: Record<string, unknown> = { hasDash: true, hasWalljump: true, hasSuperDash: true, hasDoubleJump: true, hasAcidArmour: true, hasShadowDash: true, hasDreamNail: true, dreamNailUpgraded: true, hasDreamGate: true, hasKingsBrand: true,
      hasCyclone: true, hasDashSlash: true, hasUpwardSlash: true, lurienDefeated: true, monomonDefeated: true, hegemolDefeated: true, killedFalseKnight: true, killedHornet: true, hornetOutskirtsDefeated: true, killedMageLord: true,
      killedInfectedKnight: true, killedBlackKnight: true, killedMegaJellyfish: true, killedTraitorLord: true, killedHollowKnight: true, killedFinalBoss: true, defeatedMantisLords: true, killedDungDefender: true, killedMimicSpider: true,
      killedMawlek: true, killedHiveKnight: true, killedBigFly: true, collectorDefeated: true, killedGrimm: true, killedNightmareGrimm: true, destroyedNightmareLantern: true, killedFailedChampion: true, killedLostKin: true,
      killedWhiteDefender: true, killedGreyPrince: true, killedGhostXero: true, killedGhostAladar: true, killedGhostHu: true, killedGhostMarmu: true, killedGhostNoEyes: true, killedGhostGalien: true, killedGhostMarkoth: true,
      colosseumBronzeCompleted: true, colosseumSilverCompleted: true, colosseumGoldCompleted: true, hasGodfinder: true, fireballLevel: 2, quakeLevel: 2, screamLevel: 2, nailSmithUpgrades: 4, royalCharmState: 4, dreamOrbs: 3000,
      bossDoorStateTier1: { completed: true }, bossDoorStateTier2: { completed: true }, bossDoorStateTier3: { completed: true }, bossDoorStateTier4: { completed: true }, bossDoorStateTier5: { completed: true } }
    for (let c = 1; c <= 40; c++) all[`gotCharm_${c}`] = true
    Object.keys(mapSave(all).done).forEach(id => expect(known.has(id), id).toBe(true))
    expect(CHARM_BY_NUMBER).toHaveLength(41)
  })
})

import { scanScenes, regionOf } from '../services/saveMap'
describe('explorador do save', () => {
  it('agrupa itens por tipo e região', () => {
    const items = scanScenes({ persistentBoolItems: [{ id: 'Grub Bottle', sceneName: 'Crossroads_05', activated: true }, { id: 'Heart Piece', sceneName: 'Mines_20', activated: true }, { id: 'Lever', sceneName: 'Deepnest_East_03', activated: false }],
      persistentIntItems: [{ id: 'Vessel Fragment', sceneName: 'Fungus1_13', value: 1 }] })
    expect(items.find(i => i.kind === 'grub')?.region).toBe('Encruzilhadas Esquecidas')
    expect(items.find(i => i.kind === 'mask')?.region).toBe('Pico de Cristal')
    expect(items.find(i => i.kind === 'vessel')?.got).toBe(true)
    expect(regionOf('Deepnest_East_03')).toBe('Borda do Reino'); expect(regionOf('Deepnest_10')).toBe('Deepnest')
  })
})
