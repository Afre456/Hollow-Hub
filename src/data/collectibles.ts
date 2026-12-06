import type { Link } from '../types'
const W = 'https://hollowknight.wiki/w/'
export interface Item { id: string; name: string; location: string; requirement: string; note?: string; wiki?: Link; img?: string }
export interface Group { id: string; title: string; total: number; per: number; unit: string; items: Item[] }
const lk = (p: string, v = true): Link => ({ url: W + p, verified: v })
const MS = lk('Mask_Shard_(Hollow_Knight)')
const VF = lk('Vessel_Fragment')

// Fonte principal: hollowknight.wiki/w/Mask_Shard_(Hollow_Knight) e /w/Sly. Imagens: mapas oficiais da wiki.
export const maskShards: Group = { id: 'mask', title: 'Fragmentos de máscara', total: 16, per: 4, unit: 'máscara(s) extra(s)', items: [
 { id: 'mask-sly1', name: 'Sly (1º)', location: 'Dirtmouth, loja do Sly', requirement: '150 de Geo; encontrar Sly nas Encruzilhadas Esquecidas.', wiki: MS, img: '4/41/Mapshot_HK_Sly_02.png' },
 { id: 'mask-sly2', name: 'Sly (2º)', location: 'Dirtmouth, loja do Sly', requirement: '500 de Geo; comprar o anterior.', wiki: MS },
 { id: 'mask-sly3', name: 'Sly (3º)', location: 'Dirtmouth, loja do Sly', requirement: '800 de Geo; Chave do Lojista e o anterior comprado.', wiki: MS },
 { id: 'mask-sly4', name: 'Sly (4º)', location: 'Dirtmouth, loja do Sly', requirement: '1500 de Geo; Chave do Lojista e o anterior comprado.', wiki: MS },
 { id: 'mask-mawlek', name: 'Brooding Mawlek', location: 'Extremo oeste das Encruzilhadas Esquecidas', requirement: 'Derrotar o Brooding Mawlek.', wiki: MS, img: 'c/c5/Mapshot_HK_Brooding_Mawlek_01.jpg' },
 { id: 'mask-grubfather', name: 'Grubfather (5 larvas)', location: 'Encruzilhadas Esquecidas (Grubhome)', requirement: 'Resgatar 5 larvas.', note: 'Marcado automaticamente pela contagem de larvas.', wiki: MS, img: '4/4b/Mapshot_HK_Mask_Shard_02.png' },
 { id: 'mask-goams', name: 'Sul da arena do False Knight', location: 'Encruzilhadas Esquecidas, onde há alguns Goams', requirement: 'Garra de Louva-a-Deus recomendada.', wiki: MS, img: 'd/db/Mapshot_HK_Mask_Shard_03.png' },
 { id: 'mask-queens', name: 'Queen\'s Station', location: 'Queen\'s Station, perto do lado leste', requirement: 'Garra de Louva-a-Deus.', wiki: MS, img: '4/49/Mapshot_HK_Mask_Shard_04.png' },
 { id: 'mask-bretta', name: 'Bretta', location: 'Dirtmouth (casa da Bretta)', requirement: 'Resgatar Bretta nos Wastes Fúngicos.', wiki: MS, img: 'd/d9/Mapshot_HK_Zote_02.png' },
 { id: 'mask-sanctuary', name: 'Stone Sanctuary', location: 'Caminho Verde, sala a nordeste de No Eyes', requirement: 'Lanterna Lumafly recomendada.', wiki: MS, img: '6/6c/Mapshot_HK_No_Eyes_01.png' },
 { id: 'mask-waterways', name: 'Hidrovias Reais (noroeste)', location: 'Noroeste das Hidrovias Reais; nade para oeste sob o caminho principal', requirement: 'Nenhum requisito listado.', wiki: MS, img: 'c/ce/Mapshot_HK_Mask_Shard_07.png' },
 { id: 'mask-deepnest', name: 'Deepnest (perto dos Mantis Lords)', location: 'Deepnest, entrando pelo Fungal Core, perto dos Mantis Lords', requirement: 'Asas do Monarca.', wiki: MS, img: 'a/a3/Mapshot_HK_Mask_Shard_08.png' },
 { id: 'mask-guardian', name: 'Enraged Guardian', location: 'Pico de Cristal', requirement: 'Recompensa por derrotar o Enraged Guardian; Asas do Monarca.', wiki: MS, img: '9/9d/Mapshot_HK_Mask_Shard_09.png' },
 { id: 'mask-hive', name: 'The Hive', location: 'Atrás de uma parede na Colmeia', requirement: 'Atrair um Hive Guardian para quebrar a parede.', wiki: MS, img: 'a/a1/Mapshot_HK_Mask_Shard_10.png' },
 { id: 'mask-seer', name: 'Vidente (1500 de essência)', location: 'Campos de Repouso', requirement: 'Coletar 1500 de essência.', note: 'Mesmo item da lista de Essência; contado uma vez.', wiki: MS, img: '1/18/Mapshot_HK_Seer_01.png' },
 { id: 'mask-mourner', name: 'Grey Mourner', location: 'Campos de Repouso', requirement: 'Completar a missão da Flor Delicada.', wiki: MS, img: '7/76/Mapshot_HK_Grey_Mourner_01.png' }] }

