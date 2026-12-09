// Converte o "playerData" do save do Hollow Knight em ids do guia. Só marca o que o save confirma (nunca desmarca).
type PD = Record<string, unknown>
export interface SaveResult { done: Record<string, boolean>; counts: Record<string, number>; matched: number }
const FLAGS: [string, string[]][] = [
 ['hasDash', ['ab-mothwing', 'c1-mothwing']], ['hasWalljump', ['ab-mantis', 'c1-mantis']], ['hasSuperDash', ['ab-crystal', 'c2-heart']], ['hasDoubleJump', ['ab-monarch', 'c5-wings']],
 ['hasAcidArmour', ['ab-isma', 'c4-tear']], ['hasShadowDash', ['ab-shade', 'c7-shade']], ['hasDreamNail', ['ab-dream', 'c3-dreamnail']], ['dreamNailUpgraded', ['ab-awoken', 'c3-essence']],
 ['hasDreamGate', ['ab-dreamgate']], ['hasKingsBrand', ['c7-brand']], ['hasCyclone', ['art-cyclone']], ['hasDashSlash', ['art-dash']], ['hasUpwardSlash', ['art-great']],
 ['lurienDefeated', ['c9-lurien']], ['monomonDefeated', ['c9-monomon']], ['hegemolDefeated', ['c9-herrah']],
 ['killedFalseKnight', ['b-falseknight']], ['killedHornet', ['b-hornet1']], ['hornetOutskirtsDefeated', ['b-hornet2', 'c7-hornet']], ['killedMageLord', ['b-soulmaster', 'c1-soulmaster']],
 ['killedInfectedKnight', ['b-vessel', 'c5-vessel']], ['killedBlackKnight', ['b-watchers']], ['killedMegaJellyfish', ['b-uumuu']], ['killedTraitorLord', ['b-traitor', 'c6-traitor']],
 ['killedHollowKnight', ['b-hollow', 'c13-hk']], ['killedFinalBoss', ['b-radiance', 'c13-radiance']], ['defeatedMantisLords', ['b-mantis']], ['killedDungDefender', ['b-dung', 'c4-dung']],
 ['killedMimicSpider', ['b-nosk', 'c8-nosk']], ['killedMawlek', ['b-mawlek']], ['killedHiveKnight', ['b-hive']], ['killedBigFly', ['b-gruz']], ['collectorDefeated', ['b-collector']],
 ['killedGrimm', ['x-grimm']], ['killedNightmareGrimm', ['x-nkg']], ['destroyedNightmareLantern', ['grimm-banish']], ['killedFailedChampion', ['d-failed']], ['killedLostKin', ['d-lostkin']],
 ['killedWhiteDefender', ['x-whitedefender']], ['killedGreyPrince', ['x-greyprince']], ['killedGhostXero', ['w-xero']], ['killedGhostAladar', ['w-gorb']], ['killedGhostHu', ['w-hu']],
 ['killedGhostMarmu', ['w-marmu']], ['killedGhostNoEyes', ['w-noeyes']], ['killedGhostGalien', ['w-galien']], ['killedGhostMarkoth', ['w-markoth']],
 ['colosseumBronzeCompleted', ['notch-7']], ['colosseumSilverCompleted', ['ore-colosseum']], ['colosseumGoldCompleted', ['col-fool']], ['hasGodfinder', ['god-tuner']],
 ['slyShellFrag1', ['mask-sly1']], ['slyShellFrag2', ['mask-sly2']], ['slyShellFrag3', ['mask-sly3']], ['slyShellFrag4', ['mask-sly4']], ['slyVesselFrag1', ['vessel-sly1']], ['slyVesselFrag2', ['vessel-sly2']],
 ['salubraNotch1', ['notch-1']], ['salubraNotch2', ['notch-2']], ['salubraNotch3', ['notch-3']], ['salubraNotch4', ['notch-4']]]
const LEVELS: [string, number, string[]][] = [
 ['fireballLevel', 1, ['sp-vengeful', 'c1-vengeful']], ['fireballLevel', 2, ['sp-shadesoul']], ['quakeLevel', 1, ['sp-dive']], ['quakeLevel', 2, ['sp-dark', 'c2-dive']],
 ['screamLevel', 1, ['sp-wraiths', 'c6-wraiths']], ['screamLevel', 2, ['sp-shriek', 'c7-shriek']],
 ['nailSmithUpgrades', 1, ['nail-1']], ['nailSmithUpgrades', 2, ['nail-2']], ['nailSmithUpgrades', 3, ['nail-3']], ['nailSmithUpgrades', 4, ['nail-4', 'c10-pure']]]
const PANTHEONS = ['pan-master', 'pan-artist', 'pan-sage', 'pan-knight', 'pan-hallownest']
// Número do amuleto no jogo (gotCharm_N) -> id do guia.
export const CHARM_BY_NUMBER = ['', 'gathering-swarm', 'wayward-compass', 'grubsong', 'stalwart-shell', 'baldur-shell', 'fury-of-the-fallen', 'quick-focus', 'lifeblood-heart', 'lifeblood-core', 'defenders-crest',
 'flukenest', 'thorns-of-agony', 'mark-of-pride', 'steady-body', 'heavy-blow', 'sharp-shadow', 'spore-shroom', 'longnail', 'shaman-stone', 'soul-catcher', 'soul-eater', 'glowing-womb', 'fragile-heart',
 'fragile-greed', 'fragile-strength', 'nailmasters-glory', 'jonis-blessing', 'shape-of-unn', 'hiveblood', 'dream-wielder', 'dashmaster', 'quick-slash', 'spell-twister', 'deep-focus', 'grubberflys-elegy',
 'kingsoul', 'sprintmaster', 'dreamshield', 'weaversong', 'grimmchild']
