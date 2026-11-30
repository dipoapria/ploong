import type { Day, Log } from './db'
import { DAY_MS, bestRun, daysWithoutBlood, startOfDay } from './analysis'

/*
 * Lencana → Gaya Ploong.
 * Setiap lencana membuka satu GAYA yang mengubah tampilan aplikasi: tema warna & latar bergerak,
 * efek sentuhan, kulit tombol setor, jenis perayaan, logo, atau aura Cici.
 * Lencana rahasia tidak menampilkan syaratnya sampai didapat.
 */

export interface Ctx {
  logs: Log[]
  days: Map<string, Day>
  level: number
  farts: number
  /** YYYY-MM-DD */
  birthday?: string
}

export interface Badge {
  id: string
  icon: string
  name: string
  how: string
  target: number
  secret?: boolean
  /** id gaya yang dibuka (lihat lib/style.ts) */
  style: string
  progress: (c: Ctx) => number
}

const countDays = (c: Ctx, f: (d: Day) => boolean) => [...c.days.values()].filter(f).length
const maxGapBefore = (logs: Log[]) => {
  let best = 0
  for (let i = 1; i < logs.length; i++) best = Math.max(best, Math.round((startOfDay(logs[i].startedAt) - startOfDay(logs[i - 1].startedAt)) / DAY_MS))
  return best
}

