import { Gamepad2 } from 'lucide-react'
import type { ComponentType } from 'react'
import { imgIcon, type IconProps } from './NavIcon'
export type View = 'mapas' | 'rota' | 'completude' | 'colecionaveis' | 'amuletos' | 'ferrao' | 'chefes' | 'habilidades' | 'jogo'
export interface NavItem { id: View; label: string; Icon: ComponentType<IconProps> }
// Ícones: imagens em public/img/nav (um arquivo por aba, mesmo nome do id). "Jogo (PC)" mantém o ícone de controle.
const ALL: NavItem[] = [
 { id: 'mapas', label: 'Mapa', Icon: imgIcon('mapas') }, { id: 'rota', label: 'Rota principal', Icon: imgIcon('rota') }, { id: 'completude', label: 'Rumo ao 112%', Icon: imgIcon('completude') },
 { id: 'colecionaveis', label: 'Colecionáveis', Icon: imgIcon('colecionaveis') }, { id: 'amuletos', label: 'Amuletos', Icon: imgIcon('amuletos') }, { id: 'ferrao', label: 'Ferrão', Icon: imgIcon('ferrao') },
 { id: 'chefes', label: 'Chefes', Icon: imgIcon('chefes') }, { id: 'habilidades', label: 'Habilidades', Icon: imgIcon('habilidades') }, { id: 'jogo', label: 'Jogo (PC)', Icon: Gamepad2 }]
// A aba "Jogo (PC)" existe em todas as plataformas: no PC lê o save; no celular vincula ao PC.
export const navItems = (_pc?: boolean) => ALL
