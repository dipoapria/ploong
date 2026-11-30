/* Semua efek suara disintesis dengan Web Audio: tanpa file, tanpa biaya, jalan offline. */

let ctx: AudioContext | null = null
let enabled = true

export const setSoundEnabled = (on: boolean) => {
  enabled = on
}
export const soundEnabled = () => enabled

function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    return null
  }
  return ctx
}

interface ToneOpts {
  f?: number
  f2?: number
  t?: number
  type?: OscillatorType
  v?: number
  d?: number
  vib?: number
  vibDepth?: number
}
function tone({ f = 440, f2, t = 0.15, type = 'sine', v = 0.18, d = 0, vib, vibDepth = 10 }: ToneOpts = {}) {
  const c = ac()
  if (!c || !enabled) return
  const now = c.currentTime + d
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, now)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + t)
  if (vib) {
    const l = c.createOscillator()
    const lg = c.createGain()
    l.frequency.value = vib
    lg.gain.value = vibDepth
    l.connect(lg).connect(o.frequency)
    l.start(now)
    l.stop(now + t + 0.05)
  }
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(v, now + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, now + t)
  o.connect(g).connect(c.destination)
  o.start(now)
  o.stop(now + t + 0.05)
}

let noiseBuf: AudioBuffer | null = null
function noise({ t = 1, f1 = 1800, f2 = 300, v = 0.25, d = 0, q = 1.2, type = 'bandpass' as BiquadFilterType } = {}) {
  const c = ac()
  if (!c || !enabled) return
  const now = c.currentTime + d
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  const bp = c.createBiquadFilter()
  bp.type = type
  bp.Q.value = q
  bp.frequency.setValueAtTime(f1, now)
  bp.frequency.exponentialRampToValueAtTime(f2, now + t)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(v, now + Math.min(0.15, t / 3))
  g.gain.exponentialRampToValueAtTime(0.0001, now + t)
  src.connect(bp).connect(g).connect(c.destination)
  src.start(now)
  src.stop(now + t)
}

function fart(kind: 'short' | 'long' | 'squeak' | 'triple' = 'long') {
  const c = ac()
  if (!c || !enabled) return
  const one = (d: number, len: number, f: number, fEnd: number, rate: number) => {
    const now = c.currentTime + d
    const o = c.createOscillator()
    const l = c.createOscillator()
    const lg = c.createGain()
    const lp = c.createBiquadFilter()
    const g = c.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(f, now)
    o.frequency.linearRampToValueAtTime(fEnd, now + len)
    l.frequency.value = rate
    lg.gain.value = f * 0.2
    l.connect(lg).connect(o.frequency)
    lp.type = 'lowpass'
    lp.frequency.value = f * 5
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.03)
    g.gain.setValueAtTime(0.2, now + len * 0.75)
    g.gain.exponentialRampToValueAtTime(0.0001, now + len)
    o.connect(lp).connect(g).connect(c.destination)
    o.start(now)
    l.start(now)
    o.stop(now + len + 0.02)
    l.stop(now + len + 0.02)
  }
  if (kind === 'short') one(0, 0.18, 120, 95, 30)
  if (kind === 'long') one(0, 0.62, 110, 72, 26)
  if (kind === 'squeak') one(0, 0.35, 420, 260, 40)
  if (kind === 'triple') {
    one(0, 0.12, 130, 110, 30)
    one(0.16, 0.12, 150, 120, 32)
    one(0.32, 0.45, 115, 70, 24)
  }
}

