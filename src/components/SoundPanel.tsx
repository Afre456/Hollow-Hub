import { Volume2, VolumeX, Sparkles } from 'lucide-react'
import { setUI, useUI } from '../services/uiSettings'
import { playSfx } from '../services/sfx'
const Switch = ({ on, label, onClick, icon }: { on: boolean; label: string; onClick: () => void; icon: React.ReactNode }) =>
  <button role="switch" aria-checked={on} onClick={onClick} className="w-full flex items-center gap-2 px-2 py-2 border border-line rounded bg-panel/60 hover:border-ice/50 transition-colors">
    {icon}<span className="flex-1 text-left">{label}</span>
    <span className={`sw ${on ? 'sw-on' : ''}`}><i /></span></button>
export default function SoundPanel() {
  const ui = useUI()
  return <div className="space-y-2 text-xs">
    <Switch on={ui.sound} label="Efeitos sonoros" icon={ui.sound ? <Volume2 size={14} /> : <VolumeX size={14} />} onClick={() => { setUI({ sound: !ui.sound }); if (!ui.sound) setTimeout(() => playSfx('check'), 30) }} />
    <label className={`flex items-center gap-2 px-1 ${ui.sound ? '' : 'opacity-40'}`}><span className="text-mist w-14">Volume</span>
      <input type="range" min={0} max={100} value={Math.round(ui.volume * 100)} disabled={!ui.sound} aria-label="Volume dos efeitos" className="flex-1 accent-[#a9c9ff]"
        onChange={e => setUI({ volume: Number(e.target.value) / 100 })} onPointerUp={() => playSfx('check')} onKeyUp={() => playSfx('check')} /></label>
    <Switch on={ui.fx} label="Efeitos visuais" icon={<Sparkles size={14} />} onClick={() => setUI({ fx: !ui.fx })} />
  </div>
}
