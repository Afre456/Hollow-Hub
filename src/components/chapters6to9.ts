import type { Chapter, Objective } from '../types'
const W = 'https://hollowknight.wiki/w/'
type K = Objective['kind']
const o = (id: string, name: string, region: string, description: string, prerequisites: string, reward: string, kind: K,
  page?: string, v = true, note?: string): Objective => ({ id, name, region, description, prerequisites, reward, kind, note, wiki: page ? { url: W + page, verified: v } : undefined })

export const chapter6: Chapter = { id: 'cap-6', title: 'Capítulo 6 — Jardim da Rainha', objectives: [
 o('c6-wraiths', 'Obter as Vozes Uivantes (Howling Wraiths)', 'Fog Canyon (Overgrown Mound)', 'Feitiço que dispara uma explosão de ALMA para cima. Fica no Overgrown Mound, no lado oeste da Fog Canyon, ao lado da entrada do Jardim da Rainha.',
   'Garra de Louva-a-Deus. A Fog Canyon fica entre o Caminho Verde e os Wastes Fúngicos.', 'Vozes Uivantes (Howling Wraiths)', 'recomendado', 'Howling_Wraiths', true,
   'Quando: na primeira visita à Fog Canyon, antes do capítulo 7 (é preciso para o Grito do Abismo). Como: atravesse a sala de Squits e encoste no espírito ao lado do corpo do Snail Shaman. Confirmado em: wiki, playerassist e gamerwalkthroughs.'),
 o('c6-traitor', 'Derrotar o Lorde Traidor', 'Jardim da Rainha', 'Chefe na estufa ao norte; os portões se fecham até vencer duas ondas de Mantis Traidores.',
   'Chegar ao Jardim da Rainha.', 'Acesso à câmara da Dama Branca', 'obrigatorio', 'Queen%27s_Gardens', true, 'Confirmado em: wiki, fextralife e gamerwalkthroughs.'),
 o('c6-lady', 'Falar com a Dama Branca (primeira metade do Kingsoul)', 'Jardim da Rainha (noroeste)', 'Ela entrega o Fragmento Branco, metade do amuleto Kingsoul.',
   'Derrotar o Lorde Traidor; a wiki também lista a Capa Sombria como requisito.', 'Fragmento Branco (metade do Kingsoul)', 'obrigatorio', 'The_White_Lady', true,
   'Se a Capa Sombria é exigida, o capítulo 7 vem antes deste.'),
 o('c6-explore', 'Explorar o Jardim da Rainha (opcional)', 'Jardim da Rainha', 'Inclui o Guerreiro dos Sonhos Marmu e a Chave do Amor, que abre a Torre do Amor na Cidade das Lágrimas.',
   'Chave do Amor: a Lágrima de Isma é necessária.', 'Chave do Amor e essência do Marmu (150)', 'opcional', 'Queen%27s_Gardens'),
]}

export const chapter7: Chapter = { id: 'cap-7', title: 'Capítulo 7 — Borda do Reino e Abismo', objectives: [
 o('c7-hornet', 'Derrotar Hornet Sentinela', 'Borda do Reino', 'Segundo combate contra Hornet, que testa a sua determinação.',
   'Chegar à Borda do Reino (por exemplo, pelo bonde a partir da Cidade das Lágrimas).', 'Marca do Rei (King\'s Brand)', 'obrigatorio', 'Hornet_(Hollow_Knight)', true, 'Confirmado em: wiki, rogueranker e gamerwalkthroughs.'),
 o('c7-brand', 'Obter a Marca do Rei e abrir a entrada do Abismo', 'Bacia Antiga (porta do Abismo)', 'A Marca do Rei é a chave do Abismo.',
   'Hornet Sentinela derrotada.', 'Acesso ao Abismo', 'obrigatorio', 'Hornet_(Hollow_Knight)'),
 o('c7-shade', 'Obter a Capa Sombria', 'Abismo (extremo leste)', 'Versão melhorada da Capa de Asa de Mariposa: atravessa inimigos e Portões das Sombras.',
   'Marca do Rei, Capa de Asa de Mariposa, Garra de Louva-a-Deus e Asas do Monarca; acender o farol antes de cruzar o mar do Vazio.', 'Capa Sombria (Shade Cloak)', 'obrigatorio', 'Shade_Cloak', true, 'Confirmado em: wiki (Shade Cloak e Save Points), gamerwalkthroughs e listium. Fica na fonte de Vazio, no extremo leste.'),
 o('c7-shriek', 'Obter o Grito do Abismo', 'Abismo (extremo oeste)', 'Melhoria de Vozes Uivantes: fique no pedestal e use o feitiço.',
   'Vozes Uivantes (objetivo do capítulo 6, no Overgrown Mound), Marca do Rei, Capa de Asa de Mariposa e Asas do Monarca.', 'Grito do Abismo (Abyss Shriek)', 'opcional', 'Abyss_Shriek', true,
   'Confirmado em: wiki (Save Points), gamerwalkthroughs e listium: use as Vozes Uivantes no pedestal da sala mais a oeste.'),
]}