export const BADGES: Badge[] = [
  { id: 'perdana', icon: '🚽', name: 'Setoran Perdana', how: 'Catat setoran pertama', target: 1, style: 'bingkai-tetes', progress: c => c.logs.length },
  { id: 'pisang', icon: '🍌', name: 'Pisang Mulus ×7', how: 'Kumpulkan 7 setoran tipe 4', target: 7, style: 'bingkai-pisang', progress: c => c.logs.filter(l => l.bristol === 4).length },
  { id: 'kilat', icon: '⚡', name: 'Kilat Kilat', how: '5 kali setor di bawah 5 menit', target: 5, style: 'bingkai-petir', progress: c => c.logs.filter(l => l.durationSec != null && l.durationSec < 300).length },
  { id: 'minum', icon: '💧', name: 'Si Paling Minum', how: 'Capai 8 gelas air di 5 hari', target: 5, style: 'bingkai-air', progress: c => countDays(c, d => d.water >= 8) },
  { id: 'ritme', icon: '📅', name: 'Ritme Seminggu', how: 'Jaga ritme setor 7 hari', target: 7, style: 'bingkai-kalender', progress: c => bestRun(c.logs, 2) },
  { id: 'zen', icon: '🧘', name: 'Anti Ngeden', how: '10 setoran dengan ngeden ringan (skala 1–2)', target: 10, style: 'bingkai-daun', progress: c => c.logs.filter(l => l.effort != null && l.effort <= 2).length },
  { id: 'serat', icon: '🥦', name: 'Raja Serat', how: 'Centang "Sayur & buah" di 7 hari', target: 7, style: 'bingkai-brokoli', progress: c => countDays(c, d => d.factors.includes('Sayur & buah')) },
  { id: 'bebasdarah', icon: '🩹', name: 'Bebas Darah 14 Hari', how: '14 hari tanpa darah', target: 14, style: 'bingkai-hati', progress: c => (c.logs.length ? daysWithoutBlood(c.logs, c.days) : 0) },
  { id: 'angin', icon: '💨', name: 'Raja Angin', how: 'Tekan "Batal, cuma kentut" 10 kali', target: 10, style: 'bingkai-angin', progress: c => c.farts },
  { id: 'kalong', icon: '🦇', name: 'Setoran Kalong', how: 'Setor antara jam 00.00–03.59', target: 1, style: 'bingkai-bintang', progress: c => c.logs.filter(l => new Date(l.startedAt).getHours() < 4).length },
  { id: 'detektif', icon: '🔍', name: 'Sebulan Lancar', how: 'Kumpulkan 30 setoran', target: 30, style: 'bingkai-lup', progress: c => c.logs.length },
  { id: 'sultan', icon: '👑', name: 'Sultan Kloset', how: 'Capai level 10', target: 10, style: 'bingkai-emas', progress: c => c.level },
  /* ---------- rahasia ---------- */
  {
    id: 'bendungan', icon: '🌊', name: 'Bendungan Jebol', secret: true, how: 'Akhirnya setor lagi setelah 4 hari atau lebih', target: 1, style: 'bingkai-ombak',
    progress: c => (maxGapBefore(c.logs) >= 4 ? 1 : 0),
  },
  {
    id: 'subuh', icon: '🌅', name: 'Setoran Subuh', secret: true, how: 'Setor antara jam 04.00–05.59', target: 1, style: 'bingkai-fajar',
    progress: c => c.logs.filter(l => [4, 5].includes(new Date(l.startedAt).getHours())).length,
  },
  {
    id: 'kentut3', icon: '🌈', name: 'Kentut Beruntun', secret: true, how: '3 kali "cuma kentut" dalam sehari', target: 3, style: 'bingkai-pelangi',
    progress: c => Math.max(0, ...[...c.days.values()].map(d => d.farts ?? 0)),
  },
  {
    id: 'toiletday', icon: '🌍', name: 'Hari Toilet Sedunia', secret: true, how: 'Setor tanggal 19 November', target: 1, style: 'bingkai-kloset',
    progress: c => c.logs.filter(l => new Date(l.startedAt).getMonth() === 10 && new Date(l.startedAt).getDate() === 19).length,
  },
  {
    id: 'rajin', icon: '📝', name: 'Juru Catat Teliti', secret: true, how: '10 setoran dengan detail lengkap', target: 10, style: 'bingkai-pena',
    progress: c => c.logs.filter(l => l.effort != null && l.complete != null && l.blood != null && l.color != null).length,
  },
  {
    id: 'tujuh', icon: '🎨', name: 'Tujuh Rupa', secret: true, how: 'Pernah mencatat ketujuh tipe Bristol', target: 7, style: 'bingkai-tujuh',
    progress: c => new Set(c.logs.map(l => l.bristol)).size,
  },
  {
    id: 'giling', icon: '⚙️', name: 'Mesin Giling', secret: true, how: '3 kali setor dalam sehari', target: 3, style: 'bingkai-gerigi',
    progress: c => {
      const m = new Map<string, number>()
      c.logs.forEach(l => {
        const k = new Date(l.startedAt).toDateString()
        m.set(k, (m.get(k) ?? 0) + 1)
      })
      return Math.max(0, ...m.values())
    },
  },
  {
    id: 'pertapa', icon: '🕯️', name: 'Pertapa Kloset', secret: true, how: 'Sekali setor lebih dari 20 menit (jangan diulang ya!)', target: 1, style: 'bingkai-lilin',
    progress: c => c.logs.filter(l => (l.durationSec ?? 0) > 1200).length,
  },
  {
    id: 'ultah', icon: '🎂', name: 'Kado Ulang Tahun', secret: true, how: 'Setor di hari ulang tahun Kakak', target: 1, style: 'bingkai-kue',
    progress: c => (c.birthday ? c.logs.filter(l => sameMD(l.startedAt, c.birthday!)).length : 0),
  },
  {
    id: 'tahunbaru', icon: '🎆', name: 'Setoran Perdana Tahun Ini', secret: true, how: 'Setor tanggal 1 Januari', target: 1, style: 'bingkai-petasan',
    progress: c => c.logs.filter(l => new Date(l.startedAt).getMonth() === 0 && new Date(l.startedAt).getDate() === 1).length,
  },
]

function sameMD(ts: number, ymd: string) {
  const d = new Date(ts)
  const [, m, day] = ymd.split('-').map(Number)
  return d.getMonth() + 1 === m && d.getDate() === day
}

export const badgeById = (id: string) => BADGES.find(b => b.id === id)
export const earned = (c: Ctx) => BADGES.filter(b => b.progress(c) >= b.target).map(b => b.id)
