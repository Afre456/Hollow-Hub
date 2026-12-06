import type { Chapter, Objective } from '../types'
const W = 'https://hollowknight.wiki/w/'
type K = Objective['kind']
const o = (id: string, name: string, region: string, description: string, prerequisites: string, reward: string, kind: K,
  page?: string, v = true, note?: string): Objective => ({ id, name, region, description, prerequisites, reward, kind, note, wiki: page ? { url: W + page, verified: v } : undefined })

export const chapter10: Chapter = { id: 'cap-10', title: 'Capítulo 10 — Melhorias finais', objectives: [
 o('c10-pure', 'Melhorar o ferrão até o Ferrão Puro', 'Cidade das Lágrimas (Ferreiro do Ferrão)', 'Última melhoria do ferrão; aumenta o dano.',
   'Total das quatro melhorias: 7.050 de Geo e 6 Minérios Pálidos (a última custa 4.000 de Geo e 3 minérios).', 'Ferrão Puro', 'recomendado', 'Nail', true,
   'Confirmado em: thegamer, vandal, cbr, pindrop e fextralife. O Ferreiro fica no extremo oeste da Cidade das Lágrimas.'),
 o('c10-spells', 'Melhorar os feitiços (Alma Sombria e outros)', 'Vários', 'Escuridão Descendente e Grito do Abismo estão nos capítulos 2 e 7.',
   'Alma Sombria: ala lateral do Soul Sanctum, com a Chave Elegante (Sly), o Soul Warrior derrotado e as Asas do Monarca (wiki, segmentnext, gamerjournalist).', 'Alma Sombria e outros feitiços', 'recomendado', 'Shade_Soul'),
 o('c10-prep', 'Fortalecer o personagem: máscaras, receptáculos, entalhes e amuletos', 'Vários', 'Preparação para os chefes finais; as seções de colecionáveis detalham cada item.',
   'Nenhum.', 'Mais vida, alma e entalhes', 'opcional', undefined, true, 'Nenhum colecionável é obrigatório para enfrentar a Radiância.'),
]}

export const chapter11: Chapter = { id: 'cap-11', title: 'Capítulo 11 — Palácio Branco', objectives: [
 o('c11-enter', 'Entrar no Palácio Branco', 'Bacia Antiga (Palace Grounds)', 'Golpeie o corpo do Kingsmould com o Ferrão dos Sonhos Despertado.',
   'Ferrão dos Sonhos Despertado (1800 de essência) e Asas do Monarca.', 'Acesso ao Palácio Branco', 'obrigatorio', 'White_Palace', true, 'Confirmado em: wiki (3 páginas), progameguides, fextralife e vandal.'),
 o('c11-kingsoul', 'Pegar a segunda metade do Kingsoul', 'Palácio Branco (sala do trono)', 'Bata no corpo do Rei Pálido até ele cair do trono para soltar o Fragmento Branco.',
   'Atravessar o Palácio Branco, uma longa sequência de plataformas.', 'Fragmento Branco (metade do Kingsoul)', 'obrigatorio', 'White_Palace', true,
   'A wiki e a Twinfinite dizem atacar com o ferrão; um guia afirma usar o Ferrão Despertado. Mantive a versão da wiki.'),
]}

export const chapter12: Chapter = { id: 'cap-12', title: 'Capítulo 12 — Coração do Vazio', objectives: [
 o('c12-birthplace', 'Chegar ao Berço (Birthplace)', 'Abismo (fundo)', 'A entrada só abre com o Kingsoul completo equipado.',
   'Kingsoul completo equipado; Marca do Rei para entrar no Abismo.', 'Acesso à memória do Berço', 'obrigatorio', 'Void_Heart', true, 'Confirmado em: wiki (Void Heart e Knight), vandal e fextralife.'),
 o('c12-voidheart', 'Obter o Coração do Vazio', 'Abismo (Berço)', 'Golpeie o ovo com o Ferrão dos Sonhos; após a memória, o Kingsoul vira Coração do Vazio.',
   'Kingsoul completo equipado.', 'Coração do Vazio (Void Heart)', 'obrigatorio', 'Void_Heart'),
]}

export const chapter13: Chapter = { id: 'cap-13', title: 'Capítulo 13 — Final verdadeiro', objectives: [
 o('c13-hk', 'Enfrentar o Hollow Knight', 'Templo do Ovo Negro', 'Com o Coração do Vazio, Hornet aparece e imobiliza o Hollow Knight.',
   'Três Sonhadores destruídos e Coração do Vazio.', 'Acesso ao sonho da Radiância', 'obrigatorio', 'Temple_of_the_Black_Egg', true,
   'Sem o Coração do Vazio, derrotar o Hollow Knight leva a outro final.'),
 o('c13-dream', 'Usar o Ferrão dos Sonhos Despertado no Hollow Knight', 'Templo do Ovo Negro', 'Enquanto Hornet o segura, o ferrão leva o Cavaleiro ao sonho onde a Radiância está presa.',
   'Coração do Vazio e Ferrão Despertado. Hornet precisa estar segurando o Hollow Knight.', 'Luta contra a Radiância', 'obrigatorio', 'Endings_(Hollow_Knight)', true,
   'Confirmado em: wiki (Endings e Knight) e Villains Wiki.'),
 o('c13-radiance', 'Derrotar a Radiância', 'Sonho da Radiância', 'Chefe final do final Dream No More.',
   'Entrar no sonho pelo Hollow Knight.', 'Final Dream No More', 'obrigatorio', 'The_Radiance'),
 o('c13-end', 'Final "Dream No More"', 'Templo do Ovo Negro', 'Após a Radiância, a Infecção é purgada e o Ovo Negro desaparece.',
   'Radiância derrotada.', 'Final verdadeiro', 'obrigatorio', 'Endings_(Hollow_Knight)', true,
   'A Radiância Absoluta pertence ao conteúdo Godmaster (DLC) e não é necessária.'),
]}