// Fonte principal: hollowknight.wiki/w/Vessel_Fragment e /w/Sly.
export const vesselFragments: Group = { id: 'vessel', title: 'Fragmentos de receptáculo', total: 9, per: 3, unit: 'receptáculo(s) de alma extra(s)', items: [
 { id: 'vessel-sly1', name: 'Sly (1º)', location: 'Dirtmouth, loja do Sly', requirement: '550 de Geo; encontrar Sly.', wiki: VF, img: '4/41/Mapshot_HK_Sly_02.png' },
 { id: 'vessel-sly2', name: 'Sly (2º)', location: 'Dirtmouth, loja do Sly', requirement: '900 de Geo; encontrar Sly e ter a Chave do Lojista.', wiki: VF },
 { id: 'vessel-greenpath', name: 'Caminho Verde', location: 'Perto da entrada inacessível do Jardim da Rainha', requirement: 'Nenhum requisito listado.', wiki: VF, img: 'f/fb/Mapshot_HK_Vessel_Fragment_02.png' },
 { id: 'vessel-crossroads', name: 'Encruzilhadas Esquecidas', location: 'À esquerda do elevador nas Encruzilhadas', requirement: 'Destravar o elevador na Cidade das Lágrimas.', wiki: VF, img: '0/0f/Mapshot_HK_Vessel_Fragment_03.png' },
 { id: 'vessel-kings', name: 'Cidade das Lágrimas (King\'s Station)', location: 'Acima da King\'s Station, perto de um elevador', requirement: 'Nenhum requisito listado.', wiki: VF, img: '5/58/Mapshot_HK_Vessel_Fragment_04.png' },
 { id: 'vessel-deepnest', name: 'Deepnest', location: 'Deepnest, acima do bonde em funcionamento', requirement: 'Nenhum requisito listado.', wiki: VF, img: '0/0a/Mapshot_HK_Vessel_Fragment_05.png' },
 { id: 'vessel-stag', name: 'Stag Nest', location: 'Início do Stag Nest (Howling Cliffs)', requirement: 'Abrir todas as estações de Stag.', wiki: VF, img: '4/4d/Mapshot_HK_Vessel_Fragment_06.png' },
 { id: 'vessel-seer', name: 'Vidente (700 de essência)', location: 'Campos de Repouso', requirement: 'Coletar 700 de essência.', note: 'Mesmo item da lista de Essência; contado uma vez.', wiki: VF, img: '1/18/Mapshot_HK_Seer_01.png' },
 { id: 'vessel-fountain', name: 'Fonte do Rei Pálido', location: 'Bacia Antiga (fonte)', requirement: 'Doar 3000 de Geo no total.', wiki: VF, img: 'c/cd/Mapshot_HK_Vessel_Fragment_08.png' }] }

export const paleOre: Group = { id: 'ore', title: 'Minério Pálido', total: 6, per: 1, unit: 'minério(s) para o ferrão', items: [
 { id: 'ore-basin', name: 'Bacia Antiga', location: 'A oeste da estação do bonde, perto da entrada principal', requirement: 'Derrotar os dois Mawleks Menores.', wiki: lk('Pale_Ore') },
 { id: 'ore-seer', name: 'Vidente (300 de essência)', location: 'Campos de Repouso', requirement: 'Coletar 300 de essência com o Ferrão dos Sonhos.', note: 'Mesmo item da lista de Essência; contado uma vez.', wiki: lk('Pale_Ore') },
 { id: 'ore-crown', name: 'Topo do Reino', location: 'Pico de Cristal (pedestal da estátua da Radiância)', requirement: 'Garra de Louva-a-Deus; Asas do Monarca e Coração de Cristal recomendados.', wiki: lk('Pale_Ore') },
 { id: 'ore-nosk', name: 'Toca de Nosk', location: 'Deepnest (parede a oeste da Fonte Termal)', requirement: 'Derrotar Nosk.', wiki: lk('Pale_Ore') },
 { id: 'ore-grubfather', name: 'Grubfather', location: 'Encruzilhadas Esquecidas (Grubhome)', requirement: 'Resgatar 31 larvas.', note: 'Marcado automaticamente pela contagem de larvas.', wiki: lk('Pale_Ore') },
 { id: 'ore-colosseum', name: 'Coliseu dos Tolos', location: 'Coliseu dos Tolos', requirement: 'Completar a Prova do Conquistador (segunda prova).', wiki: lk('Pale_Ore') }] }