export const SFX = {
  tap: () => tone({ f: 620, f2: 880, t: 0.07, v: 0.09 }),
  tick: () => tone({ f: 1500, t: 0.03, type: 'square', v: 0.03 }),
  pop: () => tone({ f: 380, f2: 900, t: 0.09, v: 0.16 }),
  plop: () => {
    tone({ f: 520, f2: 110, t: 0.2, v: 0.28 })
    tone({ f: 900, f2: 300, t: 0.06, v: 0.06, d: 0.02 })
  },
  plung: () => {
    tone({ f: 1400, f2: 260, t: 0.16, v: 0.25 })
    noise({ t: 0.35, f1: 2600, f2: 900, v: 0.12, d: 0.08, q: 0.8 })
    ;[0.18, 0.26, 0.33].forEach((d, i) => tone({ f: 600 + i * 220, f2: 900 + i * 260, t: 0.05, v: 0.07, d }))
  },
  splash: () => noise({ t: 0.5, f1: 3000, f2: 700, v: 0.22, q: 0.6 }),
  boing: () => tone({ f: 180, f2: 520, t: 0.35, type: 'sine', v: 0.2, vib: 18, vibDepth: 60 }),
  whoosh: () => noise({ t: 0.32, f1: 400, f2: 2400, v: 0.12, q: 0.9 }),
  whooshDown: () => noise({ t: 0.3, f1: 2400, f2: 400, v: 0.1, q: 0.9 }),
  giggle: () => [0, 0.09, 0.18, 0.27].forEach((d, i) => tone({ f: 950 + i * 90, f2: 1250 + i * 90, t: 0.07, v: 0.09, d })),
  kiss: () => {
    noise({ t: 0.08, f1: 2500, f2: 1800, v: 0.15, q: 3 })
    tone({ f: 700, f2: 1500, t: 0.12, v: 0.12, d: 0.05 })
  },
  fart,
  flush: () => {
    noise({ t: 1.4, f1: 2200, f2: 260, v: 0.28 })
    ;[0, 0.25, 0.5, 0.75].forEach((d, i) => tone({ f: 420 - i * 60, f2: 180 - i * 20, t: 0.18, v: 0.07, d: 0.4 + d }))
  },
  yay: () => [523, 659, 784, 1046].forEach((f, i) => tone({ f, t: 0.22, type: 'triangle', v: 0.15, d: i * 0.1 })),
  fanfare: () => {
    ;[392, 523, 659, 784].forEach((f, i) => tone({ f, t: 0.16, type: 'square', v: 0.07, d: i * 0.12 }))
    tone({ f: 1046, t: 0.6, type: 'square', v: 0.08, d: 0.5, vib: 6, vibDepth: 8 })
  },
  levelUp: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ f, t: 0.18, type: 'triangle', v: 0.14, d: i * 0.07 })),
  coin: () => {
    tone({ f: 988, t: 0.08, type: 'square', v: 0.06 })
    tone({ f: 1318, t: 0.25, type: 'square', v: 0.06, d: 0.08 })
  },
  sparkle: () => [0, 0.06, 0.12, 0.2].forEach(d => tone({ f: 1800 + Math.random() * 1400, t: 0.12, v: 0.05, d })),
  uhoh: () => {
    tone({ f: 520, t: 0.2, type: 'triangle', v: 0.15 })
    tone({ f: 390, t: 0.32, type: 'triangle', v: 0.15, d: 0.2 })
  },
  sadTrombone: () => {
    ;[392, 370, 349].forEach((f, i) => tone({ f, t: 0.35, type: 'sawtooth', v: 0.06, d: i * 0.38 }))
    tone({ f: 330, f2: 300, t: 0.9, type: 'sawtooth', v: 0.06, d: 1.14, vib: 5, vibDepth: 10 })
  },
  drumroll: (len = 1) => {
    for (let i = 0; i < len * 22; i++) noise({ t: 0.05, f1: 900, f2: 600, v: 0.08 + (i / (len * 22)) * 0.1, d: i * 0.045, q: 0.7 })
  },
  ding: () => {
    tone({ f: 1318, t: 0.35, v: 0.13 })
    tone({ f: 1760, t: 0.4, v: 0.07, d: 0.06 })
  },
  glug: () => [0, 0.08, 0.16].forEach((d, i) => tone({ f: 300 + i * 120, f2: 500 + i * 140, t: 0.07, v: 0.12, d })),
  yawn: () => tone({ f: 600, f2: 220, t: 0.9, type: 'triangle', v: 0.08, vib: 5, vibDepth: 15 }),
  shock: () => tone({ f: 300, f2: 1400, t: 0.25, type: 'square', v: 0.05 }),
  ew: () => tone({ f: 260, f2: 180, t: 0.4, type: 'sawtooth', v: 0.05, vib: 9, vibDepth: 20 }),
  strain: () => tone({ f: 140, f2: 210, t: 0.8, type: 'sawtooth', v: 0.05, vib: 12, vibDepth: 14 }),
  /** Ocehan Cici: suku kata palsu dengan intonasi. Mode panjang mengikuti panjang kalimat. */
  babble: (text: string) => {
    if (babbleMode === 'mati') return
    const c = ac()
    if (!c || !enabled) return
    const long = babbleMode === 'panjang'
    const n = long ? Math.min(46, Math.max(4, Math.round(text.length / 2.6))) : Math.min(12, Math.max(3, Math.round(text.length / 8)))
    const ask = /\?\s*$/.test(text)
    const shout = /!\s*$/.test(text) || /[A-Z]{4,}/.test(text)
    const base = 620 + Math.random() * 60
    let d = 0
    for (let i = 0; i < n; i++) {
      const tail = i / n
      let f = base * (1 + (Math.random() - 0.5) * 0.35) * (1 - tail * 0.12)
      if (ask && tail > 0.75) f *= 1 + (tail - 0.75) * 1.6
      if (shout) f *= 1.12
      const len = 0.05 + Math.random() * 0.06
      const now = c.currentTime + d
      const o = c.createOscillator()
      const o2 = c.createOscillator()
      const g = c.createGain()
      const bp = c.createBiquadFilter()
      o.type = 'triangle'
      o2.type = 'sine'
      o.frequency.setValueAtTime(f, now)
      o.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.18 : 0.86), now + len)
      o2.frequency.setValueAtTime(f * 2, now)
      bp.type = 'bandpass'
      bp.frequency.value = 900 + Math.random() * 1400
      bp.Q.value = 1.4
      const v = (shout ? 0.11 : 0.08) * (long ? 1 : 0.85)
      g.gain.setValueAtTime(0.0001, now)
      g.gain.exponentialRampToValueAtTime(v, now + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, now + len)
      o.connect(g)
      o2.connect(bp).connect(g)
      g.connect(c.destination)
      o.start(now)
      o2.start(now)
      o.stop(now + len + 0.02)
      o2.stop(now + len + 0.02)
      // jeda antar "kata"
      d += len + (Math.random() < 0.18 ? 0.09 : 0.018)
    }
  },
}

export type BabbleMode = 'pendek' | 'panjang' | 'mati'
let babbleMode: BabbleMode = 'panjang'
export const setBabbleMode = (m: BabbleMode) => {
  babbleMode = m
}

export type SfxName = keyof typeof SFX
