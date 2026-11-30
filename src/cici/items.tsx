import type { ReactNode } from 'react'
import type { Palette } from './palette'

/*
 * Lemari Cici. Semua aksesoris digambar dengan SVG di atas koordinat Cici (viewBox 0 0 160 200):
 *  kepala pusat (80,82) r42 · mata (64,84) & (96,84) · mulut (80,104) · leher (76,124)
 *  badan (66,138) & (62,158) · ujung tangan kanan (104,122) · ujung ekor (122,170)
 */

export type Slot = 'head' | 'eyes' | 'face' | 'neck' | 'body' | 'hand' | 'tail' | 'bg'

/*
 * Supaya baju terlihat menyatu, pakaian badan digambar DI DALAM ruas badan (segs) dan dipotong
 * mengikuti bentuk ruas, jadi ikut bergoyang. Lengan baju (sleeve) menempel di lengan, dan barang
 * di tangan ikut bergerak bersama tangan.
 * Ruas: 0 (122,170,r9) ujung ekor · 1 (108,178,r12) · 2 (92,180,r15) · 3 (74,174,r18) · 4 (62,158,r20) · 5 (66,138,r22) dada
 */
export interface SegDraw {
  i: number
  /** potong mengikuti lingkaran ruas */
  clip?: boolean
  draw: (p: Palette, uid: string) => ReactNode
}
export interface Item {
  id: string
  slot: Slot
  name: string
  /** digambar di belakang badan */
  back?: boolean
  draw?: (p: Palette, uid: string) => ReactNode
  segs?: SegDraw[]
  sleeve?: { fill: string; len: number; lace?: boolean }
}

export const SLOTS: { id: Slot | 'color'; name: string; view: string }[] = [
  { id: 'color', name: 'Warna', view: '20 30 120 165' },
  { id: 'head', name: 'Kepala', view: '22 -6 116 100' },
  { id: 'eyes', name: 'Mata', view: '34 58 92 54' },
  { id: 'face', name: 'Wajah', view: '36 76 88 70' },
  { id: 'neck', name: 'Leher', view: '38 100 78 64' },
  { id: 'body', name: 'Badan', view: '12 108 112 88' },
  { id: 'hand', name: 'Tangan', view: '74 68 70 80' },
  { id: 'tail', name: 'Ekor', view: '84 60 70 134' },
  { id: 'bg', name: 'Latar', view: '0 30 160 160' },
]

const O = '#3A2030'
const sk = { stroke: O, strokeWidth: 1.6, strokeLinejoin: 'round' as const }

function bow(x: number, y: number, s: number, fill: string, rot = 18, dots = true) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 L-14 -10 Q-20 0 -14 11 Z" fill={fill} {...sk} strokeWidth={1.4 / s} />
      <path d="M0 0 L14 -10 Q20 0 14 11 Z" fill={fill} {...sk} strokeWidth={1.4 / s} />
      {dots && (
        <g fill="#fff">
          <circle cx={-11} cy={-3} r={1.6} />
          <circle cx={-12} cy={4} r={1.3} />
          <circle cx={11} cy={-3} r={1.6} />
          <circle cx={12} cy={4} r={1.3} />
        </g>
      )}
      <circle r={4.5} fill={fill} {...sk} strokeWidth={1.4 / s} />
    </g>
  )
}
const heart = (x: number, y: number, s = 1) =>
  `M ${x} ${y + 7 * s} C ${x - 13 * s} ${y - 3 * s}, ${x - 7 * s} ${y - 13 * s}, ${x} ${y - 5 * s} C ${x + 7 * s} ${y - 13 * s}, ${x + 13 * s} ${y - 3 * s}, ${x} ${y + 7 * s} Z`
const star = (cx: number, cy: number, r: number, inner = 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * inner : r
    return `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`
  }).join(' ') + 'Z'
const duck = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={16} ry={11} fill="#FFD24A" {...sk} />
    <circle cx={10} cy={-8} r={8} fill="#FFD24A" {...sk} />
    <path d="M17 -8 L25 -6 L17 -3 Z" fill="#FF8A3D" {...sk} />
    <circle cx={12} cy={-10} r={1.6} fill={O} />
    <path d="M-6 2 Q0 -2 6 4" fill="none" {...sk} />
  </g>
)

