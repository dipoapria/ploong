import { type Day, type Log, dayKey, emptyDay } from './db'
import { BRISTOL, bristolHealth, type Zone } from './bristol'

export const DAY_MS = 86_400_000
export const startOfDay = (ts: number) => {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
export const addDays = (ts: number, n: number) => {
  const d = new Date(ts)
  d.setDate(d.getDate() + n)
  return d.getTime()
}
const daysBetween = (a: number, b: number) => Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS)
export const dec = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',')
export const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const fmtHM = (ts: number) => {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
}
export function ago(ts: number, now = Date.now()) {
  const m = Math.floor((now - ts) / 60000)
  if (m < 2) return 'barusan'
  if (m < 60) return `${m} mnt lalu`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} jam lalu`
  return `${Math.floor(h / 24)} hari lalu`
}
const DAYNAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const fmtDate = (ts: number) => {
  const d = new Date(ts)
  return `${DAYNAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function byDay(logs: Log[]) {
  const m = new Map<string, Log[]>()
  for (const l of logs) {
    const k = dayKey(l.startedAt)
    if (!m.has(k)) m.set(k, [])
    m.get(k)!.push(l)
  }
  return m
}

/* ---------------- Ritme (streak) ----------------
 * BAB normal: 3×/hari s.d. 3×/minggu, jadi bolong 2 hari tidak memutus ritme.
 * Ritme putus kalau 3 hari penuh berturut-turut tanpa setor (di bawah 3×/minggu = sembelit).
 * Tujuannya supaya Kakak tidak memaksa ngeden demi streak.
 */
export interface Rhythm {
  days: number
  broken: boolean
  prev: number
  todayDone: boolean
  lastTs: number | null
}
function dayStarts(logs: Log[]) {
  return [...new Set(logs.map(l => startOfDay(l.startedAt)))].sort((a, b) => a - b)
}
export function runs(logs: Log[], tolerance: number) {
  const ds = dayStarts(logs)
  const out: { start: number; end: number }[] = []
  for (const d of ds) {
    const last = out[out.length - 1]
    if (last && daysBetween(last.end, d) - 1 <= tolerance) last.end = d
    else out.push({ start: d, end: d })
  }
  return out
}
export function rhythm(logs: Log[], tolerance = 2, now = Date.now()): Rhythm {
  const rs = runs(logs, tolerance)
  const today = startOfDay(now)
  const lastTs = logs.length ? Math.max(...logs.map(l => l.startedAt)) : null
  if (!rs.length) return { days: 0, broken: false, prev: 0, todayDone: false, lastTs }
  const r = rs[rs.length - 1]
  const gap = daysBetween(r.end, today) - 1
  const todayDone = r.end === today
  if (gap > tolerance) return { days: 0, broken: true, prev: daysBetween(r.start, r.end) + 1, todayDone, lastTs }
  return { days: daysBetween(r.start, today) + 1, broken: false, prev: 0, todayDone, lastTs }
}
export const bestRun = (logs: Log[], tolerance = 2) => Math.max(0, ...runs(logs, tolerance).map(r => daysBetween(r.start, r.end) + 1))

/* ---------------- Skor Usus ---------------- */
export function gutScore(logs: Log[], now = Date.now()): { score: number | null; label: string } {
  if (!logs.length) return { score: null, label: 'Belum ada data' }
  const from = addDays(startOfDay(now), -6)
  const recent = logs.filter(l => l.startedAt >= from)
  if (!recent.length) return { score: 30, label: 'Perlu Perhatian' }
  const shape = (recent.reduce((s, l) => s + bristolHealth[l.bristol], 0) / recent.length) * 40
  const activeDays = new Set(recent.map(l => dayKey(l.startedAt))).size
  let regular = Math.min(1, activeDays / 5) * 25
  if (recent.length / 7 > 3) regular -= 8
  const easy = (recent.filter(l => (l.durationSec == null || l.durationSec <= 600) && (l.effort == null || l.effort <= 3)).length / recent.length) * 20
  const flags = recent.filter(l => (l.blood ?? 0) > 0 || l.color === 3 || l.color === 4).length
  const safe = Math.max(0, 15 - flags * 8)
  const score = Math.max(0, Math.min(100, Math.round(shape + regular + easy + safe)))
  const label = score >= 85 ? 'Lancar Jaya' : score >= 70 ? 'Lumayan Lancar' : score >= 50 ? 'Agak Tersendat' : 'Perlu Perhatian'
  return { score, label }
}

/* ---------------- Statistik 28 hari ---------------- */
export function dominantZone(ls: Log[]): Zone | '' {
  if (!ls.length) return ''
  const zs = ls.map(l => BRISTOL[l.bristol - 1].zone)
  if (zs.includes('cair')) return 'cair'
  if (zs.includes('keras')) return 'keras'
  if (zs.includes('lembek')) return 'lembek'
  return 'ideal'
}

export function stats(logs: Log[], days: Map<string, Day>, now = Date.now()) {
  const today = startOfDay(now)
  const from = addDays(today, -27)
  const L = logs.filter(l => l.startedAt >= from)
  const first = logs.length ? startOfDay(logs[0].startedAt) : today
  const span = Math.max(1, Math.min(28, daysBetween(Math.max(first, from), today) + 1))
  const durs = L.filter(l => l.durationSec != null).map(l => l.durationSec!)
  const bd = byDay(L)
  const hours = Array.from({ length: 24 }, () => 0)
  L.forEach(l => hours[new Date(l.startedAt).getHours()]++)
  const trend = Array.from({ length: 14 }, (_, i) => {
    const ls = bd.get(dayKey(addDays(today, i - 13))) ?? []
    return ls.length ? ls.reduce((s, l) => s + l.bristol, 0) / ls.length : null
  })
  const cal = Array.from({ length: 28 }, (_, i) => {
    const ts = addDays(today, i - 27)
    return { ts, zone: dominantZone(bd.get(dayKey(ts)) ?? []), count: (bd.get(dayKey(ts)) ?? []).length }
  })
  // jam emas: median menit-dalam-hari
  let golden: string | null = null
  if (L.length >= 5) {
    const mins = L.map(l => {
      const d = new Date(l.startedAt)
      return d.getHours() * 60 + d.getMinutes()
    }).sort((a, b) => a - b)
    const med = Math.round(mins[Math.floor(mins.length / 2)] / 5) * 5
    golden = `${String(Math.floor(med / 60)).padStart(2, '0')}.${String(med % 60).padStart(2, '0')}`
  }
  // jeda terpanjang tanpa setor
  const ds = dayStarts(L)
  let longestGap = 0
  for (let i = 1; i < ds.length; i++) longestGap = Math.max(longestGap, daysBetween(ds[i - 1], ds[i]) - 1)
  if (ds.length) longestGap = Math.max(longestGap, daysBetween(ds[ds.length - 1], today) - 1)
  const pct = (f: (l: Log) => boolean) => (L.length ? Math.round((L.filter(f).length / L.length) * 100) : 0)
  const dayVals = [...days.values()].filter(d => d.date >= dayKey(from) && d.water > 0)
  return {
    count: L.length,
    span,
    freq: L.length / span,
    avgDur: durs.length ? durs.reduce((a, b) => a + b, 0) / durs.length / 60 : null,
    hardPct: pct(l => l.bristol <= 2),
    idealPct: pct(l => l.bristol === 3 || l.bristol === 4),
    loosePct: pct(l => l.bristol >= 5),
    strain: L.filter(l => (l.effort ?? 0) >= 4).length,
    blood: L.filter(l => (l.blood ?? 0) > 0).length,
    longestGap: Math.max(0, longestGap),
    avgWater: dayVals.length ? dayVals.reduce((s, d) => s + d.water, 0) / dayVals.length : null,
    hours,
    trend,
    cal,
    golden,
  }
}

/* ---------------- Detektif Pemicu ---------------- */
export const FACTORS = ['Sayur & buah', 'Kopi', 'Pedas', 'Olahraga', 'Tidur cukup', 'Stres', 'Susu', 'Gorengan', 'Telat makan'] as const
const LAGGED = new Set(['Sayur & buah', 'Pedas', 'Susu', 'Gorengan'])

export interface Insight {
  tag: string
  text: string
  strength: number
}
export function insights(logs: Log[], days: Map<string, Day>): Insight[] {
  const out: Insight[] = []
  const mean = (ls: Log[]) => ls.reduce((s, l) => s + l.bristol, 0) / ls.length
  const healthMean = (ls: Log[]) => ls.reduce((s, l) => s + bristolHealth[l.bristol], 0) / ls.length
  for (const f of FACTORS) {
    const on = new Set<string>()
    days.forEach(d => {
      if (d.factors.includes(f)) {
        on.add(d.date)
        if (LAGGED.has(f)) {
          const [y, m, dd] = d.date.split('-').map(Number)
          on.add(dayKey(new Date(y, m - 1, dd + 1)))
        }
      }
    })
    const A = logs.filter(l => on.has(dayKey(l.startedAt)))
    const B = logs.filter(l => !on.has(dayKey(l.startedAt)))
    if (A.length < 3 || B.length < 3) continue
    const diff = healthMean(A) - healthMean(B)
    if (Math.abs(diff) < 0.12) continue
    const when = LAGGED.has(f) ? `Sehari setelah ${f.toLowerCase()}` : `Di hari ${f.toLowerCase()}`
    const verdict = diff > 0 ? 'lebih mendekati ideal' : 'lebih jauh dari ideal'
    out.push({
      tag: f,
      text: `${when}, bentuknya rata-rata tipe ${dec(mean(A))} (${verdict}), dibanding tipe ${dec(mean(B))} di hari lain.`,
      strength: Math.abs(diff),
    })
  }
  // air minum
  const wet = new Set<string>()
  const dry = new Set<string>()
  days.forEach(d => {
    if (d.water >= 7) wet.add(d.date)
    else if (d.water > 0 && d.water <= 4) dry.add(d.date)
  })
  const W = logs.filter(l => wet.has(dayKey(l.startedAt)))
  const D = logs.filter(l => dry.has(dayKey(l.startedAt)))
  if (W.length >= 3 && D.length >= 3)
    out.push({
      tag: 'Air',
      text: `Hari minum ≤ 4 gelas, bentuknya rata-rata tipe ${dec(mean(D))}. Hari minum ≥ 7 gelas: tipe ${dec(mean(W))}.`,
      strength: Math.abs(healthMean(W) - healthMean(D)) + 0.05,
    })
  return out.sort((a, b) => b.strength - a.strength)
}

/* ---------------- Rawat ---------------- */
export function daysWithoutBlood(logs: Log[], days: Map<string, Day>, now = Date.now()) {
  let last = 0
  logs.forEach(l => {
    if ((l.blood ?? 0) > 0) last = Math.max(last, l.startedAt)
  })
  days.forEach(d => {
    if (d.symptoms.includes('Darah segar')) {
      const [y, m, dd] = d.date.split('-').map(Number)
      last = Math.max(last, new Date(y, m - 1, dd).getTime())
    }
  })
  if (last) return daysBetween(last, now)
  const firsts = [...logs.map(l => l.startedAt), ...[...days.keys()].map(k => new Date(k + 'T00:00').getTime())]
  return firsts.length ? daysBetween(Math.min(...firsts), now) : 0
}

export interface Mission {
  id: string
  name: string
  hint: string
  auto: boolean
}
export const MISSIONS: Mission[] = [
  { id: 'air', name: 'Minum 8 gelas air', hint: 'Feses lebih lunak, nggak perlu ngeden', auto: true },
  { id: 'serat', name: 'Makan sayur & buah', hint: 'Tercentang dari "Sayur & buah" di Beranda', auto: true },
  { id: 'santai', name: 'Setor ≤ 10 menit tanpa ngeden', hint: 'Tercentang otomatis dari catatan setor', auto: true },
  { id: 'gerak', name: 'Gerak 20 menit', hint: 'Jalan kaki juga dihitung. Tercentang dari "Olahraga"', auto: true },
  { id: 'rendam', name: 'Rendam duduk air hangat 10 mnt', hint: 'Kalau ambeien kambuh. Meredakan nyeri & gatal', auto: false },
]
export function missionDone(id: string, day: Day, todayLogs: Log[]) {
  switch (id) {
    case 'air':
      return day.water >= 8
    case 'serat':
      return day.factors.includes('Sayur & buah')
    case 'gerak':
      return day.factors.includes('Olahraga')
    case 'santai':
      return todayLogs.some(l => (l.durationSec ?? 0) <= 600 && (l.effort ?? 1) <= 3)
    default:
      return day.missions.includes(id)
  }
}

/* ---------------- XP & level ---------------- */
/** Hari kalender sejak setor terakhir (0 = hari ini sudah setor). */
export const daysSince = (ts: number | null, now = Date.now()) => (ts == null ? null : daysBetween(ts, now))

export function xpForLog(log: Pick<Log, 'bristol' | 'durationSec' | 'startedAt'>, prevTs: number | null) {
  let xp = 10
  const bonus: string[] = []
  if (log.bristol === 3 || log.bristol === 4) {
    xp += 5
    bonus.push('bentuk ideal +5')
  }
  if (log.durationSec != null && log.durationSec <= 600) {
    xp += 5
    bonus.push('≤ 10 menit +5')
  }
  const gap = prevTs == null ? 0 : daysBetween(prevTs, log.startedAt)
  if (gap >= 3) {
    xp += 10
    bonus.push(`akhirnya keluar setelah ${gap} hari +10`)
  }
  return { xp, bonus, gap }
}

/** Saran saat lama tidak setor (pengguna sembelit). */
export function constipationTip(days: number): { level: 'info' | 'warn' | 'danger'; text: string } | null {
  if (days < 2) return null
  if (days === 2)
    return { level: 'info', text: '2 hari belum setor. Masih wajar, santai. Minum 2 gelas air hangat, makan pepaya atau kiwi, lalu jalan kaki 15 menit.' }
  if (days === 3)
    return { level: 'warn', text: '3 hari belum setor, mulai masuk sembelit. Perbanyak serat & air, gerak badan, lalu jongkok santai 5 menit setelah sarapan. Jangan ngeden, biarkan refleks usus yang bekerja.' }
  if (days < 7)
    return { level: 'warn', text: `${days} hari belum setor. Kalau perut kembung atau nyeri, tanyakan apoteker soal pelunak feses yang aman. Jangan dipakai rutin tanpa saran dokter.` }
  return { level: 'danger', text: `Sudah ${days} hari. Sebaiknya periksa ke dokter, apalagi kalau perut keras, kembung hebat, muntah, atau tidak bisa kentut.` }
}

export function totalXp(logs: Log[], days: Map<string, Day>) {
  const bd = byDay(logs)
  let xp = logs.reduce((s, l) => s + (l.xp ?? 10), 0)
  const keys = new Set([...days.keys(), ...bd.keys()])
  keys.forEach(k => {
    const d = days.get(k) ?? emptyDay(k)
    const tl = bd.get(k) ?? []
    xp += MISSIONS.filter(m => missionDone(m.id, d, tl)).length * 5
    xp += d.bonusXp ?? 0
  })
  return xp
}

export const levelFloor = (L: number) => 25 * (L - 1) * (L + 2)
export function levelOf(xp: number) {
  let L = 1
  while (levelFloor(L + 1) <= xp) L++
  return { level: L, from: levelFloor(L), to: levelFloor(L + 1), title: TITLES[Math.min(L, TITLES.length) - 1], next: TITLES[Math.min(L + 1, TITLES.length) - 1] }
}
export const TITLES = [
  'Calon Penyetor',
  'Penyetor Pemula',
  'Anak Kloset',
  'Juragan Setor',
  'Ahli Plung',
  'Pendekar Jongkok',
  'Master Anti-Ngeden',
  'Profesor Feses',
  'Legenda WC',
  'Sultan Kloset',
]
