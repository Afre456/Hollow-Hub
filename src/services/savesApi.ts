import { useLink, remoteSaves } from './link'
import type { SavesApi } from '../electron'
/** Saves do PC: direto (app do PC) ou pela rede local (celular vinculado). undefined = sem acesso. */
export function useSavesApi(): SavesApi | undefined {
  const link = useLink()
  return window.electronAPI?.saves ?? (link ? remoteSaves : undefined)
}
