export interface NailItem { id: string; name: string; where: string; requirement: string; effect: string; page: string; note?: string }
const W = 'https://hollowknight.wiki/w/'
export const nailArts: NailItem[] = [
 { id: 'art-cyclone', name: 'Cyclone Slash (Mestre Mato)', where: 'Howling Cliffs', requirement: 'Gratuito; fale com o Mestre do Ferrão Mato.', effect: 'Giro contínuo do ferrão, atinge inimigos em todos os lados.', page: W + 'Nailmaster_Mato' },
 { id: 'art-dash', name: 'Dash Slash (Mestre Oro)', where: 'Borda do Reino', requirement: '800 de Geo (valor citado por 4 fontes).', effect: 'Golpe rápido à frente logo após o dash.', page: W + 'Nailmaster_Oro' },
 { id: 'art-great', name: 'Great Slash (Mestre Sheo)', where: 'Caminho Verde (cabana no fim de um túnel de espinhos)', requirement: 'Coração de Cristal ou Asas do Monarca (wiki).', effect: 'Corte enorme e forte direto à frente.', page: W + 'Nailmaster_Sheo' },
 { id: 'art-glory', name: 'Nailmaster\'s Glory (amuleto)', where: 'Dirtmouth (Sly)', requirement: 'Aprender as 3 Artes do Ferrão.', effect: 'Artes do ferrão mais rápidas e fortes.', page: W + 'Nailmaster%27s_Glory' }]
export const nailUpgrades: NailItem[] = [
 { id: 'nail-1', name: 'Ferrão Afiado', where: 'Ferreiro do Ferrão (extremo oeste da Cidade das Lágrimas)', requirement: '250 de Geo.', effect: 'Mais dano.', page: W + 'Pale_Ore' },
 { id: 'nail-2', name: 'Ferrão Canalizado', where: 'Ferreiro do Ferrão', requirement: '800 de Geo e 1 Minério Pálido.', effect: 'Mais dano.', page: W + 'Pale_Ore' },
 { id: 'nail-3', name: 'Ferrão Enrolado', where: 'Ferreiro do Ferrão', requirement: '2000 de Geo e 2 Minérios Pálidos.', effect: 'Mais dano.', page: W + 'Pale_Ore' },
 { id: 'nail-4', name: 'Ferrão Puro', where: 'Ferreiro do Ferrão', requirement: '4000 de Geo e 3 Minérios Pálidos.', effect: 'Dano máximo.', page: W + 'Pale_Ore', note: 'Total: 7.050 de Geo e 6 minérios.' }]
