import { maskShards, vesselFragments } from './collectibles'
// Tabela de completude (hollowknight.wiki/w/Completion_(Hollow_Knight)): base = 100%, conteúdo extra gratuito = +12% (112%).
export interface CEntry { label: string; pct: number; any?: string[]; derived?: 'mask' | 'vessel'; n?: number; page?: string }
export interface CGroup { id: string; title: string; dlc?: boolean; entries: CEntry[] }
const page = (l: string) => l.split('/')[0].trim().replace(/ /g, '_').replace(/'/g, '%27')
const e = (label: string, any: string[], pct = 1, pg?: string): CEntry => ({ label, pct, any, page: pg ?? page(label) })
const own = (...ids: string[]) => ids.map(i => 'own:' + i)
const ch = (label: string, ...ids: string[]) => e(label, own(...ids))
export const groups: CGroup[] = [
 { id: 'bosses', title: 'Chefes (14%)', entries: [e('Broken Vessel', ['b-vessel']), e('Brooding Mawlek', ['b-mawlek']), e('The Collector', ['b-collector']), e('Dung Defender', ['b-dung']), e('False Knight', ['b-falseknight']),
  e('Gruz Mother', ['b-gruz']), e('Hornet Protector', ['b-hornet1']), e('Hornet Sentinel', ['b-hornet2']), e('Mantis Lords', ['b-mantis']), e('Nosk', ['b-nosk']), e('Soul Master', ['b-soulmaster']),
  e('Traitor Lord', ['b-traitor']), e('Uumuu', ['b-uumuu']), e('Watcher Knight', ['b-watchers'], 1, 'Watcher_Knights')] },
 { id: 'charms', title: 'Amuletos (36%)', entries: [ch('Wayward Compass', 'wayward-compass'), ch('Gathering Swarm', 'gathering-swarm'), ch('Stalwart Shell', 'stalwart-shell'), ch('Soul Catcher', 'soul-catcher'), ch('Shaman Stone', 'shaman-stone'),
  ch('Soul Eater', 'soul-eater'), ch('Dashmaster', 'dashmaster'), ch('Thorns of Agony', 'thorns-of-agony'), ch('Fury of the Fallen', 'fury-of-the-fallen'), ch('Fragile/Unbreakable Heart', 'fragile-heart', 'unbreakable-heart'),
  ch('Fragile/Unbreakable Greed', 'fragile-greed', 'unbreakable-greed'), ch('Fragile/Unbreakable Strength', 'fragile-strength', 'unbreakable-strength'), ch('Spell Twister', 'spell-twister'), ch('Steady Body', 'steady-body'),
  ch('Heavy Blow', 'heavy-blow'), ch('Quick Slash', 'quick-slash'), ch('Longnail', 'longnail'), ch('Mark of Pride', 'mark-of-pride'), ch('Baldur Shell', 'baldur-shell'), ch('Flukenest', 'flukenest'),
  ch('Defender\'s Crest', 'defenders-crest'), ch('Glowing Womb', 'glowing-womb'), ch('Quick Focus', 'quick-focus'), ch('Deep Focus', 'deep-focus'), ch('Lifeblood Heart', 'lifeblood-heart'), ch('Lifeblood Core', 'lifeblood-core'),
  ch('Joni\'s Blessing', 'jonis-blessing'), ch('Grubsong', 'grubsong'), ch('Grubberfly\'s Elegy', 'grubberflys-elegy'), ch('Hiveblood', 'hiveblood'), ch('Spore Shroom', 'spore-shroom'), ch('Sharp Shadow', 'sharp-shadow'),
  ch('Shape of Unn', 'shape-of-unn'), ch('Nailmaster\'s Glory', 'nailmasters-glory'), ch('Dream Wielder', 'dream-wielder'), ch('Kingsoul/Void Heart', 'kingsoul', 'void-heart')] },
 { id: 'colosseum', title: 'Coliseu dos Tolos (3%)', entries: [e('Trial of the Warrior', ['notch-7']), e('Trial of the Conqueror', ['ore-colosseum']), e('Trial of the Fool', ['col-fool'])] },
 { id: 'dreamers', title: 'Sonhadores (3%)', entries: [e('Herrah the Beast', ['c9-herrah'], 1, 'Herrah'), e('Lurien the Watcher', ['c9-lurien'], 1, 'Lurien'), e('Monomon the Teacher', ['c9-monomon'], 1, 'Monomon_the_Teacher')] },
 { id: 'dream', title: 'Ferrão dos Sonhos e essência (3%)', entries: [e('Dream Nail', ['ab-dream']), e('Despertar o Ferrão dos Sonhos (1800 de essência)', ['ab-awoken'], 1, 'Dream_Nail'), e('Ouvir as últimas palavras da Vidente (2400 de essência)', ['ess-2400'], 1, 'Seer')] },
 { id: 'equipment', title: 'Equipamento (14%)', entries: [e('Crystal Heart', ['ab-crystal'], 2), e('Isma\'s Tear', ['ab-isma'], 2), e('King\'s Brand', ['c7-brand'], 2), e('Mantis Claw', ['ab-mantis'], 2), e('Monarch Wings', ['ab-monarch'], 2), e('Mothwing Cloak', ['ab-mothwing'], 2), e('Shade Cloak', ['ab-shade'], 2)] },
 { id: 'mask', title: 'Fragmentos de máscara (4%)', entries: [1, 2, 3, 4].map(n => ({ label: `Máscara extra ${n} (${4 * n} fragmentos no total)`, pct: 1, derived: 'mask' as const, n })) },
 { id: 'arts', title: 'Artes do Ferrão (3%)', entries: [e('Cyclone Slash', ['art-cyclone']), e('Dash Slash', ['art-dash']), e('Great Slash', ['art-great'])] },
 { id: 'nail', title: 'Melhorias do ferrão (4%)', entries: [e('Ferrão Afiado', ['nail-1'], 1, 'Nail'), e('Ferrão Canalizado', ['nail-2'], 1, 'Nail'), e('Ferrão Enrolado', ['nail-3'], 1, 'Nail'), e('Ferrão Puro', ['nail-4'], 1, 'Nail')] },
 { id: 'spells', title: 'Feitiços (6%)', entries: [e('Desolate Dive', ['sp-dive']), e('Descending Dark', ['sp-dark']), e('Howling Wraiths', ['sp-wraiths']), e('Abyss Shriek', ['sp-shriek']), e('Vengeful Spirit', ['sp-vengeful']), e('Shade Soul', ['sp-shadesoul'])] },
 { id: 'vessel', title: 'Fragmentos de receptáculo (3%)', entries: [1, 2, 3].map(n => ({ label: `Receptáculo extra ${n} (${3 * n} fragmentos no total)`, pct: 1, derived: 'vessel' as const, n })) },
 { id: 'warriors', title: 'Guerreiros dos Sonhos (7%)', entries: [e('Elder Hu', ['w-hu']), e('Galien', ['w-galien']), e('Gorb', ['w-gorb']), e('Markoth', ['w-markoth']), e('Marmu', ['w-marmu']), e('No Eyes', ['w-noeyes']), e('Xero', ['w-xero'])] },
 { id: 'grimm', title: 'Conteúdo extra: Grimm Troupe e Hidden Dreams (6%)', dlc: true, entries: [ch('Dreamshield', 'dreamshield'), e('Grimmchild/Carefree Melody', own('grimmchild', 'carefree-melody'), 1, 'Grimmchild'), ch('Sprintmaster', 'sprintmaster'),
  ch('Weaversong', 'weaversong'), e('Troupe Master Grimm', ['x-grimm']), e('Nightmare King Grimm ou Banimento', ['x-nkg', 'grimm-banish'], 1, 'Grimm_Troupe_(Quest)')] },
 { id: 'life', title: 'Conteúdo extra: Lifeblood (1%)', dlc: true, entries: [e('Hive Knight', ['b-hive'])] },
 { id: 'god', title: 'Conteúdo extra: Godmaster (5%)', dlc: true, entries: [e('Godtuner', ['god-tuner']), e('Pantheon of the Master', ['pan-master'], 1, 'Pantheons'), e('Pantheon of the Artist', ['pan-artist'], 1, 'Pantheons'), e('Pantheon of the Sage', ['pan-sage'], 1, 'Pantheons'), e('Pantheon of the Knight', ['pan-knight'], 1, 'Pantheons')] }]
export const effectiveDone = (done: Record<string, boolean>, counts: Record<string, number>): Record<string, boolean> =>
  ({ ...done, 'mask-grubfather': !!done['mask-grubfather'] || (counts.grubs ?? 0) >= 5, 'ore-grubfather': !!done['ore-grubfather'] || (counts.grubs ?? 0) >= 31 })
export function entryDone(en: CEntry, d: Record<string, boolean>, counts: Record<string, number> = {}): boolean {
  if (en.derived) { const g = en.derived === 'mask' ? maskShards : vesselFragments; const have = Math.max(g.items.filter(i => d[i.id]).length, counts[en.derived === 'mask' ? 'saveMask' : 'saveVessel'] ?? 0); return have >= (en.derived === 'mask' ? 4 : 3) * (en.n ?? 1) }
  return !!en.any?.some(k => d[k])
}
export const sum = (gs: CGroup[], d: Record<string, boolean>, counts: Record<string, number> = {}) => gs.flatMap(g => g.entries).filter(en => entryDone(en, d, counts)).reduce((s, en) => s + en.pct, 0)
export const maxPct = (gs: CGroup[]) => gs.flatMap(g => g.entries).reduce((s, en) => s + en.pct, 0)