export const chapter8: Chapter = { id: 'cap-8', title: 'Capítulo 8 — Deepnest', objectives: [
 o('c8-nosk', 'Derrotar Nosk', 'Deepnest', 'Chefe que imita o Cavaleiro; a toca fica atrás de uma parede quebrável.', 'Asas do Monarca ou Coração de Cristal para alcançar a sala oculta (wiki e fextralife); Lanterna Lumafly para Deepnest.', 'Acesso ao Minério Pálido', 'opcional', 'Nosk', true, 'Confirmado em: wiki, fextralife, gamerant e Steam.'),
 o('c8-ore', 'Pegar o Minério Pálido da toca de Nosk', 'Deepnest', 'Fica atrás de uma parede quebrável na sala a oeste da Fonte Termal.',
   'Derrotar Nosk.', 'Minério Pálido', 'opcional', 'Pale_Ore', true, 'Confirmado na wiki. Herrah, o chefe de Deepnest, está no capítulo 9.'),
]}

export const chapter9: Chapter = { id: 'cap-9', title: 'Capítulo 9 — Os três Sonhadores', objectives: [
 o('c9-lurien', 'Destruir Lurien, o Vigia', 'Cidade das Lágrimas (Watcher\'s Spire)', 'Seu corpo está na torre do vigia.',
   'Ferrão dos Sonhos; derrotar os Cavaleiros Vigias.', 'Um selo do Ovo Negro quebrado', 'obrigatorio', 'Lurien'),
 o('c9-monomon', 'Destruir Monomon, a Professora', 'Fog Canyon (Teacher\'s Archives)', 'Seu corpo está nos Arquivos da Professora.',
   'Ferrão dos Sonhos; derrotar Uumuu; a Lágrima de Isma abre o acesso à Fog Canyon.', 'Um selo do Ovo Negro quebrado', 'obrigatorio', 'Monomon_the_Teacher'),
 o('c9-herrah', 'Destruir Herrah, a Fera', 'Deepnest (Beast\'s Den)', 'Seu corpo está no covil.',
   'Ferrão dos Sonhos; Lanterna Lumafly para atravessar Deepnest. Siga à esquerda a partir do banco da Fonte Termal até o Beast\'s Den, sente no banco de lá e suba até o corpo.', 'Um selo do Ovo Negro quebrado', 'obrigatorio', 'Herrah', true, 'Confirmado em: gamerant, fextralife, gamerwalkthroughs e wiki (Distant Village).'),
 o('c9-temple', 'Abrir o Templo do Ovo Negro', 'Encruzilhadas Esquecidas (perto do poço de Dirtmouth)', 'Com os três Sonhadores mortos, o selo da entrada se quebra.',
   'Os três Sonhadores destruídos.', 'Acesso ao Hollow Knight e à Radiância', 'obrigatorio', 'Temple_of_the_Black_Egg', true,
   'Um guia diz que o Ferrão Despertado é necessário aqui; a wiki não lista isso, então mantive o Ferrão comum.'),
]}
