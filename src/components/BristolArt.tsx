/* Ilustrasi 7 tipe Bristol, dibuat imut tapi tetap akurat bentuknya. */

const P = { fill: 'var(--poo)', stroke: 'var(--poo-d)', strokeWidth: 2 }
const F = 'var(--poo-face)'

function Face({ x, y, m = 'smile' }: { x: number; y: number; m?: 'smile' | 'flat' | 'o' | 'x' | 'strain' }) {
  const eyes =
    m === 'x' ? (
      <path d={`M${x - 7} ${y - 3} l4 4 m0 -4 l-4 4 M${x + 3} ${y - 3} l4 4 m0 -4 l-4 4`} stroke={F} strokeWidth={1.6} strokeLinecap="round" />
    ) : m === 'strain' ? (
      <path d={`M${x - 7} ${y - 3} l4 2 -4 2 M${x + 7} ${y - 3} l-4 2 4 2`} stroke={F} strokeWidth={1.5} fill="none" strokeLinecap="round" />
    ) : (
      <>
        <circle cx={x - 5} cy={y - 1} r={2.1} fill={F} />
        <circle cx={x + 5} cy={y - 1} r={2.1} fill={F} />
      </>
    )
  const mouth = {
    smile: <path d={`M${x - 3} ${y + 4} q3 3 6 0`} fill="none" stroke={F} strokeWidth={1.6} strokeLinecap="round" />,
    flat: <path d={`M${x - 3} ${y + 5} h6`} stroke={F} strokeWidth={1.6} strokeLinecap="round" />,
    strain: <path d={`M${x - 3} ${y + 5} h6`} stroke={F} strokeWidth={1.6} strokeLinecap="round" />,
    o: <ellipse cx={x} cy={y + 5} rx={1.8} ry={2.2} fill={F} />,
    x: <path d={`M${x - 3} ${y + 5} q1.5 -2 3 0 q1.5 2 3 0`} fill="none" stroke={F} strokeWidth={1.4} />,
  }[m]
  return (
    <g>
      {eyes}
      {mouth}
      <ellipse cx={x - 9} cy={y + 3} rx={2.4} ry={1.4} fill="#FF7FA8" opacity={0.5} />
      <ellipse cx={x + 9} cy={y + 3} rx={2.4} ry={1.4} fill="#FF7FA8" opacity={0.5} />
    </g>
  )
}

export function BristolArt({ n, className }: { n: number; className?: string }) {
  let g: JSX.Element
  switch (n) {
    case 1:
      g = (
        <g>
          {[[20, 40, 8], [40, 30, 11], [62, 42, 8], [80, 30, 8], [50, 52, 6], [86, 48, 5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} {...P} />
          ))}
          <Face x={40} y={30} m="strain" />
        </g>
      )
      break
    case 2:
      g = (
        <g>
          {[[20, 38, 10], [32, 34, 11], [45, 38, 10], [58, 34, 11], [70, 38, 10], [81, 35, 9]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} {...P} />
          ))}
          <rect x={22} y={32} width={58} height={12} fill="var(--poo)" />
          <Face x={51} y={37} m="flat" />
        </g>
      )
      break
    case 3:
      g = (
        <g>
          <rect x={12} y={24} width={76} height={26} rx={13} {...P} />
          <path d="M30 24 l3 6 l-2 4 M52 24 l-3 7 M70 24 l2 5 l-2 3 M42 50 l2 -5" fill="none" stroke="var(--poo-d)" strokeWidth={1.6} strokeLinecap="round" />
          <Face x={50} y={39} />
        </g>
      )
      break
    case 4:
      g = (
        <g>
          <path d="M14 46 C 28 18, 46 20, 54 34 S 78 50, 86 26" fill="none" stroke="var(--poo-d)" strokeWidth={19} strokeLinecap="round" />
          <path d="M14 46 C 28 18, 46 20, 54 34 S 78 50, 86 26" fill="none" stroke="var(--poo)" strokeWidth={15} strokeLinecap="round" />
          <path d="M20 36 C 28 26, 38 24, 44 28" fill="none" stroke="var(--poo-l)" strokeWidth={3} strokeLinecap="round" />
          <Face x={80} y={32} />
          <path d="M92 8 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="var(--pink)" />
          <path d="M8 14 l1.4 3.5 3.5 1.4 -3.5 1.4 -1.4 3.5 -1.4 -3.5 -3.5 -1.4 3.5 -1.4z" fill="var(--mint-d)" />
        </g>
      )
      break
    case 5:
      g = (
        <g>
          {[[26, 40, 15, 11], [52, 32, 14, 10], [76, 42, 13, 10]].map(([x, y, a, b], i) => (
            <ellipse key={i} cx={x} cy={y} rx={a} ry={b} {...P} />
          ))}
          <Face x={52} y={32} m="o" />
        </g>
      )
      break
    case 6:
      g = (
        <g>
          <path
            d="M10 50 Q8 42 16 40 Q14 30 24 32 Q24 22 34 26 Q38 16 48 22 Q56 14 62 24 Q72 18 74 30 Q86 26 84 38 Q94 40 90 50 Z"
            fill="var(--poo-l)"
            stroke="var(--poo)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path d="M30 44 l4 -3 M60 42 l3 -4 M74 46 l4 -2" stroke="var(--poo)" strokeWidth={1.4} strokeLinecap="round" />
          <Face x={50} y={38} m="o" />
        </g>
      )
      break
    default:
      g = (
        <g>
          <ellipse cx={50} cy={48} rx={42} ry={10} fill="var(--poo-l)" stroke="var(--poo)" strokeWidth={2} />
          <ellipse cx={50} cy={48} rx={26} ry={5} fill="none" stroke="var(--poo)" strokeWidth={1.3} opacity={0.6} />
          <path d="M30 16 q4 7 0 10 q-4 -3 0 -10z M70 10 q4 7 0 10 q-4 -3 0 -10z" fill="var(--poo-l)" stroke="var(--poo)" strokeWidth={1.4} />
          <Face x={50} y={44} m="x" />
        </g>
      )
  }
  return (
    <svg viewBox="0 0 100 64" className={className} aria-hidden="true">
      {g}
    </svg>
  )
}
