import { useEffect, useId, useRef } from 'react'
import { paletteOf, type Palette } from './palette'
import { SEGS, itemById, type Item, type Slot } from './items'

export type Mood =
  | 'happy'
  | 'excited'
  | 'love'
  | 'proud'
  | 'worried'
  | 'sad'
  | 'shy'
  | 'wink'
  | 'shocked'
  | 'sleepy'
  | 'strain'
  | 'ew'
  | 'dizzy'

export type Outfit = { color: string } & Partial<Record<Slot, string | null>>
/** id gaya aura (lib/style) → jenis aura Cici */
export const auraOf = (id: string) => (id === 'aura-hati' ? 'hati' : id === 'aura-bintang' ? 'bintang' : null)
export const DEFAULT_OUTFIT: Outfit = { color: 'pink', head: 'pita-pink' }

const INK = '#3A2030'
const L = { x: 64, y: 84 }
const R = { x: 96, y: 84 }
/** Lengan, lengkap dengan lengan baju kalau pakaian badannya punya. Koordinat sebelum diputar: pangkal di bawah, ujung di atas. */
function Arm({ cx, cy, p, sleeve, uid }: { cx: number; cy: number; p: Palette; sleeve?: Item['sleeve']; uid: string }) {
  return (
    <g>
      <clipPath id={uid}>
        <ellipse cx={cx} cy={cy} rx={6.5} ry={11} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={6.5} ry={11} fill={p.worm} />
      {sleeve && (
        <g clipPath={`url(#${uid})`}>
          <rect x={cx - 8} y={cy + 11 - 22 * sleeve.len} width={16} height={22 * sleeve.len + 1} fill={sleeve.fill} />
          {sleeve.lace &&
            [0, 1, 2].map(k => <circle key={k} cx={cx - 2 + (k % 2) * 4} cy={cy - 6 + k * 6} r={1.2} fill="#fff" opacity={0.75} />)}
          {sleeve.len < 1 && <rect x={cx - 8} y={cy + 11 - 22 * sleeve.len} width={16} height={1.6} fill="#3A2030" opacity={0.25} />}
        </g>
      )}
      <ellipse cx={cx} cy={cy} rx={6.5} ry={11} fill="none" stroke={p.wormD} strokeWidth={2} />
    </g>
  )
}

function OpenEye({ x, y, small, tear }: { x: number; y: number; small?: boolean; tear?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={11} ry={13} fill="#fff" stroke="var(--c-d)" strokeWidth={1.2} />
      <g className="pupil">
        {small ? (
          <circle cx={x} cy={y + 1} r={3.6} fill={INK} />
        ) : (
          <>
            <ellipse cx={x} cy={y + 2} rx={7.5} ry={8.8} fill={INK} />
            <circle cx={x + 3} cy={y - 2} r={3.3} fill="#fff" />
            <circle cx={x - 2.6} cy={y + 5.5} r={1.6} fill="#fff" opacity={0.9} />
          </>
        )}
      </g>
      {tear && <ellipse cx={x} cy={y + 9} rx={9} ry={4} fill="#9ED4F6" opacity={0.75} />}
    </g>
  )
}
const Lashes = () => (
  <g fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round">
    <path d="M53 79 l-6 -3 M55 73 l-5 -5 M59 70 l-2 -6 M107 79 l6 -3 M105 73 l5 -5 M101 70 l2 -6" />
  </g>
)
const arcEye = (x: number, y: number) => `M${x - 9} ${y + 3} Q${x} ${y - 9} ${x + 9} ${y + 3}`
const heart =(x: number, y: number, s = 1) =>
  `M ${x} ${y + 7 * s} C ${x - 13 * s} ${y - 3 * s}, ${x - 7 * s} ${y - 13 * s}, ${x} ${y - 5 * s} C ${x + 7 * s} ${y - 13 * s}, ${x + 13 * s} ${y - 3 * s}, ${x} ${y + 7 * s} Z`
const spiral =(x: number, y: number) => `M${x - 7} ${y} a7 7 0 1 1 14 0 a5 5 0 1 1 -10 0 a3 3 0 1 1 6 0`

