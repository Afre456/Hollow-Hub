export interface SaveFile { slot: number; mtime: number }
export interface SaveRead { ok: boolean; playerData?: Record<string, unknown>; sceneData?: unknown; error?: string; file?: string }
export interface SavesApi { list(): Promise<{ dir: string; exists: boolean; files: SaveFile[] }>; read(slot: number): Promise<SaveRead>; pick(): Promise<SaveRead | null>; choose(): Promise<string>; watch(cb: () => void): void }
export interface GameInfo { dir: string | null; modded: boolean; mods: string[] }
export interface GameApi { detect(): Promise<GameInfo>; choose(): Promise<GameInfo | null> }
declare global { interface Window { electronAPI?: { saves: SavesApi; game?: GameApi } } }
