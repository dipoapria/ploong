import { useMemo } from 'react'

/* Latar bergerak untuk tema dari lencana. Ringan: hanya span + animasi CSS. */

const KINDS: Record<string, { n: number; cls: string; chars?: string[] }> = {
  'tema-pisang': { n: 9, cls: 'amb-rise', chars: ['🍌'] },
  'tema-lautan': { n: 14, cls: 'amb-bubble' },
  'tema-zen': { n: 10, cls: 'amb-fall', chars: ['🌸', '🍃'] },
  'tema-kalong': { n: 18, cls: 'amb-star', chars: ['✦', '·', '✧'] },
  'tema-sultan': { n: 12, cls: 'amb-star gold', chars: ['✨', '✦'] },
  'tema-fajar': { n: 6, cls: 'amb-drift', chars: ['☁️'] },
}

export function Ambient({ tema }: { tema: string }) {
  const k = KINDS[tema]
  const items = useMemo(
    () =>
      k
        ? Array.from({ length: k.n }, (_, i) => ({
            left: `${(i * 97) % 100}%`,
            top: `${(i * 53) % 90}%`,
            delay: `${-(i * 1.7) % 14}s`,
            dur: `${10 + ((i * 3) % 9)}s`,
            size: `${12 + ((i * 7) % 12)}px`,
            ch: k.chars ? k.chars[i % k.chars.length] : '',
          }))
        : [],
    [tema], // eslint-disable-line react-hooks/exhaustive-deps
  )
  if (!k) return null
  return (
    <div className="ambient" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className={k.cls}
          style={{ left: it.left, top: k.cls.includes('star') || k.cls.includes('drift') ? it.top : undefined, animationDelay: it.delay, animationDuration: it.dur, fontSize: it.size, width: k.chars ? undefined : it.size, height: k.chars ? undefined : it.size }}
        >
          {it.ch}
        </span>
      ))}
      {tema === 'tema-kalong' && <span className="amb-bat">🦇</span>}
    </div>
  )
}

/* ---------- efek sentuhan ---------- */
export function spawnTap(kind: string, host: HTMLElement, clientX: number, clientY: number) {
  if (kind === 'sentuhan-none') return
  const r = host.getBoundingClientRect()
  const el = document.createElement('div')
  el.className = `tapfx ${kind}`
  el.style.left = `${clientX - r.left}px`
  el.style.top = `${clientY - r.top}px`
  if (kind === 'sentuhan-cipratan') {
    for (let i = 0; i < 7; i++) {
      const d = document.createElement('i')
      d.style.setProperty('--a', `${(360 / 7) * i + Math.random() * 20}deg`)
      el.appendChild(d)
    }
  } else el.textContent = '💨'
  host.appendChild(el)
  window.setTimeout(() => el.remove(), 750)
}
