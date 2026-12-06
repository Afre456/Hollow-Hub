import type { Chapter, Objective } from '../types'
const W = 'https://hollowknight.wiki/w/'
const I = 'http://cdn.wikimg.net/en/hkwiki/images/thumb/'
type K = Objective['kind']
// v=true: página vista nos resultados da wiki; v=false: pendente de verificação
const o = (id: string, name: string, region: string, description: string, prerequisites: string, reward: string, kind: K,
  page?: string, v = true, img?: string, note?: string): Objective => ({ id, name, region, description, prerequisites, reward, kind, note,
  wiki: page ? { url: W + page, verified: v } : undefined, image: img ? { src: I + img, alt: name } : undefined })

export const chapter2: Chapter = { id: 'cap-2', title: 'Capítulo 2 — Pico de Cristal', objectives: [
 o('c2-key', 'Pegar a Chave do Lojista', 'Pico de Cristal', 'Entregue a Sly em Dirtmouth para liberar mais itens à venda.',
   'Chegar à sala à esquerda da sala do banco onde se enfrenta o Guardião de Cristal.', 'Chave do Lojista (Shopkeeper\'s Key)', 'opcional',
   'Shopkeeper%27s_Key', true, 'a/ab/Shopkeeper%27s_Key.png/38px-Shopkeeper%27s_Key.png'),
 o('c2-heart', 'Obter o Coração de Cristal', 'Pico de Cristal', 'Super dash horizontal de longa distância.',
   'Garra de Louva-a-Deus (necessária para a plataforma até o golem); Capa de Asa de Mariposa recomendada.', 'Coração de Cristal (Crystal Heart)', 'obrigatorio',
   'Crystal_Heart', true, '7/7c/Icon_HK_Crystal_Heart_Art.png/32px-Icon_HK_Crystal_Heart_Art.png', 'Confirmado em: wiki (via citação), holdtoreset e androidexperto.'),
 o('c2-dive', 'Obter a Escuridão Descendente', 'Pico de Cristal (Crystallised Mound)', 'Melhoria do Mergulho Desolador, no corpo cristalizado.',
   'Mergulho Desolador (para quebrar o piso frágil); Lanterna Lumafly para acessar por um dos caminhos.', 'Escuridão Descendente (Descending Dark)', 'opcional',
   'Crystallised_Mound', true, undefined, 'Confirmado em: wiki, fextralife e gamerwalkthroughs.'),
 o('c2-mask', 'Pegar o fragmento de máscara do Enraged Guardian', 'Pico de Cristal', 'Recompensa por derrotar o Enraged Guardian; o fragmento fica a oeste da arena.',
   'Asas do Monarca.', 'Fragmento de máscara (1 de 16)', 'opcional', 'Mask_Shard_(Hollow_Knight)', true, '6/69/Mask_Shard.png/30px-Mask_Shard.png', 'Confirmado na wiki (lista de Mask Shards).'),
 o('c2-ore', 'Pegar o Minério Pálido do Topo do Reino (Hallownest\'s Crown)', 'Pico de Cristal', 'Está no pedestal da estátua da Radiância; serve às melhorias do ferrão.',
   'Garra de Louva-a-Deus, Asas do Monarca e Coração de Cristal recomendados (progameguides, thegamer, gameskinny).', 'Minério Pálido (1 de 6)', 'opcional', 'Pale_Ore'),
]}

export const chapter3: Chapter = { id: 'cap-3', title: 'Capítulo 3 — Campos de Repouso', objectives: [
 o('c3-dreamnail', 'Obter o Ferrão dos Sonhos', 'Campos de Repouso', 'Inspecione o memorial dos Sonhadores; após o sonho, a Vidente entrega o ferrão.',
   'Chegar aos Campos de Repouso; nenhuma essência é exigida.', 'Ferrão dos Sonhos (Dream Nail)', 'obrigatorio', 'Dream_Nail', true, undefined, 'Confirmado em: wiki (Dream Nail e Resting Grounds), fextralife e rogueranker.'),
 o('c3-warriors', 'Enfrentar os Guerreiros dos Sonhos (opcional)', 'Vários', 'Espíritos de guerreiros, cada luta rende essência. Xero é o primeiro, a oeste da sala da Vidente.',
   'Ferrão dos Sonhos.', 'Essência', 'opcional', undefined, true, undefined, 'Lista completa e locais: etapa de chefes.'),
 o('c3-essence', 'Coletar 1800 de Essência e despertar o Ferrão dos Sonhos', 'Campos de Repouso (Vidente)', 'Com 1800 de essência, a Vidente desperta o ferrão.',
   'Ferrão dos Sonhos. Total de 2400 para todas as recompensas; até 3208 existem em fontes únicas (wiki).', 'Ferrão dos Sonhos Despertado', 'obrigatorio', 'Dream_Nail', true, undefined,
   'Recompensas da Vidente (wiki e 4 guias): 100 Selo, 200 Clareira, 300 Minério Pálido, 500 Dream Wielder, 700 Fragmento de receptáculo, 900 Dreamgate, 1200 Arcane Egg, 1500 Fragmento de máscara, 1800 Ferrão Despertado.'),
]}

