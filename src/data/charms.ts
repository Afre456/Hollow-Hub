export interface Charm { id: string; name: string; cost: number; effect: string; location: string; requirement: string; img: string; extra?: boolean; page: string; price?: string }
// [nome, entalhes, efeito, local, requisito, arquivo]. Locais e imagens: hollowknight.wiki/w/Charms; custos: pockettactics (Baldur Shell: ver nota no README).
type R = [string, number, string, string, string, string, boolean?]
const rows: R[] = [
 ['Wayward Compass', 1, 'Mostra a sua posição quando o mapa está aberto.', 'Vendido por Iselda', 'Comprar na loja', '7/7d/Wayward_Compass.png'],
 ['Gathering Swarm', 1, 'Um enxame recolhe o Geo solto.', 'Vendido por Sly', 'Comprar na loja', '8/8a/Gathering_Swarm.png'],
 ['Stalwart Shell', 2, 'Fica invulnerável por mais tempo após levar dano.', 'Vendido por Sly', 'Comprar na loja', 'f/f2/Stalwart_Shell.png'],
 ['Soul Catcher', 2, 'Mais ALMA ao acertar inimigos com o ferrão.', 'Ancestral Mound, a oeste do Elder Baldur', 'Derrotar o Elder Baldur', 'c/ca/Soul_Catcher.png'],
 ['Shaman Stone', 3, 'Feitiços causam mais dano.', 'Vendido por Salubra', 'Comprar na loja', '5/5e/Shaman_Stone.png'],
 ['Soul Eater', 4, 'Muito mais ALMA ao acertar inimigos com o ferrão.', 'Campos de Repouso', 'Mergulho Desolador', '6/6c/Soul_Eater.png'],
 ['Dashmaster', 2, 'Dash mais frequente e também para baixo.', 'Wastes Fúngicos, ao sul da Aldeia dos Louva-a-Deus', 'Nenhum confirmado', '7/70/Dashmaster.png'],
 ['Sprintmaster', 1, 'Aumenta a velocidade de corrida.', 'Vendido por Sly', 'Chave do Lojista', 'e/e9/Sprintmaster.png'],
 ['Grubsong', 1, 'Ganha ALMA ao levar dano.', 'Recompensa do Grubfather', 'Resgatar 10 larvas', '7/78/Grubsong.png'],
 ['Grubberfly\'s Elegy', 3, 'Com a vida cheia, o ferrão dispara feixes de energia.', 'Recompensa do Grubfather', 'Resgatar todas as larvas', 'b/bd/Grubberfly%27s_Elegy.png'],
 ['Fragile Heart', 2, 'Mais vida; quebra se o Cavaleiro morrer.', 'Vendido por Leg Eater', 'Comprar na loja', '1/13/Fragile_Heart.png'],
 ['Unbreakable Heart', 2, 'Mais vida; inquebrável.', 'Recebido de Divine', 'Ter o Fragile Heart', '1/15/Unbreakable_Heart.png'],
 ['Fragile Greed', 2, 'Mais Geo ao derrotar inimigos; quebra se morrer.', 'Vendido por Leg Eater', 'Comprar na loja', 'b/b6/Fragile_Greed.png'],
 ['Unbreakable Greed', 2, 'Mais Geo ao derrotar inimigos; inquebrável.', 'Recebido de Divine', 'Ter o Fragile Greed', '2/2a/Unbreakable_Greed.png'],
 ['Fragile Strength', 3, 'Mais dano com o ferrão; quebra se morrer.', 'Vendido por Leg Eater', 'Comprar na loja', '7/7b/Fragile_Strength.png'],
 ['Unbreakable Strength', 3, 'Mais dano com o ferrão; inquebrável.', 'Recebido de Divine', 'Ter o Fragile Strength', 'a/ac/Unbreakable_Strength.png'],
 ['Spell Twister', 2, 'Feitiços custam menos ALMA.', 'Soul Sanctum, sala antes do Soul Master', 'Nenhum confirmado', '3/33/Spell_Twister.png'],
 ['Steady Body', 1, 'Sem recuo ao atacar com o ferrão.', 'Vendido por Salubra', 'Comprar na loja', 'f/f5/Steady_Body.png'],
 ['Heavy Blow', 2, 'Inimigos recuam mais ao serem atingidos.', 'Vendido por Sly', 'Chave do Lojista', 'f/f6/Heavy_Blow.png'],
 ['Quick Slash', 3, 'Ataques com o ferrão muito mais rápidos.', 'Borda do Reino, ao sul da cabana de Oro', 'Nenhum confirmado', '5/5f/Quick_Slash.png'],
 ['Longnail', 2, 'Aumenta o alcance do ferrão.', 'Vendido por Salubra', 'Comprar na loja', 'd/d1/Longnail.png'],
 ['Mark of Pride', 3, 'Aumenta muito o alcance do ferrão.', 'Aldeia dos Louva-a-Deus, a nordeste da sala dos Mantis Lords', 'Derrotar os Mantis Lords', '6/69/Mark_of_Pride.png'],
 ['Fury of the Fallen', 2, 'Mais força quando perto da morte.', 'King\'s Pass, a leste da sala inicial', 'Nenhum confirmado', '4/4f/Fury_of_the_Fallen.png'],
 ['Thorns of Agony', 1, 'Ao levar dano, espinhos ferem inimigos próximos.', 'Caminho Verde, meio da área', 'Capa de Asa de Mariposa', '8/8f/Thorns_of_Agony.png'],
 ['Baldur Shell', 2, 'Casco protetor enquanto cura com ALMA.', 'Howling Cliffs, baú ao sul', 'Nenhum confirmado', '2/21/Baldur_Shell.png'],
 ['Flukenest', 3, 'Transforma o Espírito Vingativo em vermes explosivos.', 'Dropado por Flukemarm', 'Derrotar Flukemarm', '7/79/Flukenest.png'],
 ['Defender\'s Crest', 1, 'Emite um odor que fere inimigos próximos.', 'Dropado pelo Dung Defender', 'Derrotar o Dung Defender', '5/56/Defender%27s_Crest.png'],
 ['Glowing Womb', 2, 'Gasta ALMA para gerar filhotes que o protegem.', 'Encruzilhadas Esquecidas, a leste do False Knight', 'Coração de Cristal', 'c/c6/Glowing_Womb.png'],
 ['Quick Focus', 3, 'Cura mais rápida com Focus.', 'Vendido por Salubra', 'Comprar na loja', '6/6a/Quick_Focus.png'],
 ['Deep Focus', 4, 'Cura mais lenta, mas o efeito dobra.', 'Pico de Cristal, ao sul de Cornifer', 'Coração de Cristal', 'e/ea/Deep_Focus.png'],
 ['Lifeblood Heart', 2, 'Ao descansar, ganha uma camada de lifeblood (proteção pequena).', 'Vendido por Salubra', 'Comprar na loja', '7/7c/Lifeblood_Heart.png'],
 ['Lifeblood Core', 3, 'Ao descansar, ganha uma camada maior de lifeblood.', 'Abismo, parede oeste', '14 máscaras de lifeblood (15 com Joni\'s Blessing)', '8/81/Lifeblood_Core.png'],
 ['Joni\'s Blessing', 4, 'Converte vida em lifeblood; não cura com Focus.', 'Joni\'s Repose', 'Nenhum confirmado', '6/67/Joni%27s_Blessing.png'],
 ['Hiveblood', 4, 'Cura os ferimentos aos poucos, sem Focus.', 'The Hive, na sala abaixo do Hive Knight', 'Derrotar o Hive Knight', 'e/eb/Hiveblood.png'],
 ['Spore Shroom', 1, 'Ao curar, solta uma nuvem de esporos que fere inimigos.', 'Wastes Fúngicos, extremo oeste, perto de Queen\'s Gardens', 'Nenhum confirmado', '7/78/Spore_Shroom.png'],
 ['Sharp Shadow', 2, 'O Shadow Dash fere inimigos.', 'Deepnest, a sudeste da Fonte Termal', 'Capa Sombria', '1/13/Sharp_Shadow.png'],
 ['Shape of Unn', 2, 'Ao curar, o Cavaleiro muda de forma e se move livremente.', 'Lake of Unn', 'Lágrima de Isma', 'b/b4/Shape_of_Unn.png'],
 ['Nailmaster\'s Glory', 1, 'Artes do ferrão mais rápidas e fortes.', 'Dada por Sly', 'Ter as 3 Artes do Ferrão', '0/0f/Nailmaster%27s_Glory.png'],
 ['Weaversong', 2, 'Tecelões acompanham e protegem o Cavaleiro.', 'Weavers\' Den', 'Nenhum confirmado', '2/26/Weaversong.png'],
 ['Dream Wielder', 1, 'Carrega o Ferrão dos Sonhos mais rápido e dá mais ALMA.', 'Dada pela Vidente', '500 de essência', '9/94/Dream_Wielder.png'],
 ['Dreamshield', 3, 'Escudo que acompanha e protege o Cavaleiro.', 'Campos de Repouso, ao sul da Vidente', 'Nenhum confirmado', '4/47/Dreamshield.png'],
 ['Grimmchild', 2, 'Parte do ritual da Trupe Grimm; coleta chamas dos Grimmkin.', 'Trupe Grimm (Dirtmouth)', 'Conteúdo extra: atualização Grimm Troupe', '9/91/Grimmchild.png', true],
 ['Carefree Melody', 3, 'Canção de proteção que pode evitar dano.', 'Dada por Nymm', 'Conteúdo extra: banir a Trupe Grimm', 'c/c4/Carefree_Melody.png', true],
 ['Kingsoul', 5, 'Absorve ALMA lentamente e abre o caminho ao Berço.', 'Duas metades: Dama Branca e Palácio Branco', 'Ambas as metades', '3/34/Kingsoul.png'],
 ['Void Heart', 0, 'Unifica o Vazio sob a vontade do portador; não pode ser removido.', 'Berço (Abismo)', 'Kingsoul equipado', 'b/bb/Void_Heart.png']]
