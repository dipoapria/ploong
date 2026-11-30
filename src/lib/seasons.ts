import type { Outfit } from '../cici/Cici'

/* Baju musiman: Cici ganti baju sendiri di hari-hari tertentu (bisa dimatikan di Pengaturan). */

export interface Season {
  id: string
  name: string
  line: string
  outfit: Partial<Outfit>
}

// Perkiraan 1 Syawal (Idulfitri) di Indonesia. Tanggal resmi bisa bergeser 1 hari.
const IDUL_FITRI: Record<number, [number, number]> = {
  2026: [3, 20],
  2027: [3, 10],
  2028: [2, 27],
  2029: [2, 15],
  2030: [2, 5],
}

const inRange = (d: Date, m1: number, d1: number, m2: number, d2: number) => {
  const v = (d.getMonth() + 1) * 100 + d.getDate()
  return v >= m1 * 100 + d1 && v <= m2 * 100 + d2
}

export function currentSeason(now = new Date()): Season | null {
  const y = now.getFullYear()
  const lf = IDUL_FITRI[y]
  if (lf) {
    const start = new Date(y, lf[0] - 1, lf[1] - 1).getTime()
    const end = new Date(y, lf[0] - 1, lf[1] + 7).getTime()
    if (now.getTime() >= start && now.getTime() < end)
      return {
        id: 'lebaran',
        name: 'Lebaran',
        line: 'Minal aidin wal faizin, Kak! Maafin Cici kalau suka ngintip setoran. Hati-hati opor & rendang, sayur & air jangan lupa ya.',
        outfit: { head: 'hijab-mint', body: 'kebaya-putih', hand: 'ketupat', bg: 'taman' },
      }
  }
  if (inRange(now, 1, 1, 1, 2))
    return { id: 'tahunbaru', name: 'Tahun Baru', line: 'Selamat tahun baru, Kak! Resolusi tahun ini: setor lancar, nggak pakai ngeden.', outfit: { head: 'pesta', hand: 'terompet', bg: 'galaksi' } }
  if (inRange(now, 2, 14, 2, 14))
    return { id: 'valentine', name: 'Valentine', line: 'Hari kasih sayang! Sayangi ususmu, kasih dia serat & air.', outfit: { eyes: 'hati', hand: 'tulip', bg: 'langit' } }
  if (inRange(now, 4, 21, 4, 21))
    return { id: 'kartini', name: 'Hari Kartini', line: 'Selamat Hari Kartini! Habis gelap terbitlah... setoran lancar.', outfit: { head: 'sanggul', body: 'kebaya-pink', bg: 'taman' } }
  if (inRange(now, 8, 15, 8, 19))
    return { id: 'merdeka', name: 'HUT RI', line: 'Merdeka! Usus juga harus merdeka dari sembelit, Kak!', outfit: { head: 'pita-merahputih', hand: 'bendera', body: 'jersey-merah', bg: 'langit' } }
  if (inRange(now, 11, 19, 11, 19))
    return { id: 'toilet', name: 'Hari Toilet Sedunia', line: 'Hari Toilet Sedunia! Hari raya kita, Kak. Peluk klosetmu hari ini.', outfit: { head: 'plunger', hand: 'sikat', bg: 'ubin' } }
  if (inRange(now, 12, 20, 12, 31))
    return { id: 'desember', name: 'Akhir Tahun', line: 'Liburan akhir tahun! Hati-hati makan banyak, jangan lupa jalan kaki ya.', outfit: { head: 'santa', neck: 'syal', bg: 'galaksi' } }
  return null
}
