/* Perayaan di kanvas global. Jenisnya ditentukan Gaya Ploong → Perayaan. */

export type ConfettiKind = 'normal' | 'sayur' | 'kembangapi' | 'pelangi' | 'bendungan'

let canvas: HTMLCanvasElement | null = null
export const registerConfetti = (c: HTMLCanvasElement | null) => {
  canvas = c
}

interface P {
  x: number
  y: number
  vx: number
  vy: number
  s: number
  c: string
  rot: number
  vr: number
  e: string | null
  g: number
  life: number
  shape: 'rect' | 'leaf' | 'dot' | 'drop'
}

export function confettiBurst(kind: ConfettiKind = 'normal') {
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = canvas
  const r = cv.getBoundingClientRect()
  const dpr = devicePixelRatio || 1
  cv.width = r.width * dpr
  cv.height = r.height * dpr
  const x = cv.getContext('2d')!
  x.scale(dpr, dpr)
  const css = getComputedStyle(document.documentElement)
  const theme = ['--pink', '--pink-d', '--mint-d', '--butter-d', '--lilac-d'].map(v => css.getPropertyValue(v).trim() || '#F497B6')
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  const ps: P[] = []
  const W = r.width
  const H = r.height
  const base = (o: Partial<P>): P => ({ x: W / 2, y: H * 0.38, vx: 0, vy: 0, s: 6, c: theme[0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, e: null, g: 0.32, life: 999, shape: 'rect', ...o })

  if (kind === 'normal' || kind === 'sayur') {
    const cols = kind === 'sayur' ? ['#4CAF6E', '#7ED39A', '#9EDF7A', '#2F8A6B'] : theme
    const emo = kind === 'sayur' ? ['🥦', '🍃', '🥬', '🥕'] : ['💩', '🌸', '✨', '🧻']
    for (let i = 0; i < 120; i++)
      ps.push(
        base({
          x: W / 2 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 12,
          vy: -Math.random() * 12 - 4,
          s: Math.random() * 7 + 4,
          c: pick(cols),
          e: Math.random() < (kind === 'sayur' ? 0.35 : 0.14) ? pick(emo) : null,
          shape: kind === 'sayur' ? 'leaf' : 'rect',
        }),
      )
  }
  if (kind === 'kembangapi') {
    for (let b = 0; b < 4; b++) {
      const cx = W * (0.2 + Math.random() * 0.6)
      const cy = H * (0.18 + Math.random() * 0.3)
      const col = pick(['#FF5C8A', '#FFD24A', '#7BC6F0', '#9EDF7A', '#C8B4FF'])
      for (let i = 0; i < 36; i++) {
        const a = (Math.PI * 2 * i) / 36
        const sp = 3 + Math.random() * 2.5
        ps.push(base({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 3, c: col, g: 0.05, life: 70 + b * 18, shape: 'dot' }))
      }
    }
  }
  if (kind === 'pelangi') {
    const rainbow = ['#FF5C5C', '#FF9F43', '#FFD24A', '#7ED39A', '#5DB5E8', '#9C7FD6']
    for (let i = 0; i < 160; i++) {
      const band = i % 6
      ps.push(base({ x: -20 - Math.random() * 80, y: H * 0.3 + band * 7 + Math.sin(i) * 3, vx: 7 + Math.random() * 2, vy: -0.6 + Math.random() * 0.3, s: 7, c: rainbow[band], g: 0.01, life: 140, shape: 'dot' }))
    }
    for (let i = 0; i < 6; i++) ps.push(base({ x: -40 - i * 30, y: H * 0.33, vx: 7.5, vy: 0, e: '💨', g: 0, life: 140 }))
  }
  if (kind === 'bendungan') {
    for (let i = 0; i < 170; i++)
      ps.push(
        base({
          x: W * Math.random(),
          y: H + 10,
          vx: (Math.random() - 0.5) * 3,
          vy: -Math.random() * 14 - 7,
          s: Math.random() * 5 + 3,
          c: pick(['#7BC6F0', '#5DB5E8', '#9ED4F6', '#E4F2FD']),
          g: 0.36,
          shape: 'drop',
          e: Math.random() < 0.08 ? '💧' : null,
        }),
      )
  }

  let f = 0
  const loop = () => {
    x.clearRect(0, 0, W, H)
    ps.forEach(p => {
      if (f > p.life) return
      p.vy += p.g
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      x.save()
      x.translate(p.x, p.y)
      x.rotate(p.shape === 'drop' ? 0 : p.rot)
      x.globalAlpha = p.life < 999 ? Math.max(0, 1 - f / p.life) : 1
      if (p.e) {
        x.font = '18px serif'
        x.fillText(p.e, -9, 6)
      } else if (p.shape === 'leaf') {
        x.fillStyle = p.c
        x.beginPath()
        x.ellipse(0, 0, p.s, p.s / 2.2, 0, 0, Math.PI * 2)
        x.fill()
      } else if (p.shape === 'dot' || p.shape === 'drop') {
        x.fillStyle = p.c
        x.beginPath()
        x.arc(0, 0, p.s / 2, 0, Math.PI * 2)
        x.fill()
      } else {
        x.fillStyle = p.c
        x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
      }
      x.restore()
    })
    if (++f < 190) requestAnimationFrame(loop)
    else x.clearRect(0, 0, W, H)
  }
  loop()
}
