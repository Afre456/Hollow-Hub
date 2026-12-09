import { useEffect, useRef } from 'react'
import { useUI } from '../services/uiSettings'
// Fundo vivo: pequenas luzes à deriva (como as lucioleiras do ícone). Pausa quando a aba está escondida e some se os efeitos estiverem desligados.
export default function Ambient() {
  const { fx } = useUI()
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current; if (!cv || !fx) return
    const g = cv.getContext('2d'); if (!g) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0, h = 0, raf = 0, last = 0
    const size = () => { w = window.innerWidth; h = window.innerHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }
    size(); window.addEventListener('resize', size)
    const n = w < 768 ? 16 : 30
    const mk = (init: boolean) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: 0.8 + Math.random() * 1.8, v: 6 + Math.random() * 14, sw: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.9, a: 0.25 + Math.random() * 0.5, hue: Math.random() < 0.8 ? 218 : 262 })
    const ps = Array.from({ length: n }, () => mk(true))
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) { last = now; return }
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
      g.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.y -= p.v * dt; p.sw += p.sp * dt; p.x += Math.sin(p.sw) * 8 * dt
        if (p.y < -10) Object.assign(p, mk(false), { x: Math.random() * w })
        const tw = 0.55 + 0.45 * Math.sin(p.sw * 2.3), R = p.r * 7
        const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R)
        gr.addColorStop(0, `hsla(${p.hue},90%,85%,${p.a * tw})`); gr.addColorStop(0.35, `hsla(${p.hue},90%,70%,${p.a * tw * 0.25})`); gr.addColorStop(1, `hsla(${p.hue},90%,70%,0)`)
        g.fillStyle = gr; g.fillRect(p.x - R, p.y - R, R * 2, R * 2)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size) }
  }, [fx])
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}