// Metas de essência. Itens com id de outro grupo são o mesmo item (não contam duas vezes).
export const essence: { id: string; at: number; reward: string; note?: string }[] = [
 { id: 'ess-100', at: 100, reward: 'Selo de Hallownest' },
 { id: 'ess-200', at: 200, reward: 'Abre a Clareira dos Espíritos' },
 { id: 'ore-seer', at: 300, reward: 'Minério Pálido' },
 { id: 'ess-500', at: 500, reward: 'Amuleto Dream Wielder' },
 { id: 'ess-600', at: 600, reward: 'Sem recompensa (conquista Attunement)' },
 { id: 'vessel-seer', at: 700, reward: 'Fragmento de receptáculo' },
 { id: 'ess-900', at: 900, reward: 'Dreamgate', note: 'Conteúdo extra (Hidden Dreams).' },
 { id: 'ess-1200', at: 1200, reward: 'Arcane Egg', note: 'Item de troca (Lemm).' },
 { id: 'mask-seer', at: 1500, reward: 'Fragmento de máscara' },
 { id: 'ess-1800', at: 1800, reward: 'Ferrão dos Sonhos Despertado', note: 'Necessário para o final verdadeiro.' },
 { id: 'ess-2400', at: 2400, reward: 'Últimas palavras da Vidente', note: 'Total para todas as recompensas e conquistas.' }]

export const notches: Group = { id: 'notch', title: 'Entalhes de amuleto', total: 8, per: 1, unit: 'entalhe(s) extra(s)', items: [
 { id: 'notch-1', name: 'Salubra (1º)', location: 'Encruzilhadas Esquecidas', requirement: '120 de Geo; ter 5 amuletos.', wiki: lk('Charm_Notches') },
 { id: 'notch-2', name: 'Salubra (2º)', location: 'Encruzilhadas Esquecidas', requirement: '500 de Geo; ter 10 amuletos.', wiki: lk('Charm_Notches') },
 { id: 'notch-3', name: 'Salubra (3º)', location: 'Encruzilhadas Esquecidas', requirement: '900 de Geo; ter 18 amuletos.', wiki: lk('Charm_Notches') },
 { id: 'notch-4', name: 'Salubra (4º)', location: 'Encruzilhadas Esquecidas', requirement: '1400 de Geo; ter 25 amuletos.', wiki: lk('Charm_Notches') },
 { id: 'notch-5', name: 'Fog Canyon', location: 'Fog Canyon, área oculta a nordeste de Cornifer (abaixo do Stone Sanctuary)', requirement: 'Lágrima de Isma ou Asas do Monarca.', wiki: lk('Charm_Notches') },
 { id: 'notch-6', name: 'Wastes Fúngicos', location: 'Sala pequena no norte da área', requirement: 'Derrotar dois Shrumal Ogres.', wiki: lk('Charm_Notches') },
 { id: 'notch-7', name: 'Coliseu dos Tolos', location: 'Coliseu dos Tolos', requirement: 'Vencer a Prova do Guerreiro.' },
 { id: 'notch-8', name: 'Grimm', location: 'Dirtmouth (tenda da Trupe Grimm)', requirement: 'Derrotar Grimm.', note: 'Conteúdo da atualização Grimm Troupe (extra).' }] }

export const grubRewards = [
 { at: 5, reward: 'Fragmento de máscara' }, { at: 10, reward: 'Amuleto Grubsong' }, { at: 16, reward: 'Ovo Rançoso' },
 { at: 23, reward: 'Selo de Hallownest' }, { at: 31, reward: 'Minério Pálido' }, { at: 38, reward: 'Ídolo do Rei' }, { at: 46, reward: 'Amuleto Grubberfly\'s Elegy' }]