const ESSENCE: [number, string][] = [[100, 'ess-100'], [200, 'ess-200'], [500, 'ess-500'], [600, 'ess-600'], [2400, 'ess-2400']]
const n = (v: unknown) => (typeof v === 'number' ? v : 0)
export function mapSave(pd: PD): SaveResult {
  const done: Record<string, boolean> = {}, counts: Record<string, number> = {}
  let matched = 0
  const on = (ids: string[]) => ids.forEach(i => { done[i] = true })
  for (const [k, ids] of FLAGS) { if (k in pd) { matched++; if (pd[k] === true) on(ids) } }
  for (const [k, lv, ids] of LEVELS) { if (k in pd && n(pd[k]) >= lv) on(ids) }
  for (let c = 1; c <= 40; c++) {
    const k = `gotCharm_${c}`; if (!(k in pd)) continue
    matched++; if (pd[k] !== true) continue
    if (c === 36) { if (n(pd.royalCharmState) >= 4) on(['own:void-heart']); else on(['own:kingsoul']) }
    else if (c === 40) on([pd.destroyedNightmareLantern === true ? 'own:carefree-melody' : 'own:grimmchild'])
    else on(['own:' + CHARM_BY_NUMBER[c]])
  }
  if (n(pd.royalCharmState) >= 4) on(['c12-voidheart'])
  PANTHEONS.forEach((id, i) => { const t = pd[`bossDoorStateTier${i + 1}`] as { completed?: boolean } | undefined; if (t) { matched++; if (t.completed === true) on([id]) } })
  const essence = n(pd.dreamOrbs) + n(pd.dreamOrbsSpent); ESSENCE.forEach(([t, id]) => { if (essence >= t) on([id]) })
  if ('maxHealthBase' in pd) { matched++; counts.saveMask = Math.max(0, (n(pd.maxHealthBase) - 5) * 4 + n(pd.heartPieces)) }
  if ('MPReserveMax' in pd) { matched++; counts.saveVessel = Math.max(0, Math.round(n(pd.MPReserveMax) / 33) * 3 + n(pd.vesselFragments)) }
  if ('charmSlots' in pd) { matched++; counts.saveNotches = Math.max(0, n(pd.charmSlots) - 3) }
  if ('grubsCollected' in pd) { matched++; counts.grubs = n(pd.grubsCollected) }
  if ('completionPercentage' in pd) counts.saveCompletion = Math.round(n(pd.completionPercentage))
  return { done, counts, matched }
}

// ---- Explorador do save: itens coletados e de onde (sceneData do save) ----
export type SceneKind = 'grub' | 'mask' | 'vessel' | 'notch' | 'ore' | 'outro'
export interface SceneItem { kind: SceneKind; id: string; scene: string; region: string; got: boolean }
// Prefixo do nome da cena (sala) -> região do jogo.
const REGIONS: [RegExp, string][] = [
 [/^Tutorial/i, 'King\'s Pass'], [/^Town|^Room_(shop|Town|Bretta|mapper|Ouiji|nailsmith|temple|Sly|Charm_Shop|Slug_Shaman)/i, 'Dirtmouth'], [/^Crossroads/i, 'Encruzilhadas Esquecidas'], [/^Fungus1/i, 'Caminho Verde'],
 [/^Fungus2/i, 'Wastes Fúngicos'], [/^Fungus3/i, 'Fog Canyon / Jardim da Rainha'], [/^Cliffs/i, 'Howling Cliffs'], [/^Ruins/i, 'Cidade das Lágrimas'], [/^RestingGrounds/i, 'Campos de Repouso'],
 [/^Mines/i, 'Pico de Cristal'], [/^Waterways/i, 'Hidrovias Reais'], [/^Deepnest_East/i, 'Borda do Reino'], [/^Deepnest/i, 'Deepnest'], [/^Abyss|^Room_Final/i, 'Abismo'], [/^Hive/i, 'Colmeia (The Hive)'],
 [/^White_Palace/i, 'Palácio Branco'], [/^Room_Colosseum/i, 'Coliseu dos Tolos'], [/^Grimm/i, 'Trupe Grimm'], [/^GG_/i, 'Godhome'], [/^Dream/i, 'Sonhos']]
export const regionOf = (scene: string) => REGIONS.find(([re]) => re.test(scene))?.[1] ?? 'Outros'
const kindOf = (id: string): SceneKind => /grub/i.test(id) ? 'grub' : /heart.?piece|mask.?shard/i.test(id) ? 'mask' : /vessel.?frag/i.test(id) ? 'vessel' : /notch/i.test(id) ? 'notch' : /pale.?ore/i.test(id) ? 'ore' : 'outro'
type Row = { id?: string; sceneName?: string; activated?: boolean; value?: number }
export function scanScenes(sd: unknown): SceneItem[] {
  const s = sd as { persistentBoolItems?: Row[]; persistentIntItems?: Row[] } | null | undefined
  const out: SceneItem[] = []
  for (const r of s?.persistentBoolItems ?? []) if (r.id && r.sceneName) out.push({ kind: kindOf(r.id), id: r.id, scene: r.sceneName, region: regionOf(r.sceneName), got: r.activated === true })
  for (const r of s?.persistentIntItems ?? []) if (r.id && r.sceneName) out.push({ kind: kindOf(r.id), id: r.id, scene: r.sceneName, region: regionOf(r.sceneName), got: (r.value ?? 0) > 0 })
  return out
}