// Preços em Geo. Prioridade: hollowknight.wiki (quando o valor aparece); senão, valor que a maioria dos guias confirma.
const PRICE: Record<string, string> = {
  'Wayward Compass': '220 (após encontrar Cornifer)', 'Gathering Swarm': '300', 'Stalwart Shell': '200', 'Shaman Stone': '220', 'Sprintmaster': '400',
  'Steady Body': '120', 'Heavy Blow': '350', 'Longnail': '300', 'Quick Focus': '800', 'Lifeblood Heart': '250',
  'Fragile Heart': '350 (280 com Defender\'s Crest equipado)', 'Fragile Greed': '250 (200 com Defender\'s Crest equipado)', 'Fragile Strength': '600 (480 com Defender\'s Crest equipado)',
  'Unbreakable Heart': '12000', 'Unbreakable Greed': '9000', 'Unbreakable Strength': '15000' }
const slug = (n: string) => n.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-')
export const charms: Charm[] = rows.map(([name, cost, effect, location, requirement, img, extra]) => ({
  id: slug(name), name, cost, effect, location, requirement, extra, img: 'http://cdn.wikimg.net/en/hkwiki/images/' + img, price: PRICE[name],
  page: 'https://hollowknight.wiki/w/' + name.replace(/ /g, '_').replace(/'/g, '%27') }))
export const exclusive: string[][] = [['kingsoul', 'void-heart'], ['fragile-heart', 'unbreakable-heart'], ['fragile-greed', 'unbreakable-greed'], ['fragile-strength', 'unbreakable-strength'], ['grimmchild', 'carefree-melody']]
export const presets: { name: string; ids: string[] }[] = [
 { name: 'Exploração', ids: ['wayward-compass', 'gathering-swarm', 'sprintmaster', 'dashmaster', 'soul-catcher', 'stalwart-shell'] },
 { name: 'Chefes', ids: ['quick-slash', 'longnail', 'fury-of-the-fallen', 'steady-body', 'soul-catcher'] },
 { name: 'Feitiços', ids: ['shaman-stone', 'spell-twister', 'soul-catcher', 'soul-eater'] },
 { name: 'Radiância', ids: ['void-heart', 'quick-slash', 'longnail', 'dreamshield', 'steady-body', 'lifeblood-heart'] },
 { name: 'Defesa', ids: ['stalwart-shell', 'baldur-shell', 'lifeblood-heart', 'lifeblood-core', 'thorns-of-agony', 'steady-body'] },
 { name: 'Cura', ids: ['quick-focus', 'deep-focus', 'baldur-shell', 'spore-shroom'] }]
