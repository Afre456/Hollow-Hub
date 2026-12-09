// Palavra-chave (no texto de "Local") -> página da wiki do lugar/NPC/chefe. Ordem: do mais específico ao mais geral.
export const PLACES: [string, string][] = [
 ['Grubhome', 'Grubhome'], ['Grubfather', 'Grubfather'], ['Salubra', 'Salubra'], ['Iselda', 'Iselda'], ['Leg Eater', 'Leg_Eater'], ['Divine', 'Divine'], ['Nymm', 'Nymm'], ['Sly', 'Sly'],
 ['Bretta', 'Bretta'], ['Grey Mourner', 'Grey_Mourner'], ['Snail Shaman', 'Snail_Shaman'], ['Ancestral Mound', 'Ancestral_Mound'], ['Overgrown Mound', 'Overgrown_Mound'],
 ['Crystallised Mound', 'Crystallised_Mound'], ['Beast\'s Den', 'Beast%27s_Den'], ['Teacher\'s Archives', 'Teacher%27s_Archives'], ['Watcher\'s Spire', 'Watcher%27s_Spire'],
 ['Soul Sanctum', 'Soul_Sanctum'], ['King\'s Station', 'King%27s_Station'], ['Queen\'s Station', 'Queen%27s_Station'], ['Stone Sanctuary', 'Stone_Sanctuary'], ['Stag Nest', 'Stag_Nest'],
 ['Lake of Unn', 'Lake_of_Unn'], ['Fog Canyon', 'Fog_Canyon'], ['Mantis Village', 'Mantis_Village'], ['Aldeia dos Louva-a-Deus', 'Mantis_Village'], ['Howling Cliffs', 'Howling_Cliffs'],
 ['The Hive', 'The_Hive'], ['Colmeia', 'The_Hive'], ['Coliseu', 'Colosseum_of_Fools'], ['Ferreiro', 'The_Nailsmith'], ['Vidente', 'Seer'], ['Pico de Cristal', 'Crystal_Peak'],
 ['Campos de Repouso', 'Resting_Grounds'], ['Hidrovias', 'Royal_Waterways'], ['Bacia Antiga', 'Ancient_Basin'], ['Jardim da Rainha', 'Queen%27s_Gardens'], ['Borda do Reino', 'Kingdom%27s_Edge'],
 ['Abismo', 'The_Abyss'], ['Deepnest', 'Deepnest'], ['Palácio Branco', 'White_Palace'], ['Templo do Ovo Negro', 'Temple_of_the_Black_Egg'], ['Cidade das Lágrimas', 'City_of_Tears'],
 ['Caminho Verde', 'Greenpath'], ['Encruzilhadas', 'Forgotten_Crossroads'], ['Wastes Fúngicos', 'Fungal_Wastes'], ['Dirtmouth', 'Dirtmouth']]
export const findPlace = (text: string) => PLACES.find(([k]) => text.toLowerCase().includes(k.toLowerCase()))?.[1]
// Páginas específicas do local de cada colecionável (onde está e como pegar).
export const placeById: Record<string, string> = {
 'mask-sly1': 'Sly', 'mask-sly2': 'Sly', 'mask-sly3': 'Sly', 'mask-sly4': 'Sly', 'mask-mawlek': 'Brooding_Mawlek', 'mask-grubfather': 'Grubfather', 'mask-goams': 'Forgotten_Crossroads', 'mask-queens': 'Queen%27s_Station',
 'mask-bretta': 'Bretta', 'mask-sanctuary': 'Stone_Sanctuary', 'mask-waterways': 'Royal_Waterways', 'mask-deepnest': 'Deepnest', 'mask-guardian': 'Enraged_Guardian', 'mask-hive': 'The_Hive', 'mask-seer': 'Seer', 'mask-mourner': 'Grey_Mourner',
 'vessel-sly1': 'Sly', 'vessel-sly2': 'Sly', 'vessel-greenpath': 'Greenpath', 'vessel-crossroads': 'Forgotten_Crossroads', 'vessel-kings': 'King%27s_Station', 'vessel-deepnest': 'Deepnest', 'vessel-stag': 'Stag_Nest', 'vessel-seer': 'Seer', 'vessel-fountain': 'Ancient_Basin',
 'ore-basin': 'Ancient_Basin', 'ore-seer': 'Seer', 'ore-crown': 'Hallownest%27s_Crown', 'ore-nosk': 'Nosk', 'ore-grubfather': 'Grubfather', 'ore-colosseum': 'Colosseum_of_Fools',
 'notch-1': 'Salubra', 'notch-2': 'Salubra', 'notch-3': 'Salubra', 'notch-4': 'Salubra', 'notch-5': 'Fog_Canyon', 'notch-6': 'Fungal_Wastes', 'notch-7': 'Colosseum_of_Fools', 'notch-8': 'Troupe_Master_Grimm' }
// Página própria de cada chefe (usada no link do nome e na busca da imagem).
export const bossPage: Record<string, string> = {
 'b-falseknight': 'False_Knight', 'b-hornet1': 'Hornet_Protector', 'b-soulmaster': 'Soul_Master', 'b-vessel': 'Broken_Vessel', 'b-watchers': 'Watcher_Knights', 'b-uumuu': 'Uumuu', 'b-traitor': 'Traitor_Lord',
 'b-hornet2': 'Hornet_Sentinel', 'b-hollow': 'The_Hollow_Knight', 'b-radiance': 'The_Radiance', 'b-mawlek': 'Brooding_Mawlek', 'b-mantis': 'Mantis_Lords', 'b-dung': 'Dung_Defender', 'b-flukemarm': 'Flukemarm',
 'b-nosk': 'Nosk', 'b-hive': 'Hive_Knight', 'b-gruz': 'Gruz_Mother', 'b-collector': 'The_Collector', 'x-grimm': 'Troupe_Master_Grimm', 'w-xero': 'Xero', 'w-gorb': 'Gorb', 'w-hu': 'Elder_Hu', 'w-marmu': 'Marmu', 'w-noeyes': 'No_Eyes', 'w-galien': 'Galien', 'w-markoth': 'Markoth',
 'd-failed': 'Failed_Champion', 'd-tyrant': 'Soul_Tyrant', 'd-lostkin': 'Lost_Kin', 'x-whitedefender': 'White_Defender', 'x-greyprince': 'Grey_Prince_Zote', 'x-nkg': 'Nightmare_King_Grimm', 'x-colosseum': 'Colosseum_of_Fools' }
// Página própria de cada objetivo da rota (o item/chefe do objetivo, não a página genérica).
export const objectivePage: Record<string, string> = {
 'c2-dive': 'Descending_Dark', 'c5-lostkin': 'Lost_Kin', 'c6-traitor': 'Traitor_Lord', 'c7-hornet': 'Hornet_Sentinel', 'c7-brand': 'King%27s_Brand', 'c11-kingsoul': 'Kingsoul',
 'c12-birthplace': 'Birthplace', 'c13-hk': 'The_Hollow_Knight', 'c3-warriors': 'Dream_Boss', 'c3-essence': 'Seer' }
