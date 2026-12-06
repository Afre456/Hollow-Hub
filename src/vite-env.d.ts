/// <reference types="vite/client" />

interface Window {
  /** Ponte nativa (Electron/Android). Ausente no navegador. */
  HollowNative?: { platform?: string; saveFile: (name: string, text: string) => Promise<boolean> | void }
  /** Chamado pelo botão "voltar" nativo; retorna true se tratou o clique. */
  onBack?: () => boolean
}