export const SEGS: [number, number, number][] = [
  [122, 170, 9],
  [108, 178, 12],
  [92, 180, 15],
  [74, 174, 18],
  [62, 158, 20],
  [66, 138, 22],
]
function box(i: number, fill: string) {
  const [x, y, r] = SEGS[i]
  return <rect x={x - r - 2} y={y - r - 2} width={2 * r + 4} height={2 * r + 4} fill={fill} />
}
function plaid(i: number) {
  const [x, y, r] = SEGS[i]
  return (
    <g>
      {box(i, '#3B6FD8')}
      <g strokeWidth={3} opacity={0.75}>
        {Array.from({ length: 7 }, (_, k) => (
          <path key={'v' + k} d={`M${x - r + k * 7} ${y - r} V${y + r}`} stroke={k % 2 ? '#E2414F' : '#FFD24A'} />
        ))}
        {Array.from({ length: 7 }, (_, k) => (
          <path key={'h' + k} d={`M${x - r} ${y - r + k * 7} H${x + r}`} stroke={k % 2 ? '#FFD24A' : '#E2414F'} />
        ))}
      </g>
    </g>
  )
}
function lace(i: number) {
  const [x, y, r] = SEGS[i]
  const dots: JSX.Element[] = []
  for (let a = -r; a <= r; a += 7)
    for (let b = -r; b <= r; b += 7) {
      const off = ((b + r) / 7) % 2 ? 3.5 : 0
      dots.push(<circle key={`${a},${b}`} cx={x + a + off} cy={y + b} r={1.3} fill="#fff" opacity={0.75} />)
    }
  return <g>{dots}</g>
}
function batik(i: number, base: string) {
  const [x, y, r] = SEGS[i]
  return (
    <g>
      {box(i, base)}
      <g fill="none" stroke="#F3DDB3" strokeWidth={1.8} opacity={0.85}>
        {Array.from({ length: 8 }, (_, k) => (
          <path key={k} d={`M${x - r - 10 + k * 8} ${y + r} q4 -6 0 -12 q-4 -6 0 -12 q4 -6 0 -12 q-4 -6 0 -12`} />
        ))}
      </g>
      {Array.from({ length: 4 }, (_, k) => (
        <circle key={k} cx={x - r + 6 + k * 11} cy={y - 4 + (k % 2) * 8} r={1.6} fill="#F3DDB3" />
      ))}
    </g>
  )
}
function jersey(id: string, name: string, c: string, accent: string, shorts: string, num: string): Item[] {
  return [
    {
      id, slot: 'body', name, sleeve: { fill: c, len: 0.5 },
      segs: [
        {
          i: 5, clip: true,
          draw: () => (
            <g>
              {box(5, c)}
              <rect x={44} y={114} width={4.5} height={48} fill={accent} />
              <rect x={83.5} y={114} width={4.5} height={48} fill={accent} />
              <path d="M57 120 L66 131 L75 120" fill="none" stroke={accent} strokeWidth={3.2} strokeLinejoin="round" />
              <text x={66} y={153} textAnchor="middle" fontSize={14} fontWeight={800} fill={accent} fontFamily="Fredoka, sans-serif">
                {num}
              </text>
            </g>
          ),
        },
        {
          i: 4, clip: true,
          draw: () => (
            <g>
              {box(4, shorts)}
              <rect x={40} y={140} width={46} height={4} fill={c} opacity={0.8} />
            </g>
          ),
        },
      ],
    },
  ]
}
function kebaya(id: string, name: string, cloth: string, accent: string, batikBase: string): Item[] {
  return [
    {
      id, slot: 'body', name, sleeve: { fill: cloth, len: 1, lace: true },
      segs: [
        {
          i: 5, clip: true,
          draw: () => (
            <g>
              {box(5, cloth)}
              {lace(5)}
              <rect x={62} y={114} width={9} height={48} fill={accent} opacity={0.9} />
              <path d="M52 158 Q66 150 80 158" fill="none" stroke={accent} strokeWidth={1.4} opacity={0.6} />
            </g>
          ),
        },
        {
          i: 5,
          draw: () => (
            <g fill="#FFD24A" stroke="#C9A227" strokeWidth={0.8}>
              <circle cx={66.5} cy={133} r={3.2} />
              <circle cx={66.5} cy={143} r={2.6} />
              <circle cx={66.5} cy={152} r={2.2} />
            </g>
          ),
        },
        ...[4, 3, 2].map(i => ({ i, clip: true, draw: () => batik(i, batikBase) })),
      ],
    },
  ]
}
function hijab(id: string, name: string, c: string, shade: string, pin: string): Item {
  return {
    id, slot: 'head', name,
    draw: () => (
      <g>
        <path
          fillRule="evenodd"
          d="M80 32 C118 32 130 60 128 92 C127 118 121 134 132 154 Q80 170 28 154 C39 134 33 118 32 92 C30 60 42 32 80 32 Z M44 91 A36 37 0 1 0 116 91 A36 37 0 1 0 44 91 Z"
          fill={c}
          stroke={shade}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path d="M44 91 A36 37 0 0 1 116 91" fill="none" stroke={shade} strokeWidth={3} opacity={0.45} />
        <path d="M40 132 Q60 146 80 140 M120 132 Q104 148 86 142 M50 60 Q62 46 80 44" fill="none" stroke={shade} strokeWidth={1.5} opacity={0.5} strokeLinecap="round" />
        <circle cx={112} cy={124} r={3.6} fill={pin} stroke={shade} strokeWidth={1} />
      </g>
    ),
  }
}

