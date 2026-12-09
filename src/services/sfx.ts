import { getUI } from './uiSettings'
// Efeitos sonoros sintetizados na hora (Web Audio): não há arquivos de áudio. Respeitam o volume e o "mudo" das configurações.
export type Sfx = 'check' | 'uncheck' | 'tick' | 'tab' | 'open' | 'close' | 'milestone'
let ctx: AudioContext | null = null, master: GainNode | null = null, noiseBuf: AudioBuffer | null = null
function ensure(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  const comp = ctx.createDynamicsCompressor(); master = ctx.createGain()
  master.connect(comp); comp.connect(ctx.destination)
  return ctx
}
function tone(c: AudioContext, f: number, t: number, dur: number, o: { type?: OscillatorType; gain?: number; to?: number } = {}) {
  const osc = c.createOscillator(), g = c.createGain()
  osc.type = o.type ?? 'sine'; osc.frequency.setValueAtTime(f, t)
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? 0.15, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g); g.connect(master!); osc.start(t); osc.stop(t + dur + 0.02)
}
function whoosh(c: AudioContext, t: number, dur: number, from: number, to: number, gain: number) {
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 1.1
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f); f.connect(g); g.connect(master!); s.start(t); s.stop(t + dur + 0.02)
}
export function playSfx(name: Sfx) {
  const ui = getUI()
  if (!ui.sound || ui.volume <= 0 || document.hidden) return
  const c = ensure(); if (!c || !master) return
  if (c.state === 'suspended') void c.resume()
  master.gain.value = ui.volume * ui.volume * 0.9
  const t = c.currentTime + 0.01
  switch (name) {
    case 'check': tone(c, 784, t, 0.45, { gain: 0.2 }); tone(c, 1568, t, 0.28, { gain: 0.04 }); tone(c, 1175, t + 0.07, 0.55, { gain: 0.17 }); tone(c, 2349, t + 0.07, 0.3, { gain: 0.035 }); break
    case 'uncheck': tone(c, 392, t, 0.17, { type: 'triangle', gain: 0.14, to: 294 }); break
    case 'tick': tone(c, 1400, t, 0.04, { gain: 0.06 }); break
    case 'tab': whoosh(c, t, 0.24, 500, 2200, 0.09); tone(c, 196, t, 0.24, { type: 'triangle', gain: 0.06, to: 262 }); break
    case 'open': whoosh(c, t, 0.3, 300, 1400, 0.07); tone(c, 131, t, 0.36, { type: 'triangle', gain: 0.11, to: 196 }); tone(c, 1319, t + 0.12, 0.4, { gain: 0.045 }); break
    case 'close': whoosh(c, t, 0.2, 1400, 300, 0.06); tone(c, 196, t, 0.26, { type: 'triangle', gain: 0.09, to: 131 }); break
    case 'milestone': [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => { tone(c, f, t + i * 0.09, 1.1, { gain: 0.15 }); tone(c, f * 2, t + i * 0.09, 0.6, { gain: 0.03 }) }); break
  }
}
