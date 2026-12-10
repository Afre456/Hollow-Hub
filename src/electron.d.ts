export interface SaveFile { slot: number; mtime: number }
export interface SaveRead { ok: boolean; playerData?: Record<string, unknown>; sceneData?: unknown; error?: string; file?: string }
export interface SavesApi { list(): Promise<{ dir: string; exists: boolean; files: SaveFile[] }>; read(slot: number): Promise<SaveRead>; raw(slot: number): Promise<{ ok: boolean; buffer?: Uint8Array; error?: string }>; pick(): Promise<SaveRead | null>; choose(): Promise<string>; watch(cb: () => void): void }
export interface GameInfo { dir: string | null; modded: boolean; mods: string[] }
export interface GameApi { detect(): Promise<GameInfo>; choose(): Promise<GameInfo | null> }
export interface MapApi { status(): Promise<{ dir: string; cached: number; total: number; running: boolean }>; download(minLevel: number): Promise<{ ok: boolean; error?: string; failed?: number }>; cancel(): Promise<boolean>; onProgress(cb: (p: { done: number; total: number }) => void): () => void }
export interface LinkDevice { id: string; name: string; created: number; lastSeen: number }
export interface LinkStatus { enabled: boolean; running: boolean; port: number; ips: { name: string; address: string }[]; pin: string | null; pinExpires: number; hostname: string; devices: LinkDevice[]; ok?: boolean; error?: string }
export interface HostLinkApi { status(): Promise<LinkStatus>; enable(on: boolean): Promise<LinkStatus>; newPin(): Promise<LinkStatus>; revoke(id: string): Promise<LinkStatus> }
declare global { interface Window { electronAPI?: { saves: SavesApi; game?: GameApi; map?: MapApi }; hhLink?: HostLinkApi } }
