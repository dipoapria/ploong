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

// Perkiraan 1 Ramadan & Imlek di Indonesia.
const RAMADAN: Record<number, [number, number]> = { 2026: [2, 18], 2027: [2, 8], 2028: [1, 28], 2029: [1, 16], 2030: [1, 6] }
const IMLEK: Record<number, [number, number]> = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3] }

const sameDay = (now: Date, m: number, d: number) => now.getMonth() + 1 === m && now.getDate() === d

export function currentSeason(now = new Date(), birthday = ''): Season | null {
  const y = now.getFullYear()
  if (birthday) {
    const [by, bm, bd] = birthday.split('-').map(Number)
    if (bm && bd && sameDay(now, bm, bd)) {
      const age = by ? y - by : 0
      return {
        id: 'ultah',
        name: 'Ulang Tahun Kakak',
        line: `Selamat ulang tahun${age > 0 ? ` ke-${age}` : ''}, Kak! Kado dari Cici: doa semoga setoranmu lancar sepanjang tahun. Tiup lilinnya pelan-pelan, jangan sambil ngeden.`,
        outfit: { head: 'pesta', hand: 'terompet', tail: 'balon', bg: 'langit' },
      }
    }
  }
  const im = IMLEK[y]
  if (im && sameDay(now, im[0], im[1]))
    return { id: 'imlek', name: 'Imlek', line: 'Gong xi fa cai, Kak! Semoga rezeki lancar, setoran juga lancar.', outfit: { hand: 'lampion', neck: 'bandana', bg: 'panggung' } }
  const lf = IDUL_FITRI[y]
  const rm = RAMADAN[y]
  if (rm && lf) {
    const s = new Date(y, rm[0] - 1, rm[1]).getTime()
    const e = new Date(y, lf[0] - 1, lf[1] - 1).getTime()
    if (now.getTime() >= s && now.getTime() < e)
      return {
        id: 'ramadan',
        name: 'Ramadan',
        line: 'Selamat berpuasa, Kak! Sembelit sering kambuh saat puasa. Sahur & berbuka pakai sayur, buah, dan minum 2-4-2: 2 gelas berbuka, 4 malam, 2 sahur.',
        outfit: { head: 'hijab-lilac', hand: 'botol', bg: 'galaksi' },
      }
  }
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
  if (inRange(now, 7, 23, 7, 23))
    return { id: 'anak', name: 'Hari Anak Nasional', line: 'Hari Anak! Jiwa kanak-kanak Kakak boleh main bebek karet hari ini.', outfit: { head: 'pesta', hand: 'bebek-tangan', bg: 'gelembung' } }
  if (inRange(now, 10, 2, 10, 2))
    return { id: 'batik', name: 'Hari Batik', line: 'Selamat Hari Batik! Motif parang di jarik Cici artinya pantang menyerah, kayak Kakak lawan sembelit.', outfit: { head: 'sanggul', body: 'kebaya-lilac', bg: 'taman' } }
  if (inRange(now, 10, 28, 10, 28))
    return { id: 'pemuda', name: 'Sumpah Pemuda', line: 'Satu nusa, satu bangsa, satu tujuan: setoran lancar!', outfit: { head: 'pita-merahputih', body: 'jersey-merah', hand: 'bendera' } }
  if (inRange(now, 11, 12, 11, 12))
    return { id: 'hkn', name: 'Hari Kesehatan Nasional', line: 'Hari Kesehatan Nasional! Cek kesehatan dimulai dari... kloset. Serius, Kak.', outfit: { face: 'masker', hand: 'botol', bg: 'ubin' } }
  if (inRange(now, 12, 22, 12, 22))
    return { id: 'ibu', name: 'Hari Ibu', line: 'Selamat Hari Ibu! Telepon ibu ya, Kak. Dulu ibu yang ganti popok Kakak lho.', outfit: { eyes: 'hati', hand: 'tulip', bg: 'langit' } }
  if (inRange(now, 12, 24, 12, 26))
    return { id: 'natal', name: 'Natal', line: 'Selamat Natal, Kak! Hati-hati kebanyakan kue, jangan lupa air & sayur.', outfit: { head: 'santa', neck: 'syal', hand: 'bunga-natal', bg: 'galaksi' } }
  if (inRange(now, 11, 19, 11, 19))
    return { id: 'toilet', name: 'Hari Toilet Sedunia', line: 'Hari Toilet Sedunia! Hari raya kita, Kak. Peluk klosetmu hari ini.', outfit: { head: 'plunger', hand: 'sikat', bg: 'ubin' } }
  if (inRange(now, 12, 20, 12, 31))
    return { id: 'desember', name: 'Akhir Tahun', line: 'Liburan akhir tahun! Hati-hati makan banyak, jangan lupa jalan kaki ya.', outfit: { head: 'santa', neck: 'syal', bg: 'galaksi' } }
  return null
}
