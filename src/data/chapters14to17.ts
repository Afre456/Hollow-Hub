import type { Chapter, Objective } from '../types'
const W = 'https://hollowknight.wiki/w/'
const o = (id: string, name: string, region: string, description: string, prerequisites: string, reward: string, page?: string, note?: string, kind: Objective['kind'] = 'extra'): Objective =>
  ({ id, name, region, description, prerequisites, reward, kind, note, wiki: page ? { url: W + page, verified: true } : undefined })
// Conteúdo extra gratuito (Hidden Dreams, Grimm Troupe, Lifeblood, Godmaster). Os ids repetem os de outras abas para o progresso valer nos dois lugares.
export const chapter14: Chapter = { id: 'cap-14', title: 'Capítulo 14 — Hidden Dreams (extra)', objectives: [
 o('own:dreamshield', 'Pegar o amuleto Dreamshield', 'Campos de Repouso', 'Escudo que acompanha e protege o Cavaleiro. Conta 1% na completude.', 'Ferrão dos Sonhos. Fica ao sul da Vidente.', 'Dreamshield (3 entalhes)', 'Dreamshield'),
 o('ab-dreamgate', 'Obter o Dreamgate', 'Campos de Repouso (Vidente)', 'Portal pessoal: marque com o Ferrão dos Sonhos e volte de qualquer lugar gastando 1 de essência.', '900 de essência entregues à Vidente.', 'Dreamgate', 'Dream_Nail'),
 o('x-whitedefender', 'Derrotar o White Defender', 'Hidrovias Reais (corpo do Dung Defender)', 'Versão de sonho do Dung Defender.', 'Ferrão dos Sonhos; Dung Defender derrotado.', '300 de essência', 'White_Defender'),
 o('x-greyprince', 'Derrotar o Grey Prince Zote', 'Dirtmouth (porão da Bretta)', 'Chefe de sonho opcional ligado ao Zote.', 'Conteúdo Hidden Dreams; pode ser perdido se o Zote morrer.', '300 de essência', 'Grey_Prince_Zote'),
]}

export const chapter15: Chapter = { id: 'cap-15', title: 'Capítulo 15 — Grimm Troupe (extra)', objectives: [
 o('g-lantern', 'Acender a Nightmare Lantern', 'Howling Cliffs', 'Convoca a Trupe Grimm para Dirtmouth (o acólito morto na entrada inicia a missão).', 'Chegar ao Howling Cliffs.', 'Chegada da Trupe Grimm', 'Grimm_Troupe_(Quest)', 'Não saia da sala da lanterna depois de falar com o Brumm sem decidir: o Banimento pode se perder.'),
 o('own:grimmchild', 'Falar com o Troupe Master Grimm e receber o Grimmchild', 'Dirtmouth (tenda da Trupe)', 'O Grimmchild é um amuleto de 2 entalhes que evolui com as chamas.', 'Trupe Grimm invocada.', 'Grimmchild (nível 1)', 'Grimmchild'),
 o('g-flames1', 'Coletar 2 chamas dos Grimmkin Novice', 'Vários', 'Primeira fase de chamas do Grimmchild.', 'Grimmchild.', 'Grimmchild nível 2', 'Grimm_Troupe_(Quest)', 'Ordem das fases segundo guias; a wiki detalha na página da missão.'),
 o('x-grimm', 'Derrotar o Troupe Master Grimm', 'Dirtmouth (tenda da Trupe)', 'Primeiro combate contra Grimm, com a conquista Grand Performance.', 'Chamas Novice coletadas.', 'Entalhe de amuleto e 1% de completude', 'Troupe_Master_Grimm'),
 o('g-flames2', 'Coletar 2 chamas dos Grimmkin Master', 'Vários', 'Segunda fase de chamas.', 'Troupe Master Grimm derrotado.', 'Grimmchild nível 3', 'Grimm_Troupe_(Quest)'),
 o('g-flames3', 'Coletar 2 chamas dos Grimmkin Nightmare', 'Deepnest e Borda do Reino', 'Terceira fase de chamas (os Grimmkin Nightmare ficam em Deepnest e na Borda do Reino).', 'Chamas Master coletadas.', 'Chamas completas (6)', 'Grimm_Troupe_(Quest)'),
 o('x-nkg', 'Ritual: derrotar o Nightmare King Grimm', 'Dirtmouth (tenda da Trupe)', 'Fim da missão com o Grimmchild equipado (ele não aparece na luta). Dá a conquista Ritual e fixa o Grimmchild no nível 4.', 'Seis chamas e o Grimmchild equipado.', 'Grimmchild nível 4', 'Nightmare_King_Grimm', 'Alternativo ao Banimento: só um dos dois por save.'),
 o('grim-banish-info', 'Antes de banir: converta seus amuletos Fragile com a Divine', 'Dirtmouth (tenda da Trupe)', 'O Banimento remove a Divine de Dirtmouth; os amuletos Fragile ficam sem upgrade.', 'Amuletos Fragile comprados da Leg Eater.', 'Amuletos Unbreakable', 'Divine', 'Fragile e Unbreakable valem o mesmo 1% cada, mas o upgrade se perde depois do Banimento.', 'recomendado'),
 o('grimm-banish', 'Banimento: destruir a Nightmare Lantern com o Brumm', 'Distant Village e Howling Cliffs', 'Ajude o Brumm a quebrar a lanterna: a Trupe some, o Grimmchild sai do inventário e o Nymm entrega o Carefree Melody.', 'Seis chamas coletadas, depois falar com o Brumm em Distant Village.', 'Carefree Melody e conquista Banishment', 'Brumm', 'Alternativo ao Ritual. O Nightmare King ainda pode ser enfrentado em Godhome.'),
]}

