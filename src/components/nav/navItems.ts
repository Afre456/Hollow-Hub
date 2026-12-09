import { Map as MapIcon, Compass, Percent, Gem, Sparkles, Sword, Skull, Wand2, Gamepad2, type LucideIcon } from 'lucide-react'
export type View = 'mapas' | 'rota' | 'completude' | 'colecionaveis' | 'amuletos' | 'ferrao' | 'chefes' | 'habilidades' | 'jogo'
export interface NavItem { id: View; label: string; Icon: LucideIcon }
const ALL: NavItem[] = [
 { id: 'mapas', label: 'Mapa', Icon: MapIcon }, { id: 'rota', label: 'Rota principal', Icon: Compass }, { id: 'completude', label: 'Rumo ao 112%', Icon: Percent },
 { id: 'colecionaveis', label: 'Colecionáveis', Icon: Gem }, { id: 'amuletos', label: 'Amuletos', Icon: Sparkles }, { id: 'ferrao', label: 'Ferrão', Icon: Sword },
 { id: 'chefes', label: 'Chefes', Icon: Skull }, { id: 'habilidades', label: 'Habilidades', Icon: Wand2 }, { id: 'jogo', label: 'Jogo (PC)', Icon: Gamepad2 }]
export const navItems = (pc: boolean) => ALL.filter(i => i.id !== 'jogo' || pc)
