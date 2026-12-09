import type { ComponentType } from 'react'
export type IconProps = { size?: number | string; className?: string }
const base = import.meta.env.BASE_URL
// Ícone de aba feito de imagem (public/img/nav/<nome>.webp). Mesma interface dos ícones do lucide: size e className.
export const imgIcon = (name: string): ComponentType<IconProps> =>
  function NavImgIcon({ size = 20, className = '' }: IconProps) {
    return <img src={`${base}img/nav/${name}.webp`} width={size} height={size} alt="" aria-hidden="true" draggable={false} className={`object-contain shrink-0 ${className}`} style={{ width: size, height: size }} />
  }