export const chapter16: Chapter = { id: 'cap-16', title: 'Capítulo 16 — Lifeblood (extra)', objectives: [
 o('b-hive', 'Derrotar o Hive Knight', 'The Hive', 'Chefe adicionado pela atualização Lifeblood; vale 1% de completude.', 'Chegar à Colmeia (Borda do Reino).', '1% de completude', 'Hive_Knight'),
]}

export const chapter17: Chapter = { id: 'cap-17', title: 'Capítulo 17 — Godmaster (extra)', objectives: [
 o('god-tuner', 'Libertar a Godseeker e pegar o Godtuner', 'Cidade das Lágrimas (Junk Pit, atalho abaixo da cabana do Ferreiro)', 'Ao ser libertada, ela deixa cair o Godtuner. Vale 1% de completude.', 'Chegar ao fundo do Junk Pit.', 'Godtuner', 'Godtuner', 'Fonte: wiki, TrueAchievements e guias.'),
 o('god-enter', 'Entrar em Godhome', 'Junk Pit', 'Use o Ferrão dos Sonhos na Godseeker acordada para ir a Godhome.', 'Godtuner.', 'Acesso às Pantheons', 'Godhome', 'Um guia cita o Ferrão Despertado; a wiki só cita o Ferrão dos Sonhos.'),
 o('pan-master', 'Completar o Pantheon of the Master', 'Godhome', 'Sequência de chefes que termina nos irmãos Oro e Mato. Vale 1%.', 'Godhome.', '1% de completude (conquista Brotherhood)', 'Pantheons'),
 o('pan-artist', 'Completar o Pantheon of the Artist', 'Godhome', 'Sequência que termina em Paintmaster Sheo. Vale 1%.', 'Godhome.', '1% de completude (conquista Inspiration)', 'Pantheons'),
 o('pan-sage', 'Completar o Pantheon of the Sage', 'Godhome', 'Sequência que termina em Great Nailsage Sly. Vale 1%.', 'Godhome.', '1% de completude (conquista Focus)', 'Pantheons'),
 o('pan-knight', 'Completar o Pantheon of the Knight', 'Godhome', 'Termina em Pure Vessel. Vale 1%.', 'Os três primeiros Pantheons (segundo guias).', '1% de completude (conquista Soul & Shade)', 'Pantheons'),
 o('pan-hallownest', 'Completar o Pantheon of Hallownest (opcional)', 'Godhome', 'Reúne todos os chefes e termina no Absolute Radiance.', 'Pantheon of the Knight.', 'Final Embrace the Void (não conta na completude)', 'Pantheons', 'A wiki lista só 4 Pantheons + Godtuner (5%) na completude.', 'opcional'),
]}
