export interface Boss { id: string; name: string; region: string; arena: string; requirement: string; reward: string; tip?: string; essence?: number; extra?: string; page?: string; verified?: boolean }
export interface BossGroup { id: string; title: string; note?: string; bosses: Boss[] }
const W = 'https://hollowknight.wiki/w/'
const DB = W + 'Dream_Boss'
export const bossGroups: BossGroup[] = [
 { id: 'main', title: 'Chefes da rota principal', bosses: [
  { id: 'b-falseknight', name: 'False Knight', region: 'Encruzilhadas Esquecidas', arena: 'Sala de chefe a leste das Encruzilhadas', requirement: 'Nenhum confirmado.', reward: 'Libera o caminho; o corpo permite enfrentar o Failed Champion com o Ferrão dos Sonhos.', tip: 'Acerte a armadura; quando o inseto aparecer, golpeie-o.', page: W + 'Bosses_(Hollow_Knight)' },
  { id: 'b-hornet1', name: 'Hornet Protetora', region: 'Caminho Verde', arena: 'Caminho Verde', requirement: 'Entrada do Caminho Verde (Elder Baldur derrotado com Espírito Vingativo).', reward: 'Capa de Asa de Mariposa', tip: 'Ela é rápida: mantenha distância e golpeie quando pousar.', page: W + 'Hornet_(Hollow_Knight)' },
  { id: 'b-soulmaster', name: 'Mestre das Almas', region: 'Cidade das Lágrimas', arena: 'Topo do Soul Sanctum', requirement: 'Chegar ao topo do Soul Sanctum.', reward: 'Mergulho Desolador', tip: 'Ele se teleporta; fique em movimento e golpeie depois dos ataques.', page: W + 'Soul_Master' },
  { id: 'b-vessel', name: 'Receptáculo Quebrado', region: 'Bacia Antiga', arena: 'Oeste da Bacia Antiga', requirement: 'Coração de Cristal.', reward: 'Acesso às Asas do Monarca', page: W + 'Broken_Vessel' },
  { id: 'b-watchers', name: 'Cavaleiros Vigias', region: 'Cidade das Lágrimas', arena: 'Watcher\'s Spire', requirement: 'Chegar à torre.', reward: 'Acesso a Lurien, o Vigia', page: W + 'Lurien' },
  { id: 'b-uumuu', name: 'Uumuu', region: 'Fog Canyon', arena: 'Fog Canyon', requirement: 'Chegar à Fog Canyon (Lágrima de Isma abre o acesso).', reward: 'Acesso a Monomon, a Professora', page: W + 'Monomon_the_Teacher' },
  { id: 'b-traitor', name: 'Lorde Traidor', region: 'Jardim da Rainha', arena: 'Estufa ao norte', requirement: 'Chegar ao Jardim da Rainha.', reward: 'Acesso à Dama Branca', page: W + 'Queen%27s_Gardens' },
  { id: 'b-hornet2', name: 'Hornet Sentinela', region: 'Borda do Reino', arena: 'Borda do Reino', requirement: 'Chegar à Borda do Reino.', reward: 'Marca do Rei', page: W + 'Hornet_(Hollow_Knight)' },
  { id: 'b-hollow', name: 'Hollow Knight', region: 'Templo do Ovo Negro', arena: 'Templo do Ovo Negro', requirement: 'Três Sonhadores destruídos; Coração do Vazio para o final verdadeiro.', reward: 'Entrada no sonho da Radiância (com Coração do Vazio)', page: W + 'Temple_of_the_Black_Egg' },
  { id: 'b-radiance', name: 'Radiância', region: 'Sonho da Radiância', arena: 'Dentro do sonho', requirement: 'Coração do Vazio e Ferrão Despertado no Hollow Knight.', reward: 'Final Dream No More', page: W + 'The_Radiance' }] },
 { id: 'optional', title: 'Chefes opcionais', bosses: [
  { id: 'b-mawlek', name: 'Brooding Mawlek', region: 'Encruzilhadas Esquecidas', arena: 'Extremo oeste das Encruzilhadas', requirement: 'Nenhum requisito listado.', reward: 'Fragmento de máscara', page: W + 'Mask_Shard_(Hollow_Knight)' },
  { id: 'b-gruz', name: 'Gruz Mother', region: 'Encruzilhadas Esquecidas', arena: 'Encruzilhadas Esquecidas', requirement: 'Nenhum requisito listado.', reward: '1% de completude (wiki)', page: W + 'Gruz_Mother' },
  { id: 'b-collector', name: 'The Collector', region: 'Cidade das Lágrimas', arena: 'Tower of Love, Cidade das Lágrimas', requirement: 'Chave do Amor (Lágrima de Isma para pegá-la).', reward: '1% de completude (wiki)', page: W + 'The_Collector' },
  { id: 'b-mantis', name: 'Mantis Lords', region: 'Aldeia dos Louva-a-Deus', arena: 'Sala dos Mantis Lords', requirement: 'Chegar à Mantis Village.', reward: 'Abre o baú do amuleto Mark of Pride', page: W + 'Charms' },
  { id: 'b-dung', name: 'Dung Defender', region: 'Hidrovias Reais', arena: 'Leste das Hidrovias Reais', requirement: 'Chegar às Hidrovias Reais.', reward: 'Defender\'s Crest', tip: 'Evite as bolas de esterco e golpeie quando ele sair do chão.', page: W + 'Dung_Defender' },
  { id: 'b-flukemarm', name: 'Flukemarm', region: 'Hidrovias Reais', arena: 'Hidrovias Reais', requirement: 'Nenhum confirmado.', reward: 'Flukenest', page: W + 'Charms' },
  { id: 'b-nosk', name: 'Nosk', region: 'Deepnest', arena: 'Toca a oeste da Fonte Termal', requirement: 'Asas do Monarca ou Coração de Cristal para a sala oculta.', reward: 'Acesso ao Minério Pálido', page: W + 'Nosk' },
  { id: 'b-hive', name: 'Hive Knight', region: 'The Hive', arena: 'The Hive', requirement: 'Chegar à Colmeia.', reward: 'Libera a sala do amuleto Hiveblood', page: W + 'Charms' }] },
 { id: 'warriors', title: 'Guerreiros dos Sonhos', note: 'Exigem o Ferrão dos Sonhos comum. Total de 1100 de essência (7 lutas). A wiki vende o Warrior\'s Grave Pin na Iselda por 180 para marcar os túmulos.', bosses: [
  { id: 'w-xero', name: 'Xero', region: 'Campos de Repouso', arena: 'Perto da sala da Vidente', requirement: 'Ferrão dos Sonhos.', reward: '100 de essência', essence: 100, page: DB },
  { id: 'w-gorb', name: 'Gorb', region: 'Howling Cliffs', arena: 'Howling Cliffs', requirement: 'Ferrão dos Sonhos.', reward: '100 de essência', essence: 100, page: DB },
  { id: 'w-hu', name: 'Elder Hu', region: 'Wastes Fúngicos', arena: 'Wastes Fúngicos', requirement: 'Ferrão dos Sonhos.', reward: '100 de essência', essence: 100, page: DB },
  { id: 'w-marmu', name: 'Marmu', region: 'Jardim da Rainha', arena: 'Jardim da Rainha', requirement: 'Ferrão dos Sonhos.', reward: '150 de essência', essence: 150, page: DB },
  { id: 'w-noeyes', name: 'No Eyes', region: 'Caminho Verde', arena: 'Caminho Verde (perto do Stone Sanctuary)', requirement: 'Ferrão dos Sonhos.', reward: '200 de essência', essence: 200, page: DB },
  { id: 'w-galien', name: 'Galien', region: 'Deepnest', arena: 'Deepnest', requirement: 'Ferrão dos Sonhos.', reward: '200 de essência', essence: 200, page: DB },
  { id: 'w-markoth', name: 'Markoth', region: 'Borda do Reino', arena: 'Borda do Reino', requirement: 'Ferrão dos Sonhos.', reward: '250 de essência', essence: 250, page: DB }] },
 { id: 'dreambosses', title: 'Chefes de sonho (corpos de chefes)', note: 'Entre no sonho golpeando o corpo do chefe original com o Ferrão dos Sonhos.', bosses: [
  { id: 'd-failed', name: 'Failed Champion', region: 'Encruzilhadas Esquecidas', arena: 'Corpo do False Knight', requirement: 'Ferrão dos Sonhos; False Knight derrotado.', reward: '300 de essência', essence: 300, page: DB },
  { id: 'd-tyrant', name: 'Soul Tyrant', region: 'Cidade das Lágrimas', arena: 'Corpo do Mestre das Almas', requirement: 'Ferrão dos Sonhos; Mestre das Almas derrotado.', reward: '300 de essência', essence: 300, page: DB },
  { id: 'd-lostkin', name: 'Lost Kin', region: 'Bacia Antiga', arena: 'Corpo do Receptáculo Quebrado', requirement: 'Ferrão dos Sonhos; Receptáculo Quebrado derrotado.', reward: '400 de essência', essence: 400, page: DB }] },
 { id: 'extra', title: 'Conteúdo adicional (atualizações gratuitas)', note: 'Opcionais e fora da rota principal.', bosses: [
  { id: 'x-whitedefender', name: 'White Defender', region: 'Hidrovias Reais', arena: 'Corpo do Dung Defender', requirement: 'Conteúdo Hidden Dreams.', reward: '300 de essência', essence: 300, extra: 'Hidden Dreams', page: DB },
  { id: 'x-greyprince', name: 'Grey Prince Zote', region: 'Dirtmouth (porão de Bretta)', arena: 'Porão de Bretta', requirement: 'Conteúdo Hidden Dreams; pode ser perdido.', reward: '300 de essência', essence: 300, extra: 'Hidden Dreams', page: DB },
  { id: 'x-grimm', name: 'Troupe Master Grimm', region: 'Dirtmouth', arena: 'Tenda da Trupe Grimm', requirement: 'Acender a Nightmare Lantern (Howling Cliffs) e coletar as primeiras chamas.', reward: 'Entalhe de amuleto (Grimm) e 1% de completude', extra: 'Grimm Troupe', page: W + 'Troupe_Master_Grimm' },
  { id: 'x-nkg', name: 'Nightmare King Grimm', region: 'Dirtmouth', arena: 'Tenda da Trupe Grimm', requirement: 'Conteúdo Grimm Troupe.', reward: 'Variante de Grimm', extra: 'Grimm Troupe', page: DB },
  { id: 'x-colosseum', name: 'Provas do Coliseu dos Tolos', region: 'Coliseu dos Tolos', arena: 'Coliseu dos Tolos', requirement: 'Chegar ao Coliseu.', reward: 'Prova do Guerreiro: entalhe. Prova do Conquistador: Minério Pálido.', page: W + 'Pale_Ore' }] }]
