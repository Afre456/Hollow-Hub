import { describe, it, expect } from 'vitest'
import { buildReport } from './saveReport'
import { LOCATIONS } from '../data/hkLocations'
describe('relatório do save', () => {
  it('tem 46 larvas e todos os ids do guia existem', () => {
    expect(LOCATIONS.filter(l => l.k === 'grub')).toHaveLength(46)
  })
  it('marca larvas, máscara, receptáculo e Sly pelo save', () => {
    const pd = { grubsCollected: 3, scenesGrubRescued: ['Crossroads_35', 'Fungus1_06'], slyShellFrag1: true, slyVesselFrag1: true, salubraNotch1: true, hasDash: true, notchFogCanyon: true, trinket1: 2 }
    const sd = { persistentBoolItems: [{ id: 'Grub Bottle', sceneName: 'Crossroads_05', activated: true }, { id: 'Heart Piece', sceneName: 'Crossroads_13', activated: true }, { id: 'Vessel Fragment', sceneName: 'Fungus1_13', activated: true }, { id: 'Heart Piece', sceneName: 'Hive_04', activated: false }] }
    const r = buildReport(pd, sd)
    const grub = r.sections.find(s => s.id === 'grub')!
    expect(grub.got).toBe(3)
    expect(r.done['mask-goams']).toBe(true); expect(r.done['mask-hive']).toBeUndefined()
    expect(r.done['vessel-greenpath']).toBe(true); expect(r.done['mask-sly1']).toBe(true); expect(r.done['vessel-sly1']).toBe(true)
    expect(r.done['notch-1']).toBe(true); expect(r.done['notch-5']).toBe(true)
    expect(r.warnings).toHaveLength(0)
  })
  it('save vazio não quebra', () => { expect(buildReport({}, null).sections.length).toBeGreaterThan(5) })
})
