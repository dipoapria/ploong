/* Konfeti di kanvas global. 'leaf' dipakai Jimat Daun Keberuntungan. */

let canvas: HTMLCanvasElement | null = null
export const registerConfetti = (c: HTMLCanvasElement | null) => {
  canvas = c
}

export function confettiBurst(kind: 'normal' | 'leaf' = 'normal') {
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = canvas
  const r = cv.getBoundingClientRect()
  const dpr = devicePixelRatio || 1
  cv.width = r.width * dpr
  cv.height = r.height * dpr
  const x = cv.getContext('2d')!
  x.scale(dpr, dpr)
  const css = getComputedStyle(document.documentElement)
  const cols =
    kind === 'leaf'
      ? ['#4CAF6E', '#7ED39A', '#9EDF7A', '#2F8A6B']
      : ['--pink', '--pink-d', '--mint-d', '--butter-d', '--lilac-d'].map(v => css.getPropertyValue(v).trim() || '#F497B6')
  const emo = kind === 'leaf' ? ['🥦', '🍃', '🥬'] : ['💩', '🌸', '✨', '🧻']
  const ps = Array.from({ length: 120 }, () => ({
    x: r.width / 2 + (Math.random() - 0.5) * 40,
    y: r.height * 0.38,
    vx: (Math.random() - 0.5) * 12,
    vy: -Math.random() * 12 - 4,
    s: Math.random() * 7 + 4,
    c: cols[Math.floor(Math.random() * cols.length)],
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.3,
    e: Math.random() < 0.14 ? emo[Math.floor(Math.random() * emo.length)] : null,
  }))
  let f = 0
  const loop = () => {
    x.clearRect(0, 0, r.width, r.height)
    ps.forEach(p => {
      p.vy += 0.32
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      x.save()
      x.translate(p.x, p.y)
      x.rotate(p.rot)
      if (p.e) {
        x.font = '18px serif'
        x.fillText(p.e, -9, 6)
      } else if (kind === 'leaf') {
        x.fillStyle = p.c
        x.beginPath()
        x.ellipse(0, 0, p.s, p.s / 2.2, 0, 0, Math.PI * 2)
        x.fill()
      } else {
        x.fillStyle = p.c
        x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
      }
      x.restore()
    })
    if (++f < 180) requestAnimationFrame(loop)
    else x.clearRect(0, 0, r.width, r.height)
  }
  loop()
}
