import type { Day, Log } from './db'
import { bestRun, daysWithoutBlood } from './analysis'

/*
 * Lencana + Jimat.
 * Setiap lencana yang didapat membuka satu JIMAT. Jimat dipasang di slot (1 slot di Lv 1–2,
 * 2 slot di Lv 3–5, 3 slot di Lv 6+) dan memberi efek nyata di aplikasi:
 *  - Ekonomi   : menambah XP dengan syarat tertentu
 *  - Pelindung : menjaga ritme
 *  - Kosmetik  : suara, aura, konfeti
 *  - Wawasan   : membuka analisis / fitur tambahan
 * Jadi lencana bukan cuma pajangan: Kakak menyusun "build" jimat sesuai gaya setor sendiri.
 */

export type JimatKind = 'Ekonomi' | 'Pelindung' | 'Kosmetik' | 'Wawasan'

export interface Ctx {
  logs: Log[]
  days: Map<string, Day>
  level: number
  farts: number
}

export interface Badge {
  id: string
  icon: string
  name: string
  how: string
  target: number
  progress: (c: Ctx) => number
  jimat: { name: string; kind: JimatKind; effect: string }
}

const countDays = (c: Ctx, f: (d: Day) => boolean) => [...c.days.values()].filter(f).length

export const BADGES: Badge[] = [
  {
    id: 'perdana', icon: '🚽', name: 'Setoran Perdana', how: 'Catat setoran pertama', target: 1,
    progress: c => c.logs.length,
    jimat: { name: 'Plung Klasik', kind: 'Kosmetik', effect: 'Suara "plung" dan cipratan air setiap kali menyimpan setoran.' },
  },
  {
    id: 'pisang', icon: '🍌', name: 'Pisang Mulus ×7', how: 'Kumpulkan 7 setoran tipe 4', target: 7,
    progress: c => c.logs.filter(l => l.bristol === 4).length,
    jimat: { name: 'Aura Pisang', kind: 'Ekonomi', effect: 'Bonus bentuk ideal jadi +10 XP (dari +5), dan Cici berkilau keemasan.' },
  },
  {
    id: 'kilat', icon: '⚡', name: 'Kilat Kilat', how: '5 kali setor di bawah 5 menit', target: 5,
    progress: c => c.logs.filter(l => l.durationSec != null && l.durationSec < 300).length,
    jimat: { name: 'Petir Kilat', kind: 'Ekonomi', effect: '+10 XP untuk setiap setor di bawah 5 menit. Cincin timer jadi bergaya petir.' },
  },
  {
    id: 'minum', icon: '💧', name: 'Si Paling Minum', how: 'Capai 8 gelas air di 5 hari', target: 5,
    progress: c => countDays(c, d => d.water >= 8),
    jimat: { name: 'Mata Air', kind: 'Ekonomi', effect: '+5 XP setiap setor di hari target 8 gelas sudah tercapai.' },
  },
  {
    id: 'ritme', icon: '📅', name: 'Ritme Seminggu', how: 'Jaga ritme setor 7 hari', target: 7,
    progress: c => bestRun(c.logs),
    jimat: { name: 'Perisai Ritme', kind: 'Pelindung', effect: 'Ritme tahan bolong 2 hari (biasanya 1). Cici tidak sedih terlalu cepat.' },
  },
  {
    id: 'zen', icon: '🧘', name: 'Anti Ngeden', how: '10 setoran dengan ngeden ringan (skala 1–2)', target: 10,
    progress: c => c.logs.filter(l => l.effort != null && l.effort <= 2).length,
    jimat: { name: 'Napas Zen', kind: 'Wawasan', effect: 'Panduan napas animasi di layar setor, supaya tidak ngeden sambil tahan napas.' },
  },
  {
    id: 'serat', icon: '🥦', name: 'Raja Serat', how: 'Centang "Sayur & buah" di 7 hari', target: 7,
    progress: c => countDays(c, d => d.factors.includes('Sayur & buah')),
    jimat: { name: 'Daun Keberuntungan', kind: 'Kosmetik', effect: 'Konfeti perayaan jadi hujan daun & brokoli, plus +3 XP setiap setor.' },
  },
  {
    id: 'bebasdarah', icon: '🩹', name: 'Bebas Darah 14 Hari', how: '14 hari tanpa darah', target: 14,
    progress: c => (c.logs.length ? daysWithoutBlood(c.logs, c.days) : 0),
    jimat: { name: 'Plester Ajaib', kind: 'Wawasan', effect: 'Membuka riwayat pemulihan ambeien di tab Rawat.' },
  },
  {
    id: 'angin', icon: '💨', name: 'Raja Angin', how: 'Tekan "Batal, cuma kentut" 10 kali', target: 10,
    progress: c => c.farts,
    jimat: { name: 'Terompet Angin', kind: 'Kosmetik', effect: 'Tahan lama Cici = papan suara kentut. Setiap "cuma kentut" memberi +2 XP.' },
  },
  {
    id: 'kalong', icon: '🦇', name: 'Setoran Kalong', how: 'Setor antara jam 00.00–03.59', target: 1,
    progress: c => c.logs.filter(l => new Date(l.startedAt).getHours() < 4).length,
    jimat: { name: 'Mode Kalong', kind: 'Ekonomi', effect: '+5 XP untuk setoran tengah malam. Cici menemani dengan mata ngantuk.' },
  },
  {
    id: 'detektif', icon: '🔍', name: 'Sebulan Lancar', how: 'Kumpulkan 30 setoran', target: 30,
    progress: c => c.logs.length,
    jimat: { name: 'Kaca Pembesar', kind: 'Wawasan', effect: 'Detektif Pemicu menampilkan semua temuan, bukan hanya 3 teratas.' },
  },
  {
    id: 'sultan', icon: '👑', name: 'Sultan Kloset', how: 'Capai level 10', target: 10,
    progress: c => c.level,
    jimat: { name: 'Mahkota Sultan', kind: 'Ekonomi', effect: 'Semua XP setor +20% dan fanfare kerajaan setiap simpan.' },
  },
]

export const badgeById = (id: string) => BADGES.find(b => b.id === id)
export const earned = (c: Ctx) => BADGES.filter(b => b.progress(c) >= b.target).map(b => b.id)
