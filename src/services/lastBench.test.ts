import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { BENCHES } from '../data/benches'
import { lastBenchFromSave, benchForMap } from './lastBench'
describe('último banco', () => {
  it('chaves únicas e ícones do mapa sem repetição', () => {
    const k = BENCHES.map(b => `${b.scene}|${b.marker}`); expect(new Set(k).size).toBe(k.length)
    const u = BENCHES.filter(b => b.uid !== undefined).map(b => b.uid); expect(new Set(u).size).toBe(u.length)
  })
  it('cada posição bate com o ícone de banco do mapa (guarda contra o mapa mudar)', () => {
    const js = readFileSync('public/map/hkMap.js', 'utf8'), bad: string[] = []
    for (const b of BENCHES.filter(x => x.uid !== undefined)) {
      const m = new RegExp(`\\{[^{}]*"uid":${b.uid}(?=[,}])[^{}]*\\}`).exec(js)   // o ícone é um objeto simples; a ordem dos campos varia
      const o = m ? (JSON.parse(m[0]) as { name?: string; pos?: number[]; pos2?: number[] }) : null
      if (!o || o.name !== 'Bench' || o.pos?.join() !== b.pos?.join() || (b.pos2 && o.pos2?.join() !== b.pos2.join())) bad.push(`${b.name} uid ${b.uid}`)
    }
    expect(bad).toEqual([])
  })
  it('lê o banco do save', () => {
    const d = lastBenchFromSave({ respawnScene: 'Town', respawnMarkerName: 'RestBench' })!
    expect(d.label).toBe('Dirtmouth'); expect(d.bench?.uid).toBe(21); expect(benchForMap(d)?.pos).toEqual(d.bench?.pos)
    expect(lastBenchFromSave({ respawnScene: 'Fungus3_50', respawnMarkerName: 'RestBench' })?.bench?.uid).toBe(22)   // Toll dos Jardins (o mapa confirma pelo flag)
    const marcador = lastBenchFromSave({ respawnScene: 'Crossroads_47', respawnMarkerName: 'Outro' }); expect(marcador?.bench?.name).toBe('Stag')   // marcador desconhecido: cai para a sala
    const sem = lastBenchFromSave({ respawnScene: 'Room_nailmaster', respawnMarkerName: 'RestBench' })!; expect(sem.bench?.name).toBe('Mato'); expect(benchForMap(sem)).toBeNull()   // sem posição segura: sem marcador
    const desconhecido = lastBenchFromSave({ respawnScene: 'Sala_Que_Nao_Existe' })!; expect(desconhecido.bench).toBeNull(); expect(desconhecido.area).toContain('Sala_Que_Nao_Existe')
    expect(lastBenchFromSave({})).toBeNull(); expect(lastBenchFromSave(null)).toBeNull()
  })
})