export const chapter4: Chapter = { id: 'cap-4', title: 'Capítulo 4 — Hidrovias Reais', objectives: [
 o('c4-dung', 'Derrotar o Defensor do Esterco', 'Hidrovias Reais (leste)', 'Chefe que guarda o acesso ao Bosque de Isma.',
   'Chegar às Hidrovias Reais.', 'Brasão do Defensor (Defender\'s Crest)', 'recomendado', 'Dung_Defender', true, undefined, 'A wiki o chama de chefe principal; não é necessário para o final (não confirmado como obrigatório).'),
 o('c4-grove', 'Entrar no Bosque de Isma', 'Hidrovias Reais (Bosque de Isma)', 'Jardim escondido a leste das Hidrovias.',
   'Coração de Cristal e derrotar o Defensor do Esterco.', 'Acesso à Lágrima de Isma', 'opcional', 'Isma%27s_Grove', true, undefined, 'Há também entrada pela Borda do Reino.'),
 o('c4-tear', 'Obter a Lágrima de Isma', 'Bosque de Isma', 'Permite nadar em ácido sem dano.',
   'Coração de Cristal e Defensor do Esterco derrotado.', 'Lágrima de Isma (Isma\'s Tear)', 'opcional', 'Isma%27s_Tear', true, '8/8c/Icon_HK_Isma%27s_Tear.png/37px-Icon_HK_Isma%27s_Tear.png',
   'A wiki informa que não é necessária para terminar o jogo, mas abre Fog Canyon e outros pontos.'),
]}

export const chapter5: Chapter = { id: 'cap-5', title: 'Capítulo 5 — Bacia Antiga', objectives: [
 o('c5-vessel', 'Derrotar o Receptáculo Quebrado', 'Bacia Antiga (oeste)', 'Chefe infectado; derrotá-lo libera o caminho às Asas do Monarca.',
   'Coração de Cristal para chegar à arena.', 'Acesso às Asas do Monarca', 'obrigatorio', 'Broken_Vessel', true, undefined, 'Guarda as Asas do Monarca (fextralife e Fandom).'),
 o('c5-wings', 'Obter as Asas do Monarca', 'Bacia Antiga', 'Pulo duplo no ar.',
   'Derrotar o Receptáculo Quebrado.', 'Asas do Monarca (Monarch Wings)', 'obrigatorio', 'Monarch_Wings', true, '9/9b/Icon_HK_Monarch_Wings.png/40px-Icon_HK_Monarch_Wings.png',
   'Confirmado em: wiki, fextralife, nintendolife, gamerwalkthroughs.'),
 o('c5-fountain', 'Fonte de Geo: fragmento de receptáculo', 'Bacia Antiga (centro)', 'Estátua do Rei Pálido que dá um fragmento ao receber Geo.',
   'Doar 3000 de Geo no total.', 'Fragmento de receptáculo (1 de 9)', 'opcional', 'Vessel_Fragment', true, '2/29/Vessel_Fragment.png/37px-Vessel_Fragment.png'),
 o('c5-ore', 'Pegar o Minério Pálido da Bacia Antiga', 'Bacia Antiga (oeste da estação do bonde)', 'Minério à esquerda da estação, perto da entrada principal.',
   'Derrotar os dois Mawleks Menores que o guardam.', 'Minério Pálido (2 de 6)', 'opcional', 'Pale_Ore', true, undefined, 'Confirmado em: wiki, gameskinny, thegamer, vgkami.'),
 o('c5-lostkin', 'Parente Perdido (Lost Kin)', 'Bacia Antiga', 'Variante de sonho do Receptáculo Quebrado.',
   'Ferrão dos Sonhos no corpo do Receptáculo Quebrado.', '400 de essência', 'opcional', 'Dream_Boss', true, undefined, 'A wiki descreve o corpo como porta de entrada; um guia diz que exige o Ferrão Despertado, a wiki não.'),
]}
