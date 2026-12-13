import { useSyncExternalStore } from 'react'
import { BENCHES, type Bench } from '../data/benches'
// Último banco em que o jogador salvou: vem de playerData.respawnScene + respawnMarkerName.
export interface LastBench { scene: string; marker: string; bench: Bench | null; label: string; area: string }
export function lastBenchFromSave(pd: Record<string, unknown> | null | undefined): LastBench | null {
  const scene = typeof pd?.respawnScene === 'string' ? pd.respawnScene : ''
  if (!scene) return null
  const marker = typeof pd?.respawnMarkerName === 'string' ? pd.respawnMarkerName : ''
  const bench = BENCHES.find(b => b.scene === scene && b.marker === marker) ?? BENCHES.find(b => b.scene === scene) ?? null
  return bench ? { scene, marker, bench, label: bench.name, area: bench.area } : { scene, marker, bench: null, label: 'Ponto de retorno', area: `sala ${scene}` }
}
/** Mensagem para o mapa (iframe): posição do marcador nas duas imagens de fundo; null = sem marcador. */
export const benchForMap = (lb: LastBench | null) => (lb?.bench?.pos ? { label: lb.bench.area === lb.bench.name ? lb.bench.name : `${lb.bench.name} (${lb.bench.area})`, pos: lb.bench.pos, pos2: lb.bench.pos2 ?? null } : null)
let cur: LastBench | null = null
const subs = new Set<() => void>()
export const setLastBench = (v: LastBench | null) => { if (JSON.stringify(v) !== JSON.stringify(cur)) { cur = v; subs.forEach(f => f()) } }
export const useLastBench = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => cur)
