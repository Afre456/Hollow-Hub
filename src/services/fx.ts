// Pequena explosão de "faíscas de alma" ao marcar um item (some sozinha; desligada em "Efeitos visuais: desligado").
export function burst(x: number, y: number) {
  if (document.documentElement.dataset.fx === 'off') return
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.5, d = 18 + Math.random() * 22
    const s = document.createElement('span'); s.className = 'burst-p'
    s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--s:${3 + Math.random() * 3}px`
    document.body.appendChild(s); setTimeout(() => s.remove(), 750)
  }
}
