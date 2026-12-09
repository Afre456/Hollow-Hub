// Relatório detalhado do save do Hollow Knight: o que foi pego, onde (sala/região) e o que falta.
// Fontes: playerData (flags e contadores) + sceneData (objetos persistentes por sala). Somente leitura.
import { LOCATIONS, type Loc, type LocKind } from '../data/hkLocations'
type PD = Record<string, unknown>
type Row = { id?: string; sceneName?: string; activated?: boolean; value?: number }
export interface Entry { name: string; region: string; scene?: string; got: boolean; guideId?: string; note?: string }
export interface Section { id: string; title: string; got: number; total: number; entries: Entry[]; note?: string }
export interface Report { sections: Section[]; done: Record<string, boolean>; counts: Record<string, number>; unmapped: string[]; version?: string; warnings: string[] }
const b = (pd: PD, k: string) => pd[k] === true
const n = (pd: PD, k: string) => (typeof pd[k] === 'number' ? (pd[k] as number) : 0)
const list = (pd: PD, k: string): string[] => (Array.isArray(pd[k]) ? (pd[k] as unknown[]).filter((x): x is string => typeof x === 'string') : [])
const KIND_RE: Record<string, RegExp> = { grub: /grub/i, mask: /heart.?piece|mask/i, vessel: /vessel/i, notch: /notch|shiny/i, ore: /ore|shiny/i, journal: /journal|shiny|relic|trinket/i, seal: /seal|shiny|relic|trinket/i, idol: /idol|shiny|relic|trinket/i, egg: /egg|shiny|relic|trinket/i, rancid: /egg|rancid/i }
// Nomes alternativos de campos do save (a Team Cherry mudou alguns entre versões): o primeiro que existir vale.
const alt = (pd: PD, ...keys: string[]) => keys.some(k => pd[k] === true)
export function buildReport(playerData: PD, sceneData: unknown): Report {
  const pd = playerData ?? {}
  const sd = (sceneData ?? {}) as { persistentBoolItems?: Row[]; persistentIntItems?: Row[] }
  const bools = (sd.persistentBoolItems ?? []).filter(r => r.id && r.sceneName)
  const ints = (sd.persistentIntItems ?? []).filter(r => r.id && r.sceneName)
  const done: Record<string, boolean> = {}, counts: Record<string, number> = {}, warnings: string[] = []
  const hits = (loc: Loc) => bools.filter(r => r.sceneName === loc.s && r.activated === true && KIND_RE[loc.k].test(r.id!)).length + ints.filter(r => r.sceneName === loc.s && (r.value ?? 0) > 0 && KIND_RE[loc.k].test(r.id!)).length
  // ---- larvas: por sala, pela lista de salas com larvas resgatadas e/ou jarros ativados ----
  const rescued = list(pd, 'scenesGrubRescued')
  const grubLocs = LOCATIONS.filter(l => l.k === 'grub')
  const byScene: Record<string, Loc[]> = {}; grubLocs.forEach(l => (byScene[l.s] ??= []).push(l))
  const gotGrub = new Set<Loc>()
  for (const [scene, ls] of Object.entries(byScene)) {
    const fromList = rescued.filter(s => s === scene).length
    const fromJars = bools.filter(r => r.sceneName === scene && r.activated === true && /grub/i.test(r.id!)).length
    const c = Math.min(ls.length, Math.max(fromList, fromJars)); ls.slice(0, c).forEach(l => gotGrub.add(l))
  }
  const total = n(pd, 'grubsCollected'); if ('grubsCollected' in pd) counts.grubs = total
  if ('grubsCollected' in pd && gotGrub.size !== total) warnings.push(`Larvas: o jogo conta ${total}, mas só consegui localizar ${gotGrub.size} por sala (as 2 larvas da Torre do Amor/Collector têm um erro conhecido no registro do jogo). O total do jogo é o que vale.`)
  const sec = (id: string, title: string, kinds: LocKind[], gotFn: (l: Loc) => boolean, note?: string): Section => {
    const ls = LOCATIONS.filter(l => kinds.includes(l.k) && !/^(Seer|5 Grubs|Grubs)$/.test(l.n)), entries = ls.map(l => ({ name: l.n, region: l.r, scene: l.s, got: gotFn(l), guideId: l.g }))
    return { id, title, got: entries.filter(e => e.got).length, total: entries.length, entries, note }
  }
  const sections: Section[] = []
  const gs = sec('grub', 'Larvas', ['grub'], l => gotGrub.has(l), `Total registrado pelo jogo: ${total}/46.`); sections.push(gs)
  // ---- máscaras: fragmentos por sala + Sly + Grubfather + Vidente ----
  const mask = sec('mask', 'Fragmentos de máscara', ['mask'], l => hits(l) > 0)
  const extra: Entry[] = [1, 2, 3, 4].map(i => ({ name: `Sly (${i}º)`, region: 'Dirtmouth', scene: 'Room_shop', got: b(pd, `slyShellFrag${i}`), guideId: `mask-sly${i}` }))
  extra.push({ name: 'Grubfather (5 larvas)', region: 'Encruzilhadas Esquecidas', got: total >= 5, guideId: 'mask-grubfather' }, { name: 'Vidente (1500 de essência)', region: 'Campos de Repouso', got: n(pd, 'dreamOrbs') + n(pd, 'dreamOrbsSpent') >= 1500, guideId: 'mask-seer' })
  mask.entries = [...mask.entries, ...extra]; mask.total = mask.entries.length; mask.got = mask.entries.filter(e => e.got).length
  mask.note = `Máscara base no save: ${Math.max(0, (n(pd, 'maxHealthBase') - 5) * 4 + n(pd, 'heartPieces'))} fragmentos coletados (maxHealthBase ${n(pd, 'maxHealthBase')}, fragmentos soltos ${n(pd, 'heartPieces')}).`
  sections.push(mask)
  const ves = sec('vessel', 'Fragmentos de receptáculo', ['vessel'], l => hits(l) > 0)
  ves.entries.push(...[1, 2].map(i => ({ name: `Sly (${i}º)`, region: 'Dirtmouth', scene: 'Room_shop', got: b(pd, `slyVesselFrag${i}`), guideId: `vessel-sly${i}` })), { name: 'Vidente (700 de essência)', region: 'Campos de Repouso', got: n(pd, 'dreamOrbs') + n(pd, 'dreamOrbsSpent') >= 700, guideId: 'vessel-seer' })
  ves.total = ves.entries.length; ves.got = ves.entries.filter(e => e.got).length
  ves.note = `Receptáculo no save: ${Math.max(0, Math.round(n(pd, 'MPReserveMax') / 33) * 3 + n(pd, 'vesselFragments'))} fragmentos coletados.`
  sections.push(ves)
  const notch = sec('notch', 'Entalhes de amuleto', ['notch'], l => hits(l) > 0 || (l.g === 'notch-5' && alt(pd, 'notchFogCanyon')) || (l.g === 'notch-6' && alt(pd, 'notchShroomOgres')) || (l.g === 'notch-8' && alt(pd, 'gotGrimmNotch')) || (l.g === 'notch-7' && alt(pd, 'colosseumBronzeCompleted')))
  notch.entries.push(...[1, 2, 3, 4].map(i => ({ name: `Salubra (${i}º)`, region: 'Encruzilhadas Esquecidas', got: b(pd, `salubraNotch${i}`), guideId: `notch-${i}` })))
  notch.total = notch.entries.length; notch.got = notch.entries.filter(e => e.got).length; notch.note = `Entalhes totais no save: ${n(pd, 'charmSlots')} (3 iniciais + extras).`; sections.push(notch)
  const ore = sec('ore', 'Minério Pálido', ['ore'], l => hits(l) > 0 || (l.g === 'ore-colosseum' && alt(pd, 'colosseumSilverCompleted')))
  ore.entries.push({ name: 'Grubfather (31 larvas)', region: 'Encruzilhadas Esquecidas', got: total >= 31, guideId: 'ore-grubfather' }, { name: 'Vidente (300 de essência)', region: 'Campos de Repouso', got: n(pd, 'dreamOrbs') + n(pd, 'dreamOrbsSpent') >= 300, guideId: 'ore-seer' })
  ore.total = ore.entries.length; ore.got = ore.entries.filter(e => e.got).length; ore.note = `Melhorias do ferrão no save: ${n(pd, 'nailSmithUpgrades')}/4. Minério carregado: ${n(pd, 'ore')}.`; sections.push(ore)
  // ---- relíquias (contadores do jogo; os locais são prováveis) ----
  const rel = (id: string, title: string, kind: LocKind, key: string) => { const s = sec(id, title, [kind], l => hits(l) > 0, `Carregadas/vendidas no save: ${n(pd, key)} (coletado + vendido ao Lemm: ${n(pd, 'soldTrinket' + key.slice(-1))}).`); sections.push(s); counts['rel' + key.slice(-1)] = n(pd, key) + n(pd, 'soldTrinket' + key.slice(-1)) }
  rel('journal', 'Diários do Andarilho', 'journal', 'trinket1'); rel('seal', 'Selos de Hallownest', 'seal', 'trinket2'); rel('idol', 'Ídolos do Rei', 'idol', 'trinket3'); rel('egg', 'Ovos Arcanos', 'egg', 'trinket4')
  sections.push(sec('rancid', 'Ovos Rançosos', ['rancid'], l => hits(l) > 0, `Ovos rançosos carregados: ${n(pd, 'rancidEggs')}.`))
  // ---- mapas, amuletos, habilidades, passagens ----
  const flag = (name: string, k: string | string[], region = '', guideId?: string): Entry => ({ name, region, got: Array.isArray(k) ? alt(pd, ...k) : b(pd, k), guideId })
  const MAPS: [string, string][] = [['Encruzilhadas Esquecidas', 'mapCrossroads'], ['Caminho Verde', 'mapGreenpath'], ['Fog Canyon', 'mapFogCanyon'], ['Jardim da Rainha', 'mapRoyalGardens'], ['Wastes Fúngicos', 'mapFungalWastes'], ['Cidade das Lágrimas', 'mapCity'], ['Hidrovias Reais', 'mapWaterways'], ['Pico de Cristal', 'mapMines'], ['Deepnest', 'mapDeepnest'], ['Howling Cliffs', 'mapCliffs'], ['Borda do Reino', 'mapOutskirts'], ['Campos de Repouso', 'mapRestingGrounds'], ['Bacia Antiga', 'mapAbyss']]
  const mp = MAPS.map(([nm, k]) => flag('Mapa: ' + nm, k)); sections.push({ id: 'maps', title: 'Mapas comprados (Cornifer)', got: mp.filter(e => e.got).length, total: mp.length, entries: mp })
  const pins: Entry[] = [['Banco', 'hasPinBench'], ['Casulo', 'hasPinCocoon'], ['Planta dos Sonhos', 'hasPinDreamPlant'], ['Guardião', 'hasPinGuardian'], ['Loja', 'hasPinShop'], ['Spa', 'hasPinSpa'], ['Stag', 'hasPinStag'], ['Bonde', 'hasPinTram'], ['Fantasma', 'hasPinGhost'], ['Larva', 'hasPinGrub']].map(([nm, k]) => flag('Marcador: ' + nm, k)); sections.push({ id: 'pins', title: 'Marcadores do mapa (Iselda)', got: pins.filter(e => e.got).length, total: pins.length, entries: pins })
  const charms: Entry[] = []
  for (let c = 1; c <= 40; c++) charms.push({ name: charmName(c, pd), region: '', got: b(pd, `gotCharm_${c}`) })
  sections.push({ id: 'charms', title: 'Amuletos', got: charms.filter(e => e.got).length, total: 40, entries: charms, note: `Equipados agora: ${charms.filter((_, i) => b(pd, `equippedCharm_${i + 1}`)).length}.` })
  const spells = (nm: string, k: string, lv: string[]): Entry => ({ name: `${nm}: ${lv[Math.min(n(pd, k), lv.length - 1)] ?? lv[0]}`, region: '', got: n(pd, k) > 0 })
  const abil: Entry[] = [flag('Mothwing Cloak (Capa)', 'hasDash'), flag('Mantis Claw (Garra)', ['hasWalljump']), flag("Crystal Heart (Coração de Cristal)", 'hasSuperDash'), flag('Monarch Wings (Asas)', 'hasDoubleJump'), flag("Isma's Tear (Lágrima)", 'hasAcidArmour'), flag('Shade Cloak (Capa Sombria)', 'hasShadowDash'), flag('Dream Nail (Ferrão dos Sonhos)', 'hasDreamNail'), flag('Ferrão dos Sonhos desperto', 'dreamNailUpgraded'), flag('Dreamgate', 'hasDreamGate'), flag("King's Brand (Marca do Rei)", 'hasKingsBrand'),
    spells('Feitiço de alma', 'fireballLevel', ['—', 'Vengeful Spirit', 'Shade Soul']), spells('Mergulho', 'quakeLevel', ['—', 'Desolate Dive', 'Descending Dark']), spells('Grito', 'screamLevel', ['—', 'Howling Wraiths', 'Abyss Shriek']), flag('Cyclone Slash', 'hasCyclone'), flag('Dash Slash', 'hasDashSlash'), flag('Great Slash', 'hasUpwardSlash'), { name: `Melhoria do ferrão: ${n(pd, 'nailSmithUpgrades')}/4`, region: '', got: n(pd, 'nailSmithUpgrades') > 0 }]
  sections.push({ id: 'abilities', title: 'Habilidades e poderes', got: abil.filter(e => e.got).length, total: abil.length, entries: abil })
  const keys: Entry[] = [flag('Lanterna Lumafly', 'hasLantern'), flag('Passe do Bonde (Tram Pass)', 'hasTramPass'), flag('Chave da Cidade (City Crest)', 'hasCityKey'), flag('Chave do Lojista (Sly)', 'hasSlykey'), flag('Chave do Palácio Branco', 'hasWhiteKey'), flag('Chave do Amor', 'hasLoveKey'), flag('Passe do Elevador', 'hasElevatorPass'), flag('Diário do Caçador', 'hasJournal'), flag('Pena (Quill)', 'hasQuill'), flag('Godfinder', 'hasGodfinder'),
    { name: `Chaves simples: ${n(pd, 'simpleKeys')}`, region: '', got: n(pd, 'simpleKeys') > 0 }]
  sections.push({ id: 'keys', title: 'Passagens e chaves', got: keys.filter(e => e.got).length, total: keys.length, entries: keys })
  // ---- marca no guia ----
  for (const s of sections) for (const e of s.entries) if (e.guideId && e.got) done[e.guideId] = true
  // campos booleanos verdadeiros que o guia ainda não usa (para diagnóstico)
  const unmapped = Object.keys(pd).filter(k => pd[k] === true && !/^(gotCharm_|equippedCharm_|newCharm_|has|map|killed|opened|defeated)/.test(k)).slice(0, 200)
  if (!Object.keys(pd).length) warnings.push('playerData vazio: formato de save desconhecido.')
  return { sections, done, counts, unmapped, version: typeof pd.version === 'string' ? pd.version : undefined, warnings }
}
function charmName(c: number, pd: PD): string {
  const N = ['', 'Gathering Swarm', 'Wayward Compass', 'Grubsong', 'Stalwart Shell', 'Baldur Shell', 'Fury of the Fallen', 'Quick Focus', 'Lifeblood Heart', 'Lifeblood Core', "Defender's Crest", 'Flukenest', 'Thorns of Agony', 'Mark of Pride', 'Steady Body', 'Heavy Blow', 'Sharp Shadow', 'Spore Shroom', 'Longnail', 'Shaman Stone', 'Soul Catcher', 'Soul Eater', 'Glowing Womb', 'Fragile Heart', 'Fragile Greed', 'Fragile Strength', "Nailmaster's Glory", "Joni's Blessing", 'Shape of Unn', 'Hiveblood', 'Dream Wielder', 'Dashmaster', 'Quick Slash', 'Spell Twister', 'Deep Focus', "Grubberfly's Elegy", 'Kingsoul', 'Sprintmaster', 'Dreamshield', 'Weaversong', 'Grimmchild']
  if (c === 36 && n(pd, 'royalCharmState') >= 4) return 'Void Heart'
  if (c === 40 && pd.destroyedNightmareLantern === true) return 'Carefree Melody'
  return N[c] ?? `Amuleto ${c}`
}
