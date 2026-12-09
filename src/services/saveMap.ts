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
 ['colosseumBronzeCompleted', ['notch-7']], ['colosseumSilverCompleted', ['ore-colosseum']], ['colosseumGoldCompleted', ['col-fool']], ['hasGodfinder', ['god-tuner']]]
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