export const ITEMS: Item[] = [
  hijab('hijab-pink', 'Hijab Pink', '#F7A9C4', '#D9628C', '#FFD24A'),
  hijab('hijab-lilac', 'Hijab Ungu', '#CDB8F2', '#7258BD', '#FFFFFF'),
  hijab('hijab-mint', 'Hijab Mint', '#A8E3CF', '#3E9C7C', '#FFD24A'),
  hijab('hijab-hitam', 'Hijab Hitam', '#3A2D3A', '#1E141E', '#FF8FB1'),
  {
    id: 'sanggul', slot: 'head', name: 'Sanggul Melati',
    draw: () => (
      <g>
        <ellipse cx={80} cy={36} rx={24} ry={16} fill="#3A2420" {...sk} />
        <path d="M60 34 Q80 24 100 34 M64 42 Q80 34 96 42" fill="none" stroke="#5A3A30" strokeWidth={2} />
        {[60, 68, 76, 84, 92, 100].map((x, k) => (
          <circle key={x} cx={x} cy={48 + Math.abs(k - 2.5) * 1.6} r={3.2} fill="#fff" stroke="#E5DCC8" strokeWidth={0.8} />
        ))}
        <path d="M100 50 Q108 66 104 80" fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="0.1 6" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'pita-merahputih', slot: 'head', name: 'Pita Merah Putih',
    draw: () => (
      <g transform="translate(110 48) rotate(18) scale(1.25)">
        <path d="M0 0 L-14 -10 Q-20 0 -14 11 Z" fill="#E2414F" {...sk} strokeWidth={1.1} />
        <path d="M0 0 L14 -10 Q20 0 14 11 Z" fill="#fff" {...sk} strokeWidth={1.1} />
        <circle r={4.5} fill="#E2414F" {...sk} strokeWidth={1.1} />
      </g>
    ),
  },
  /* ---------------- KEPALA ---------------- */
  { id: 'pita-pink', slot: 'head', name: 'Pita Pink', draw: () => bow(110, 48, 1.25, '#E0608E') },
  { id: 'pita-polka', slot: 'head', name: 'Pita Ungu', draw: () => bow(110, 48, 1.25, '#9C7FD6') },
  { id: 'pita-jumbo', slot: 'head', name: 'Pita Jumbo', draw: () => bow(80, 38, 2.1, '#FF5C8A', 0) },
  {
    id: 'kucing', slot: 'head', name: 'Bando Kucing',
    draw: p => (
      <g>
        <path d="M50 60 L54 24 L76 44 Z" fill={p.worm} stroke={p.wormD} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M55 51 L57 33 L69 44 Z" fill="#FF8FB1" />
        <path d="M110 60 L106 24 L84 44 Z" fill={p.worm} stroke={p.wormD} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M105 51 L103 33 L91 44 Z" fill="#FF8FB1" />
        <path d="M44 62 Q80 30 116 62" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'kelinci', slot: 'head', name: 'Bando Kelinci',
    draw: () => (
      <g>
        <ellipse cx={66} cy={20} rx={8} ry={22} transform="rotate(-12 66 20)" fill="#fff" {...sk} />
        <ellipse cx={66} cy={22} rx={3.8} ry={15} transform="rotate(-12 66 22)" fill="#FFB3CB" />
        <ellipse cx={96} cy={22} rx={8} ry={22} transform="rotate(28 96 34)" fill="#fff" {...sk} />
        <ellipse cx={96} cy={24} rx={3.8} ry={15} transform="rotate(28 96 34)" fill="#FFB3CB" />
        <path d="M44 62 Q80 30 116 62" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'pesta', slot: 'head', name: 'Topi Pesta',
    draw: () => (
      <g>
        <path d="M60 50 L86 4 L104 46 Q82 56 60 50 Z" fill="#7BC6F0" {...sk} />
        <g fill="#FFE27A">
          <circle cx={78} cy={34} r={3} />
          <circle cx={88} cy={22} r={2.5} />
          <circle cx={93} cy={39} r={3} />
          <circle cx={71} cy={45} r={2.4} />
        </g>
        <circle cx={86} cy={4} r={6} fill="#FF5C8A" {...sk} />
      </g>
    ),
  },
  {
    id: 'koki', slot: 'head', name: 'Topi Koki',
    draw: () => (
      <g>
        <circle cx={62} cy={22} r={12} fill="#fff" {...sk} />
        <circle cx={98} cy={22} r={12} fill="#fff" {...sk} />
        <circle cx={80} cy={14} r={15} fill="#fff" {...sk} />
        <rect x={58} y={22} width={44} height={24} rx={4} fill="#fff" {...sk} />
        <path d="M66 24 V40 M80 24 V40 M94 24 V40" stroke="#E5DCE2" strokeWidth={2} />
      </g>
    ),
  },
  {
    id: 'baret', slot: 'head', name: 'Baret Seniman',
    draw: () => (
      <g>
        <ellipse cx={84} cy={44} rx={34} ry={12} transform="rotate(-8 84 44)" fill="#D8475C" {...sk} />
        <circle cx={88} cy={31} r={3.5} fill="#D8475C" {...sk} />
      </g>
    ),
  },
  {
    id: 'mahkota', slot: 'head', name: 'Mahkota',
    draw: () => (
      <g>
        <path d="M54 50 L55 18 L68 34 L80 10 L92 34 L105 18 L106 50 Q80 58 54 50 Z" fill="#FFD24A" {...sk} />
        <circle cx={80} cy={42} r={4.5} fill="#E0608E" {...sk} strokeWidth={1} />
        <circle cx={64} cy={44} r={3} fill="#7BC6F0" />
        <circle cx={96} cy={44} r={3} fill="#7BC6F0" />
        <circle cx={55} cy={17} r={2.5} fill="#FFF2B3" {...sk} strokeWidth={1} />
        <circle cx={80} cy={9} r={2.5} fill="#FFF2B3" {...sk} strokeWidth={1} />
        <circle cx={105} cy={17} r={2.5} fill="#FFF2B3" {...sk} strokeWidth={1} />
      </g>
    ),
  },
  {
    id: 'tiara', slot: 'head', name: 'Tiara',
    draw: () => (
      <g>
        <path d="M52 52 Q80 36 108 52" fill="none" stroke="#B7C6DA" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M64 47 L69 34 L74 44 Z M76 43 L80 24 L84 43 Z M86 44 L91 34 L96 47 Z" fill="#E6EEF8" {...sk} strokeWidth={1.2} />
        <circle cx={80} cy={34} r={3.5} fill="#FF5C8A" />
      </g>
    ),
  },
  {
    id: 'helm', slot: 'head', name: 'Helm Proyek',
    draw: () => (
      <g>
        <path d="M42 58 Q42 16 80 16 Q118 16 118 58 Z" fill="#FFD24A" {...sk} />
        <rect x={74} y={17} width={12} height={40} fill="#F2B807" />
        <rect x={34} y={54} width={92} height={8} rx={4} fill="#F2B807" {...sk} />
      </g>
    ),
  },
  {
    id: 'santa', slot: 'head', name: 'Topi Santa',
    draw: () => (
      <g>
        <path d="M48 54 Q60 6 110 20 Q122 30 124 44 Q88 40 48 54 Z" fill="#E2414F" {...sk} />
        <path d="M44 56 Q82 38 120 48" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
        <circle cx={124} cy={44} r={8} fill="#fff" {...sk} />
      </g>
    ),
  },
  {
    id: 'matahari', slot: 'head', name: 'Bunga Matahari',
    draw: () => (
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx={110} cy={34} rx={4.5} ry={9} transform={`rotate(${i * 36} 110 46)`} fill="#FFD24A" {...sk} strokeWidth={1} />
        ))}
        <circle cx={110} cy={46} r={7.5} fill="#8B5A3C" {...sk} strokeWidth={1.2} />
      </g>
    ),
  },
  {
    id: 'tunas', slot: 'head', name: 'Tunas Imut',
    draw: () => (
      <g>
        <path d="M80 42 Q79 30 82 20" fill="none" stroke="#4CAF6E" strokeWidth={3} strokeLinecap="round" />
        <path d="M82 22 Q94 8 102 20 Q92 30 82 22 Z" fill="#7ED39A" {...sk} />
        <path d="M81 28 Q68 14 60 25 Q72 34 81 28 Z" fill="#7ED39A" {...sk} />
      </g>
    ),
  },
  {
    id: 'headphone', slot: 'head', name: 'Headphone',
    draw: () => (
      <g>
        <path d="M40 80 Q38 28 80 28 Q122 28 120 80" fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
        <rect x={29} y={68} width={15} height={28} rx={7} fill="#FF5C8A" {...sk} />
        <rect x={116} y={68} width={15} height={28} rx={7} fill="#FF5C8A" {...sk} />
      </g>
    ),
  },
  {
    id: 'handuk', slot: 'head', name: 'Handuk Abis Mandi',
    draw: () => (
      <g>
        <path d="M40 60 Q34 22 80 20 Q126 22 120 60 Q80 44 40 60 Z" fill="#D6C2F7" {...sk} />
        <path d="M50 46 Q80 36 110 46" fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} />
        <path d="M74 22 Q78 0 98 8 Q92 18 88 24 Z" fill="#D6C2F7" {...sk} />
      </g>
    ),
  },
  {
    id: 'tisu', slot: 'head', name: 'Tisu di Kepala',
    draw: () => (
      <g>
        <path d="M96 30 Q114 40 108 60 Q104 76 116 88 L124 84 Q112 72 116 58 Q120 38 98 24 Z" fill="#fff" {...sk} />
        <rect x={62} y={14} width={36} height={30} rx={4} fill="#fff" {...sk} />
        <ellipse cx={80} cy={14} rx={18} ry={5} fill="#F4F0EA" {...sk} />
        <ellipse cx={80} cy={14} rx={6} ry={2} fill="#C9B8A8" />
        <path d="M110 66 l4 1 M108 54 l4 -1" stroke="#D9D0C6" strokeWidth={1.2} />
      </g>
    ),
  },
  {
    id: 'plunger', slot: 'head', name: 'Sedotan WC Nyangkut',
    draw: () => (
      <g>
        <rect x={77} y={0} width={6} height={28} rx={2} fill="#C98B4E" {...sk} />
        <path d="M56 48 Q56 24 80 24 Q104 24 104 48 Q80 42 56 48 Z" fill="#E2414F" {...sk} />
      </g>
    ),
  },
  {
    id: 'tanduk', slot: 'head', name: 'Tanduk Nakal',
    draw: () => (
      <g>
        <path d="M56 52 Q44 30 58 20 Q58 38 70 46 Z" fill="#E2414F" {...sk} />
        <path d="M104 52 Q116 30 102 20 Q102 38 90 46 Z" fill="#E2414F" {...sk} />
      </g>
    ),
  },
  {
    id: 'halo', slot: 'head', name: 'Lingkaran Malaikat',
    draw: () => (
      <g className="float">
        <ellipse cx={80} cy={22} rx={26} ry={7} fill="none" stroke="#FFF2B3" strokeWidth={10} opacity={0.6} />
        <ellipse cx={80} cy={22} rx={26} ry={7} fill="none" stroke="#FFD24A" strokeWidth={4.5} />
      </g>
    ),
  },
  { id: 'bebek', slot: 'head', name: 'Bebek Nangkring', draw: () => duck(78, 34, 1) },
  {
    id: 'koboi', slot: 'head', name: 'Topi Koboi',
    draw: () => (
      <g>
        <path d="M54 48 Q52 14 70 18 Q80 26 90 18 Q108 14 106 48 Z" fill="#C98B4E" {...sk} />
        <rect x={54} y={40} width={52} height={7} fill="#7A4A2A" />
        <path d="M32 50 Q80 68 128 50 Q122 42 80 46 Q38 42 32 50 Z" fill="#B07A4F" {...sk} />
      </g>
    ),
  },

  /* ---------------- MATA ---------------- */
  {
    id: 'bulat', slot: 'eyes', name: 'Kacamata Bulat',
    draw: () => (
      <g fill="none" stroke={O} strokeWidth={3}>
        <circle cx={64} cy={84} r={15} fill="#fff" fillOpacity={0.15} />
        <circle cx={96} cy={84} r={15} fill="#fff" fillOpacity={0.15} />
        <path d="M79 82 Q80 78 81 82 M49 82 L40 78 M111 82 L120 78" />
      </g>
    ),
  },
  {
    id: 'hati', slot: 'eyes', name: 'Kacamata Hati',
    draw: () => (
      <g>
        <path d={heart(64, 84, 1.45)} fill="#FF5C8A" fillOpacity={0.35} stroke="#E0608E" strokeWidth={3} />
        <path d={heart(96, 84, 1.45)} fill="#FF5C8A" fillOpacity={0.35} stroke="#E0608E" strokeWidth={3} />
        <path d="M78 80 Q80 77 82 80" fill="none" stroke="#E0608E" strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'hitam', slot: 'eyes', name: 'Kacamata Hitam',
    draw: () => (
      <g>
        <path d="M78 80 Q80 77 82 80 M48 80 L38 76 M112 80 L122 76" fill="none" stroke={O} strokeWidth={3} />
        <rect x={47} y={73} width={32} height={22} rx={9} fill="#2B2230" />
        <rect x={81} y={73} width={32} height={22} rx={9} fill="#2B2230" />
        <path d="M53 79 L60 79 M87 79 L94 79" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
      </g>
    ),
  },
  {
    id: 'piksel', slot: 'eyes', name: 'Kacamata Piksel',
    draw: () => (
      <g fill="#111">
        <rect x={40} y={75} width={80} height={6} />
        <rect x={48} y={81} width={28} height={6} />
        <rect x={84} y={81} width={28} height={6} />
        <rect x={52} y={87} width={20} height={5} />
        <rect x={88} y={87} width={20} height={5} />
        <rect x={52} y={81} width={5} height={5} fill="#fff" />
        <rect x={88} y={81} width={5} height={5} fill="#fff" />
      </g>
    ),
  },
  {
    id: 'renang', slot: 'eyes', name: 'Kacamata Renang',
    draw: () => (
      <g>
        <path d="M36 86 Q80 72 124 86" fill="none" stroke="#5DB5E8" strokeWidth={6} />
        <ellipse cx={64} cy={84} rx={14} ry={12} fill="#9ED4F6" fillOpacity={0.55} stroke="#2E86C1" strokeWidth={3} />
        <ellipse cx={96} cy={84} rx={14} ry={12} fill="#9ED4F6" fillOpacity={0.55} stroke="#2E86C1" strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'monokel', slot: 'eyes', name: 'Monokel',
    draw: () => (
      <g>
        <circle cx={96} cy={84} r={15} fill="#fff" fillOpacity={0.15} stroke="#C9A227" strokeWidth={3} />
        <path d="M110 92 Q120 116 104 140" fill="none" stroke="#C9A227" strokeWidth={1.5} strokeDasharray="2 2" />
      </g>
    ),
  },
  {
    id: 'tidur', slot: 'eyes', name: 'Masker Tidur',
    draw: () => (
      <g>
        <path d="M36 82 Q80 64 124 82" fill="none" stroke="#9C7FD6" strokeWidth={5} />
        <path d="M44 76 Q64 64 80 74 Q96 64 116 76 Q118 100 96 97 Q80 93 64 97 Q42 100 44 76 Z" fill="#D6C2F7" {...sk} />
        <path d="M55 86 Q64 92 73 86 M87 86 Q96 92 105 86" fill="none" stroke={O} strokeWidth={2} strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'bintang', slot: 'eyes', name: 'Kacamata Bintang',
    draw: () => (
      <g>
        <path d={star(64, 84, 17)} fill="#FFD24A" fillOpacity={0.4} stroke="#F2B807" strokeWidth={3} />
        <path d={star(96, 84, 17)} fill="#FFD24A" fillOpacity={0.4} stroke="#F2B807" strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'tigad', slot: 'eyes', name: 'Kacamata 3D',
    draw: () => (
      <g>
        <rect x={46} y={73} width={34} height={22} rx={3} fill="#E2414F" fillOpacity={0.55} stroke="#F4F4F4" strokeWidth={4} />
        <rect x={80} y={73} width={34} height={22} rx={3} fill="#3B82F6" fillOpacity={0.55} stroke="#F4F4F4" strokeWidth={4} />
        <rect x={44} y={71} width={72} height={26} rx={4} fill="none" stroke={O} strokeWidth={1.2} />
      </g>
    ),
  },
  {
    id: 'timun', slot: 'eyes', name: 'Timun Spa',
    draw: () => (
      <g>
        {[64, 96].map(x => (
          <g key={x}>
            <circle cx={x} cy={84} r={13} fill="#B5E38A" stroke="#5E9E3A" strokeWidth={3} />
            <circle cx={x} cy={84} r={8} fill="#D9F2C2" />
            {[0, 72, 144, 216, 288].map(a => (
              <ellipse key={a} cx={x} cy={80} rx={1} ry={2} transform={`rotate(${a} ${x} 84)`} fill="#8DBF63" />
            ))}
          </g>
        ))}
      </g>
    ),
  },

  /* ---------------- WAJAH ---------------- */
  {
    id: 'kumis', slot: 'face', name: 'Kumis Melintir',
    draw: () => (
      <path d="M80 97 Q70 89 60 95 Q52 100 55 108 Q58 100 66 102 Q74 104 80 100 Q86 104 94 102 Q102 100 105 108 Q108 100 100 95 Q90 89 80 97 Z" fill="#4A2A1C" />
    ),
  },
  {
    id: 'masker', slot: 'face', name: 'Masker Medis',
    draw: () => (
      <g>
        <path d="M58 96 L40 88 M102 96 L120 88" stroke="#E5EEF5" strokeWidth={2} />
        <path d="M58 93 Q80 87 102 93 L100 114 Q80 123 60 114 Z" fill="#BFE3F5" stroke="#6AA8D8" strokeWidth={1.5} />
        <path d="M62 101 Q80 97 98 101 M62 108 Q80 104 98 108" fill="none" stroke="#8EC6E6" strokeWidth={1.4} />
      </g>
    ),
  },
  {
    id: 'lipstik', slot: 'face', name: 'Bibir Merah',
    draw: () => <path d="M69 104 Q75 98 80 102 Q85 98 91 104 Q80 114 69 104 Z" fill="#E2414F" stroke="#A8273A" strokeWidth={1} />,
  },
  { id: 'tahilalat', slot: 'face', name: 'Tahi Lalat Genit', draw: () => <circle cx={102} cy={108} r={2.4} fill={O} /> },
  { id: 'stikerbintang', slot: 'face', name: 'Stiker Bintang', draw: () => <path d={star(114, 98, 8)} fill="#FFD24A" {...sk} strokeWidth={1.2} /> },
  { id: 'jenggot', slot: 'face', name: 'Jenggot Kambing', draw: () => <path d="M72 117 Q80 142 88 117 Q80 122 72 117 Z" fill="#8B5A3C" {...sk} strokeWidth={1} /> },
  {
    id: 'plester', slot: 'face', name: 'Plester Pipi',
    draw: () => (
      <g transform="rotate(-20 48 98)">
        <rect x={37} y={93} width={22} height={10} rx={3} fill="#F5C9A0" {...sk} strokeWidth={1.2} />
        <rect x={44} y={95} width={8} height={6} fill="#EAB68A" />
      </g>
    ),
  },

  /* ---------------- LEHER ---------------- */
  {
    id: 'dasi', slot: 'neck', name: 'Dasi Kupu-kupu',
    draw: () => (
      <g>
        <path d="M76 124 L61 115 L61 133 Z" fill="#E2414F" {...sk} />
        <path d="M76 124 L91 115 L91 133 Z" fill="#E2414F" {...sk} />
        <circle cx={76} cy={124} r={4} fill="#C42C3B" {...sk} strokeWidth={1.2} />
      </g>
    ),
  },
  {
    id: 'syal', slot: 'neck', name: 'Syal Rajut',
    draw: () => (
      <g>
        <path d="M58 126 L52 158 L65 158 L67 128 Z" fill="#7BC6F0" {...sk} />
        <path d="M48 117 Q76 132 104 115 L106 126 Q76 143 46 128 Z" fill="#7BC6F0" {...sk} />
        <path d="M54 152 h10 M56 144 h9" stroke="#fff" strokeWidth={2} />
      </g>
    ),
  },
  {
    id: 'mutiara', slot: 'neck', name: 'Kalung Mutiara',
    draw: () => (
      <g>
        {Array.from({ length: 9 }, (_, i) => {
          const t = i / 8
          return <circle key={i} cx={54 + 44 * t} cy={120 + 14 * Math.sin(Math.PI * t)} r={3.3} fill="#FFF8F0" stroke="#C9B8A8" strokeWidth={1} />
        })}
      </g>
    ),
  },
  {
    id: 'bling', slot: 'neck', name: 'Kalung Bling',
    draw: () => (
      <g>
        <path d="M54 120 Q76 140 98 120" fill="none" stroke="#FFD24A" strokeWidth={3} strokeDasharray="3 1.5" />
        <circle cx={76} cy={138} r={8} fill="#FFD24A" {...sk} />
        <text x={76} y={141.5} textAnchor="middle" fontSize={10} fontWeight={800} fill={O} fontFamily="Fredoka, sans-serif">
          P
        </text>
      </g>
    ),
  },
  {
    id: 'bandana', slot: 'neck', name: 'Bandana',
    draw: () => (
      <g>
        <path d="M50 118 Q76 128 102 116 L78 148 Z" fill="#E2414F" {...sk} />
        <g fill="#fff">
          <circle cx={70} cy={126} r={1.6} />
          <circle cx={84} cy={126} r={1.6} />
          <circle cx={77} cy={136} r={1.6} />
        </g>
      </g>
    ),
  },
  {
    id: 'pelaut', slot: 'neck', name: 'Kerah Pelaut',
    draw: () => (
      <g>
        <path d="M50 118 Q76 130 102 118 L96 142 L76 131 L56 142 Z" fill="#3B6FD8" {...sk} />
        <path d="M55 124 Q76 134 97 124" fill="none" stroke="#fff" strokeWidth={2} />
        <path d="M71 130 L81 130 L76 140 Z" fill="#E2414F" />
      </g>
    ),
  },
  {
    id: 'slaber', slot: 'neck', name: 'Slaber Bayi',
    draw: () => (
      <g>
        <path d="M58 121 Q76 130 94 121 Q98 152 76 154 Q54 152 58 121 Z" fill="#fff" stroke="#FF8FB1" strokeWidth={2.5} />
        <path d={heart(76, 140, 0.55)} fill="#FF8FB1" />
      </g>
    ),
  },

  /* ---------------- BADAN ---------------- */
  ...jersey('jersey-merah', 'Jersey Merah', '#E2414F', '#FFFFFF', '#FFFFFF', '10'),
  ...jersey('jersey-biru', 'Jersey Biru', '#3B6FD8', '#FFD24A', '#1F3F8A', '7'),
  ...jersey('jersey-kuning', 'Jersey Kuning', '#FFD24A', '#2F8A6B', '#2F8A6B', '9'),
  ...kebaya('kebaya-pink', 'Kebaya Pink', '#F6B3CB', '#D9628C', '#7A4A2A'),
  ...kebaya('kebaya-putih', 'Kebaya Putih', '#FFF6EC', '#C9A227', '#5B3A24'),
  ...kebaya('kebaya-lilac', 'Kebaya Ungu', '#D6C2F7', '#7258BD', '#3E3A6E'),
  {
    id: 'kaos', slot: 'body', name: 'Kaos Garis', sleeve: { fill: '#7BC6F0', len: 0.45 },
    segs: [
      {
        i: 5, clip: true,
        draw: () => (
          <g>
            {Array.from({ length: 10 }, (_, k) => (
              <rect key={k} x={40} y={114 + k * 5} width={54} height={5} fill={k % 2 ? '#fff' : '#7BC6F0'} />
            ))}
          </g>
        ),
      },
    ],
  },
  {
    id: 'tutu', slot: 'body', name: 'Rok Tutu',
    segs: [
      { i: 5, clip: true, draw: () => box(5, '#FFD6E6') },
      {
        i: 5,
        draw: () => (
          <g>
            <path d="M36 152 L40 170 L47 156 L53 173 L59 157 L65 174 L71 157 L78 172 L84 155 L90 168 L94 150 Q65 160 36 152 Z" fill="#FFB3D1" {...sk} />
            <path d="M39 151 L44 163 L50 154 L57 166 L63 155 L70 166 L76 154 L83 163 L90 149 Q65 158 39 151 Z" fill="#FFD6E6" {...sk} strokeWidth={1.2} />
          </g>
        ),
      },
    ],
  },
  {
    id: 'pelampung', slot: 'body', name: 'Pelampung Bebek',
    segs: [
      {
        i: 5,
        draw: () => (
          <g>
            <ellipse cx={66} cy={154} rx={31} ry={10} fill="#FFD24A" {...sk} />
            <ellipse cx={66} cy={151} rx={20} ry={4} fill="#F2B807" opacity={0.5} />
            <path d="M42 154 Q66 162 90 154" fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />
            {duck(96, 148, 0.55)}
          </g>
        ),
      },
    ],
  },
  {
    id: 'jubah', slot: 'body', name: 'Jubah Super', back: true,
    draw: () => <path d="M58 118 Q26 146 16 188 Q42 178 56 190 Q50 156 76 124 Z" fill="#E2414F" {...sk} />,
    segs: [{ i: 5, draw: () => <path d="M50 122 Q66 132 84 120 L80 128 Q66 136 52 128 Z" fill="#E2414F" {...sk} strokeWidth={1.2} /> }],
  },
  {
    id: 'sabuk', slot: 'body', name: 'Sabuk Juara',
    segs: [
      { i: 5, clip: true, draw: () => <rect x={40} y={147} width={54} height={10} fill="#3A2030" /> },
      {
        i: 5,
        draw: () => (
          <g>
            <ellipse cx={64} cy={153} rx={11} ry={8} fill="#FFD24A" {...sk} />
            <path d={star(64, 153, 5)} fill="#E0608E" />
          </g>
        ),
      },
    ],
  },
  {
    id: 'hula', slot: 'body', name: 'Rok Hula',
    segs: [
      {
        i: 5,
        draw: () => (
          <g>
            {Array.from({ length: 13 }, (_, k) => (
              <path key={k} d={`M${42 + k * 4} 153 Q${40 + k * 4} 165 ${43 + k * 4} 177`} fill="none" stroke={k % 2 ? '#4CAF6E' : '#7ED39A'} strokeWidth={4} strokeLinecap="round" />
            ))}
            <path d="M40 152 Q66 161 92 151" fill="none" stroke="#C98B4E" strokeWidth={4} strokeLinecap="round" />
            <circle cx={48} cy={154} r={4} fill="#FF5C8A" />
          </g>
        ),
      },
    ],
  },
  {
    id: 'popok', slot: 'body', name: 'Popok',
    segs: [
      {
        i: 3, clip: true,
        draw: () => (
          <g>
            {box(3, '#FFFFFF')}
            <path d="M54 164 Q74 172 94 164" fill="none" stroke="#7BC6F0" strokeWidth={3} />
            <path d={heart(76, 180, 0.45)} fill="#FFB3CB" />
          </g>
        ),
      },
      { i: 2, clip: true, draw: () => box(2, '#FFFFFF') },
      {
        i: 3,
        draw: () => (
          <g fill="#7BC6F0">
            <rect x={56} y={163} width={8} height={6} rx={2} />
            <rect x={86} y={163} width={8} height={6} rx={2} />
          </g>
        ),
      },
    ],
  },
  {
    id: 'sarung', slot: 'body', name: 'Sarung Kotak',
    segs: [4, 3, 2].map(i => ({ i, clip: true, draw: () => plaid(i) })),
  },

  /* ---------------- TANGAN ---------------- */
  {
    id: 'tisu-tangan', slot: 'hand', name: 'Gulungan Tisu',
    draw: () => (
      <g>
        <path d="M114 120 Q124 132 118 146 L111 143 Q116 132 111 124 Z" fill="#fff" {...sk} />
        <rect x={96} y={106} width={19} height={22} rx={3} fill="#fff" {...sk} />
        <ellipse cx={105.5} cy={106} rx={9.5} ry={3.2} fill="#F4F0EA" {...sk} />
        <ellipse cx={105.5} cy={106} rx={3} ry={1.2} fill="#C9B8A8" />
      </g>
    ),
  },
  {
    id: 'sikat', slot: 'hand', name: 'Sikat WC',
    draw: () => (
      <g>
        <path d="M101 128 L114 94" stroke="#7BC6F0" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={117} cy={86} rx={8} ry={11} transform="rotate(20 117 86)" fill="#fff" {...sk} />
        <path d="M110 82 l-4 -2 M112 77 l-3 -3 M118 75 l0 -4 M124 80 l4 -2" stroke={O} strokeWidth={1.2} />
      </g>
    ),
  },
  {
    id: 'sedot', slot: 'hand', name: 'Sedotan WC',
    draw: () => (
      <g>
        <path d="M101 128 L112 94" stroke="#C98B4E" strokeWidth={5} strokeLinecap="round" />
        <path d="M100 94 Q102 76 116 76 Q130 78 127 95 Q114 90 100 94 Z" fill="#E2414F" {...sk} />
      </g>
    ),
  },
  {
    id: 'hp', slot: 'hand', name: 'HP Sosmed',
    draw: () => (
      <g transform="rotate(10 107 114)">
        <rect x={97} y={98} width={20} height={32} rx={4} fill="#3A2030" />
        <rect x={99.5} y={101} width={15} height={26} rx={2} fill="#FFD9E6" />
        <path d={heart(107, 113, 0.4)} fill="#E0608E" />
        <circle cx={117} cy={98} r={5} fill="#E2414F" {...sk} strokeWidth={1} />
        <text x={117} y={100.5} textAnchor="middle" fontSize={7} fontWeight={800} fill="#fff" fontFamily="Nunito, sans-serif">
          9
        </text>
      </g>
    ),
  },
  {
    id: 'eskrim', slot: 'hand', name: 'Es Krim Cokelat',
    draw: () => (
      <g>
        <path d="M99 118 L108 142 L117 118 Z" fill="#E6B86A" {...sk} />
        <path d="M102 124 L114 124 M104 130 L112 130" stroke="#C99645" strokeWidth={1.2} />
        <path d="M97 119 Q108 104 119 119 Z" fill="#8B5A3C" {...sk} />
        <path d="M100.5 111 Q108 99 115.5 111 Z" fill="#8B5A3C" {...sk} />
        <path d="M104.5 103 Q108 91 111.5 103 Z" fill="#8B5A3C" {...sk} />
      </g>
    ),
  },
  {
    id: 'tulip', slot: 'hand', name: 'Bunga Tulip',
    draw: () => (
      <g>
        <path d="M102 128 Q106 112 106 100" fill="none" stroke="#4CAF6E" strokeWidth={3} strokeLinecap="round" />
        <path d="M105 116 Q114 108 118 112 Q112 120 105 118 Z" fill="#7ED39A" />
        <path d="M97 98 L99 84 L106 91 L113 84 L115 98 Q106 107 97 98 Z" fill="#FF5C8A" {...sk} />
      </g>
    ),
  },
  {
    id: 'botol', slot: 'hand', name: 'Botol Air',
    draw: () => (
      <g>
        <rect x={98} y={98} width={15} height={31} rx={5} fill="#9ED4F6" {...sk} />
        <rect x={98.8} y={108} width={13.4} height={20} rx={4} fill="#5DB5E8" opacity={0.6} />
        <rect x={100.5} y={91} width={10} height={8} rx={2} fill="#3B6FD8" {...sk} strokeWidth={1.2} />
        <rect x={98} y={112} width={15} height={7} fill="#FFB3CB" />
      </g>
    ),
  },
  {
    id: 'pengharum', slot: 'hand', name: 'Pengharum Ruangan',
    draw: () => (
      <g>
        <rect x={98} y={104} width={14} height={25} rx={3} fill="#D6C2F7" {...sk} />
        <rect x={101} y={98} width={8} height={7} rx={1.5} fill="#9C7FD6" {...sk} strokeWidth={1.2} />
        <g fill="#F0F7FF" stroke="#BFD6EA" strokeWidth={1}>
          <circle cx={118} cy={96} r={4} />
          <circle cx={125} cy={90} r={5} />
          <circle cx={130} cy={99} r={3.5} />
        </g>
        <path d={heart(105, 116, 0.35)} fill="#fff" />
      </g>
    ),
  },
  {
    id: 'koran', slot: 'hand', name: 'Koran Pagi',
    draw: () => (
      <g transform="rotate(-8 106 114)">
        <rect x={92} y={98} width={28} height={32} rx={1.5} fill="#F4F0EA" {...sk} />
        <rect x={95} y={101} width={22} height={5} fill="#7A6E66" />
        <path d="M95 110 h22 M95 114 h22 M95 118 h14 M95 122 h20 M95 126 h18" stroke="#B9AEA5" strokeWidth={1.4} />
      </g>
    ),
  },
  { id: 'bebek-tangan', slot: 'hand', name: 'Bebek Karet', draw: () => duck(108, 116, 0.7) },
  {
    id: 'bendera', slot: 'hand', name: 'Bendera Merah Putih',
    draw: () => (
      <g>
        <path d="M102 128 L108 86" stroke="#8B5A3C" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M108 87 Q118 83 130 88 L130 97 Q118 92 108 96 Z" fill="#E2414F" {...sk} strokeWidth={1} />
        <path d="M108 96 Q118 92 130 97 L130 106 Q118 101 108 105 Z" fill="#fff" {...sk} strokeWidth={1} />
      </g>
    ),
  },
  {
    id: 'lampion', slot: 'hand', name: 'Lampion',
    draw: () => (
      <g>
        <path d="M104 126 L108 92" stroke="#8B5A3C" strokeWidth={2} strokeLinecap="round" />
        <path d="M108 92 L114 92" stroke="#3A2030" strokeWidth={1.4} />
        <rect x={108} y={84} width={12} height={4} rx={1} fill="#F2B807" {...sk} strokeWidth={1} />
        <ellipse cx={114} cy={98} rx={12} ry={10} fill="#E2414F" {...sk} />
        <path d="M108 89 Q104 98 108 107 M114 88 V108 M120 89 Q124 98 120 107" fill="none" stroke="#B82A36" strokeWidth={1.2} />
        <rect x={109} y={107} width={10} height={4} rx={1} fill="#F2B807" {...sk} strokeWidth={1} />
        <path d="M114 111 V120" stroke="#F2B807" strokeWidth={2} />
      </g>
    ),
  },
  {
    id: 'bunga-natal', slot: 'hand', name: 'Kue Jahe',
    draw: () => (
      <g>
        <circle cx={110} cy={98} r={6} fill="#C98B4E" {...sk} strokeWidth={1.2} />
        <path d="M110 104 L102 108 L100 112 L106 112 L110 110 L114 112 L120 112 L118 108 Z M104 106 L100 120 L106 120 L110 114 L114 120 L120 120 L116 106 Z" fill="#C98B4E" {...sk} strokeWidth={1.2} />
        <circle cx={108} cy={97} r={0.9} fill={O} />
        <circle cx={112} cy={97} r={0.9} fill={O} />
        <path d="M108 100 q2 1.5 4 0" fill="none" stroke="#fff" strokeWidth={0.9} />
        <circle cx={110} cy={110} r={1.2} fill="#E2414F" />
        <circle cx={110} cy={114} r={1.2} fill="#7ED39A" />
      </g>
    ),
  },
  {
    id: 'ketupat', slot: 'hand', name: 'Ketupat',
    draw: () => (
      <g>
        <path d="M108 98 L122 112 L108 126 L94 112 Z" fill="#9EDF7A" stroke="#4C8A2E" strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M101 105 L115 119 M115 105 L101 119 M108 98 L108 126 M94 112 L122 112" stroke="#4C8A2E" strokeWidth={1.1} />
        <path d="M108 98 Q110 88 118 84 M108 98 Q104 90 98 88" fill="none" stroke="#4C8A2E" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'terompet', slot: 'hand', name: 'Terompet Pesta',
    draw: () => (
      <g>
        <path d="M100 124 L124 102 L130 110 Z" fill="#FFD24A" {...sk} />
        <path d="M108 118 L112 113 M114 113 L118 108" stroke="#E0608E" strokeWidth={2} />
        <path d="M130 106 q6 -4 8 2 q-4 6 -8 2" fill="none" stroke="#E0608E" strokeWidth={1.6} />
      </g>
    ),
  },

  /* ---------------- EKOR ---------------- */
  { id: 'pita-ekor', slot: 'tail', name: 'Pita Ekor', draw: () => bow(126, 162, 0.85, '#E0608E', -10) },
  {
    id: 'lonceng', slot: 'tail', name: 'Lonceng',
    draw: () => (
      <g>
        <path d="M122 176 Q122 164 131 164 Q140 164 140 176 L142 181 L120 181 Z" fill="#FFD24A" {...sk} />
        <circle cx={131} cy={184} r={2.6} fill="#C9A227" />
      </g>
    ),
  },
  {
    id: 'balon', slot: 'tail', name: 'Balon',
    draw: () => (
      <g>
        <path d="M124 164 Q142 132 136 102" fill="none" stroke={O} strokeWidth={1} />
        <g className="float">
          <ellipse cx={136} cy={86} rx={13} ry={16} fill="#FF5C8A" {...sk} />
          <path d="M133 102 L139 102 L136 98 Z" fill="#FF5C8A" {...sk} strokeWidth={1} />
          <ellipse cx={131} cy={80} rx={3} ry={5} fill="#fff" opacity={0.6} />
        </g>
      </g>
    ),
  },
  {
    id: 'kauskaki', slot: 'tail', name: 'Kaus Kaki',
    draw: () => (
      <g>
        <path d="M113 166 Q118 156 129 160 Q135 168 131 178 Q124 185 115 178 Z" fill="#fff" {...sk} />
        <path d="M116 164 Q122 160 128 162 M114 170 Q122 166 131 169" fill="none" stroke="#E2414F" strokeWidth={2.4} />
      </g>
    ),
  },
  {
    id: 'bintang-ekor', slot: 'tail', name: 'Tongkat Bintang',
    draw: () => (
      <g>
        <path d="M124 166 L134 150" stroke="#FFD24A" strokeWidth={2.5} strokeLinecap="round" />
        <path d={star(136, 146, 9)} fill="#FFD24A" {...sk} />
      </g>
    ),
  },

  /* ---------------- LATAR ---------------- */
  {
    id: 'ubin', slot: 'bg', name: 'Ubin Kamar Mandi',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#E8F4FB" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${i * 20} 20 V200 M0 ${20 + i * 20} H160`} stroke="#B8DDF8" strokeWidth={2} />
        ))}
      </g>
    ),
  },
  {
    id: 'langit', slot: 'bg', name: 'Langit Pink',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#FFE0EB" />
        <g fill="#fff">
          <ellipse cx={34} cy={60} rx={18} ry={8} />
          <ellipse cx={46} cy={55} rx={12} ry={9} />
          <ellipse cx={128} cy={96} rx={20} ry={8} />
          <ellipse cx={118} cy={91} rx={11} ry={8} />
        </g>
      </g>
    ),
  },
  {
    id: 'galaksi', slot: 'bg', name: 'Galaksi',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#2B1E4A" />
        {[[20, 50], [40, 90], [130, 50], [140, 120], [24, 150], [110, 30], [70, 40], [150, 170]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 2} fill="#fff" />
        ))}
        <circle cx={132} cy={76} r={9} fill="#FFB3CB" />
        <ellipse cx={132} cy={76} rx={15} ry={4} fill="none" stroke="#FFD24A" strokeWidth={2} />
      </g>
    ),
  },
  {
    id: 'taman', slot: 'bg', name: 'Taman Bunga',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#DFF5FF" />
        <path d="M0 160 Q50 136 100 150 Q130 158 160 146 V200 H0 Z" fill="#9EDFC8" />
        {[[20, 168, '#FF5C8A'], [140, 160, '#FFD24A'], [120, 182, '#9C7FD6'], [36, 186, '#FFD24A']].map(([x, y, c], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r={4.5} fill={c as string} />
            <circle cx={x as number} cy={y as number} r={1.8} fill="#fff" />
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'panggung', slot: 'bg', name: 'Panggung',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#3A2030" />
        <path d="M60 20 L100 20 L140 200 L20 200 Z" fill="#FFF2B3" opacity={0.3} />
        <path d="M0 20 H30 Q22 110 34 200 H0 Z M160 20 H130 Q138 110 126 200 H160 Z" fill="#C42C3B" />
      </g>
    ),
  },
  {
    id: 'gelembung', slot: 'bg', name: 'Gelembung',
    draw: () => (
      <g>
        <rect x={0} y={20} width={160} height={180} fill="#E3F8EF" />
        {[[26, 60, 10], [136, 70, 7], [128, 150, 12], [30, 160, 6], [112, 34, 5]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity={0.5} stroke="#9ED4F6" strokeWidth={1.5} />
        ))}
      </g>
    ),
  },
]

export const itemById = (id?: string | null) => (id ? ITEMS.find(i => i.id === id) : undefined)
export const itemsBySlot = (slot: Slot) => ITEMS.filter(i => i.slot === slot)