function Face({ mood }: { mood: Mood }) {
  const stroke = { fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  let eyes: JSX.Element
  let mouth: JSX.Element
  let extra: JSX.Element | null = null
  switch (mood) {
    case 'excited':
      eyes = <path d={`${arcEye(L.x, L.y)} ${arcEye(R.x, R.y)}`} {...stroke} strokeWidth={3.6} />
      mouth = (
        <g>
          <path d="M67 99 Q80 122 93 99 Z" fill={INK} />
          <ellipse cx={80} cy={111} rx={6.5} ry={3.6} fill="#FF7FA8" />
        </g>
      )
      break
    case 'love':
      eyes = (
        <g className="beat">
          <path d={heart(L.x, L.y, 1.15)} fill="#FF4F86" stroke="#C93768" strokeWidth={1.2} />
          <path d={heart(R.x, R.y, 1.15)} fill="#FF4F86" stroke="#C93768" strokeWidth={1.2} />
        </g>
      )
      mouth = <path d="M70 101 Q80 113 90 101 Q80 106 70 101 Z" fill={INK} />
      break
    case 'proud':
      eyes = <path d={`${arcEye(L.x, L.y)} ${arcEye(R.x, R.y)}`} {...stroke} />
      mouth = <path d="M70 102 Q82 110 92 99" {...stroke} />
      break
    case 'worried':
      eyes = (
        <g className="blink">
          <OpenEye {...L} />
          <OpenEye {...R} />
        </g>
      )
      mouth = <path d="M69 107 q5.5 -4 11 0 q5.5 4 11 0" {...stroke} strokeWidth={2.6} />
      extra = (
        <g>
          <path d="M52 66 L69 60 M108 66 L91 60" {...stroke} strokeWidth={2.6} />
          <path className="drip" d="M120 58 Q126 67 120 71 Q114 67 120 58 Z" fill="#9ED4F6" />
        </g>
      )
      break
    case 'sad':
      eyes = (
        <g>
          <OpenEye {...L} tear />
          <OpenEye {...R} tear />
        </g>
      )
      mouth = <path d="M70 110 Q80 101 90 110" {...stroke} />
      extra = (
        <g>
          <path d="M53 68 L69 62 M107 68 L91 62" {...stroke} strokeWidth={2.6} />
          <path className="tear" d="M54 98 Q58 106 54 110 Q50 106 54 98 Z" fill="#9ED4F6" />
          <path className="tear t2" d="M106 98 Q110 106 106 110 Q102 106 106 98 Z" fill="#9ED4F6" />
        </g>
      )
      break
    case 'shy':
      eyes = (
        <g>
          <ellipse cx={L.x} cy={L.y} rx={11} ry={13} fill="#fff" stroke="var(--c-d)" strokeWidth={1.2} />
          <ellipse cx={R.x} cy={R.y} rx={11} ry={13} fill="#fff" stroke="var(--c-d)" strokeWidth={1.2} />
          <ellipse cx={L.x - 3} cy={L.y + 4} rx={6.5} ry={7.5} fill={INK} />
          <ellipse cx={R.x - 3} cy={R.y + 4} rx={6.5} ry={7.5} fill={INK} />
          <circle cx={L.x - 1} cy={L.y + 1} r={2.6} fill="#fff" />
          <circle cx={R.x - 1} cy={R.y + 1} r={2.6} fill="#fff" />
        </g>
      )
      mouth = <path d="M73 106 q3.5 -3 7 0 q3.5 3 7 0" {...stroke} strokeWidth={2.4} />
      extra = <path d="M42 97 l4 -6 M48 99 l4 -6 M54 100 l4 -6 M106 100 l4 -6 M112 99 l4 -6 M118 97 l4 -6" stroke="#FF4F86" strokeWidth={2} strokeLinecap="round" />
      break
    case 'wink':
      eyes = (
        <g>
          <OpenEye {...L} />
          <path d={`M${R.x - 9} ${R.y - 5} L${R.x + 6} ${R.y + 1} L${R.x - 9} ${R.y + 7}`} {...stroke} strokeWidth={3.4} />
        </g>
      )
      mouth = (
        <g>
          <path d="M70 101 Q80 110 90 101" {...stroke} />
          <path d="M80 105 q2 10 9 4 q-1 -4 -1 -6" fill="#FF7FA8" stroke={INK} strokeWidth={1.6} />
        </g>
      )
      break
    case 'shocked':
      eyes = (
        <g>
          <OpenEye {...L} small />
          <OpenEye {...R} small />
        </g>
      )
      mouth = <ellipse cx={80} cy={108} rx={6} ry={8} fill={INK} />
      extra = <path d="M54 62 Q63 56 72 61 M88 61 Q97 56 106 62" {...stroke} strokeWidth={2.6} />
      break
    case 'sleepy':
      eyes = <path d={`M55 86 Q64 91 73 86 M87 86 Q96 91 105 86`} {...stroke} />
      mouth = <ellipse cx={80} cy={106} rx={3.5} ry={4.5} fill={INK} />
      extra = (
        <g className="zzz" fill={INK} fontFamily="Fredoka, sans-serif" fontWeight={700}>
          <text x={118} y={44} fontSize={14}>
            z
          </text>
          <text x={128} y={30} fontSize={10}>
            z
          </text>
        </g>
      )
      break
    case 'strain':
      eyes = (
        <path
          d={`M${L.x - 8} ${L.y - 7} L${L.x + 7} ${L.y} L${L.x - 8} ${L.y + 7} M${R.x + 8} ${R.y - 7} L${R.x - 7} ${R.y} L${R.x + 8} ${R.y + 7}`}
          {...stroke}
          strokeWidth={3.4}
        />
      )
      mouth = (
        <g>
          <rect x={67} y={100} width={26} height={11} rx={5} fill="#fff" stroke={INK} strokeWidth={2.4} />
          <path d="M74 100 V111 M80 100 V111 M86 100 V111" stroke={INK} strokeWidth={1.4} />
        </g>
      )
      extra = (
        <g>
          <ellipse cx={50} cy={100} rx={10} ry={6} fill="#FF4F6E" opacity={0.45} />
          <ellipse cx={110} cy={100} rx={10} ry={6} fill="#FF4F6E" opacity={0.45} />
          <path className="drip" d="M40 66 Q45 74 40 78 Q35 74 40 66 Z" fill="#9ED4F6" />
          <path d="M110 50 l6 -2 -2 6 6 -2" fill="none" stroke="#E2414F" strokeWidth={2} />
        </g>
      )
      break
    case 'ew':
      eyes = (
        <g>
          <path d={`M${L.x - 9} ${L.y} L${L.x + 9} ${L.y - 2}`} {...stroke} />
          <OpenEye {...R} />
        </g>
      )
      mouth = (
        <g>
          <path d="M68 106 q4 -4 8 0 q4 4 8 0 q4 -4 8 0" {...stroke} strokeWidth={2.4} />
          <path d="M86 107 q4 8 8 2" fill="#9EDF7A" stroke={INK} strokeWidth={1.4} />
        </g>
      )
      extra = (
        <g>
          <ellipse cx={50} cy={100} rx={9} ry={5} fill="#7ED39A" opacity={0.45} />
          <ellipse cx={110} cy={100} rx={9} ry={5} fill="#7ED39A" opacity={0.45} />
        </g>
      )
      break
    case 'dizzy':
      eyes = <path className="spin" d={`${spiral(L.x, L.y)} ${spiral(R.x, R.y)}`} {...stroke} strokeWidth={2.4} />
      mouth = <path d="M70 106 q5 -5 10 0 q5 5 10 0" {...stroke} strokeWidth={2.4} />
      break
    default:
      eyes = (
        <g className="blink">
          <OpenEye {...L} />
          <OpenEye {...R} />
        </g>
      )
      mouth = <path d="M70 101 Q80 112 90 101" {...stroke} />
  }
  const showLashes = !['strain', 'sleepy', 'dizzy'].includes(mood)
  const cheeks = mood !== 'strain' && mood !== 'ew'
  return (
    <g>
      {cheeks && (
        <g fill="#FF7FA8" opacity={mood === 'shy' || mood === 'love' ? 0.8 : 0.5}>
          <ellipse cx={50} cy={100} rx={8} ry={4.8} />
          <ellipse cx={110} cy={100} rx={8} ry={4.8} />
        </g>
      )}
      {eyes}
      {showLashes && <Lashes />}
      {mouth}
      {extra}
    </g>
  )
}

interface Props {
  mood?: Mood
  outfit?: Outfit
  /** matikan animasi (untuk thumbnail) */
  still?: boolean
  /** mata mengikuti jari/kursor */
  track?: boolean
  /** aura di sekitar Cici (dari Gaya Ploong) */
  aura?: boolean | 'hati' | 'bintang' | null
  /** ubah angka ini untuk memicu animasi loncat */
  bump?: number
  viewBox?: string
  className?: string
  onTap?: () => void
  onLongPress?: () => void
  label?: string
}

export function Cici({ mood = 'happy', outfit = DEFAULT_OUTFIT, still, track, aura, bump, viewBox = '0 0 160 200', className = '', onTap, onLongPress, label = 'Cici si cacing' }: Props) {
  const p = paletteOf(outfit.color)
  const uid = useId().replace(/:/g, '')
  const svg = useRef<SVGSVGElement>(null)
  const inner = useRef<SVGGElement>(null)
  const press = useRef<{ t: number; long: boolean } | null>(null)

  // loncat (squash & stretch)
  useEffect(() => {
    if (!bump || !inner.current) return
    const g = inner.current
    g.classList.remove('boing')
    void g.getBoundingClientRect()
    g.classList.add('boing')
  }, [bump])

  // mata mengikuti jari/kursor + sesekali melirik sendiri
  useEffect(() => {
    if (!track || still) return
    const el = svg.current
    if (!el) return
    let raf = 0
    let lastMove = Date.now()
    const look = (dx: number, dy: number) => {
      el.style.setProperty('--px', `${dx.toFixed(2)}px`)
      el.style.setProperty('--py', `${dy.toFixed(2)}px`)
    }
    const onMove = (e: PointerEvent) => {
      lastMove = Date.now()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const cy = r.top + r.height * 0.42
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 160) * 3.6
        look((dx / d) * k, (dy / d) * k)
      })
    }
    const idle = window.setInterval(() => {
      if (Date.now() - lastMove < 2500) return
      const a = Math.random() * Math.PI * 2
      look(Math.cos(a) * 3, Math.sin(a) * 2.5)
      window.setTimeout(() => Date.now() - lastMove > 2500 && look(0, 0), 1100)
    }, 4200)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.clearInterval(idle)
      cancelAnimationFrame(raf)
    }
  }, [track, still])

  const draw = (slot: Slot, back = false) => {
    const it = itemById(outfit[slot])
    if (!it?.draw || !!it.back !== back) return null
    return <g className={`acc acc-${slot}`}>{it.draw(p, uid)}</g>
  }
  const bg = itemById(outfit.bg)
  const interactive = !!(onTap || onLongPress)
  const worn = (['body', 'neck', 'tail'] as Slot[]).map(s => itemById(outfit[s])).filter(Boolean) as Item[]
  const segItems = worn.filter(it => it.segs)
  const sleeve = worn.find(it => it.sleeve)?.sleeve

  return (
    <svg
      ref={svg}
      viewBox={viewBox}
      className={`cici ${still ? 'still' : ''} mood-${mood} ${className}`}
      data-mood={mood}
      role={interactive ? 'button' : 'img'}
      aria-label={label}
      tabIndex={interactive ? 0 : undefined}
      style={{ ['--c' as string]: p.worm, ['--c-d' as string]: p.wormD }}
      onKeyDown={e => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onTap?.()
        }
      }}
      onPointerDown={() => {
        if (!interactive) return
        const t = window.setTimeout(() => {
          if (press.current) {
            press.current.long = true
            onLongPress?.()
          }
        }, 550)
        press.current = { t, long: false }
      }}
      onPointerUp={() => {
        if (!press.current) return
        window.clearTimeout(press.current.t)
        if (!press.current.long) onTap?.()
        press.current = null
      }}
      onPointerLeave={() => {
        if (press.current) window.clearTimeout(press.current.t)
        press.current = null
      }}
      onContextMenu={e => interactive && e.preventDefault()}
    >
      {bg && (
        <g>
          <clipPath id={`${uid}bg`}>
            <circle cx={80} cy={112} r={78} />
          </clipPath>
          <g clipPath={`url(#${uid}bg)`}>{bg.draw?.(p, uid)}</g>
        </g>
      )}
      <ellipse cx={86} cy={193} rx={40} ry={5} fill="#3A2030" opacity={0.08} />
      <g ref={inner} className="ci-inner">
        {draw('body', true)}
        <g className="ci-body">
          {SEGS.map(([x, y, r], i) => {
            const wear = segItems.flatMap(it => it.segs!.filter(s => s.i === i))
            return (
              <g key={i} className="seg" style={{ ['--i' as string]: i }}>
                <clipPath id={`${uid}s${i}`}>
                  <circle cx={x} cy={y} r={r} />
                </clipPath>
                <circle cx={x} cy={y} r={r} fill={p.worm} stroke={p.wormD} strokeWidth={2.2} />
                <ellipse cx={x - r * 0.25} cy={y - r * 0.38} rx={r * 0.4} ry={r * 0.2} fill={p.belly} opacity={0.85} />
                {wear.some(s => s.clip) && (
                  <>
                    <g clipPath={`url(#${uid}s${i})`}>{wear.filter(s => s.clip).map((s, k) => <g key={k}>{s.draw(p, uid)}</g>)}</g>
                    <ellipse cx={x - r * 0.3} cy={y - r * 0.42} rx={r * 0.38} ry={r * 0.16} fill="#fff" opacity={0.22} />
                    <circle cx={x} cy={y} r={r} fill="none" stroke={p.wormD} strokeWidth={2.2} />
                  </>
                )}
                {wear.filter(s => !s.clip).map((s, k) => (
                  <g key={'u' + k}>{s.draw(p, uid)}</g>
                ))}
                {i === 0 && draw('tail')}
              </g>
            )
          })}
        </g>
        <g className="head">
          <circle cx={80} cy={82} r={42} fill={p.worm} stroke={p.wormD} strokeWidth={2.4} />
          <ellipse cx={62} cy={58} rx={13} ry={6} fill={p.belly} opacity={0.9} transform="rotate(-24 62 58)" />
          <Face mood={mood} />
          {draw('eyes')}
          {draw('face')}
          <g transform="translate(3 0)">{draw('neck')}</g>
          {draw('head')}
        </g>
        <g className="armwrap arm-l">
          <g transform="rotate(-40 42 140)">
            <Arm cx={42} cy={140} p={p} sleeve={sleeve} uid={`${uid}al`} />
          </g>
        </g>
        <g className="armwrap arm-r">
          <g transform="translate(7 3)">{draw('hand')}</g>
          <g transform="rotate(40 96 134)">
            <Arm cx={96} cy={134} p={p} sleeve={sleeve} uid={`${uid}ar`} />
          </g>
        </g>
        {aura === 'hati' && (
          <g className="aura" fill="#FF6F9C">
            <path d={heart(24, 62, 0.6)} />
            <path d={heart(138, 44, 0.5)} />
            <path d={heart(142, 132, 0.6)} />
            <path d={heart(18, 130, 0.45)} />
          </g>
        )}
        {(aura === true || aura === 'bintang') && (
          <g className="aura" fill="#FFD24A">
            <path d="M26 60 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" />
            <path d="M136 40 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z" />
            <path d="M140 132 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
            <path d="M20 128 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z" />
          </g>
        )}
      </g>
    </svg>
  )
}
