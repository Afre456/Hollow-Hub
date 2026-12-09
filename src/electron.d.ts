export interface SaveFile { slot: number; mtime: number }
export interface SavesApi { list(): Promise<{ dir: string; exists: boolean; files: SaveFile[] }>; read(slot: number): Promise<{ ok: boolean; playerData?: Record<string, unknown>; error?: string }>; choose(): Promise<string>; watch(cb: () => void): void }
declare global { interface Window { electronAPI?: { saves: SavesApi } } }
