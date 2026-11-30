export type Zone = 'keras' | 'ideal' | 'lembek' | 'cair'

export interface BristolType {
  n: number
  name: string
  desc: string
  zone: Zone
  meaning: string
  say: string
}

/** Definisi mengikuti Bristol Stool Form Scale (Lewis & Heaton, 1997). */
export const BRISTOL: BristolType[] = [
  {
    n: 1, name: 'Kacang Kambing', zone: 'keras',
    desc: 'Butiran keras terpisah, susah keluar',
    meaning: 'Sembelit berat. Feses lama di usus besar, airnya terserap habis.',
    say: 'Aduh Kak, ini mah kerikil! Ambeienmu pasti teriak. Minum 2 gelas air sekarang, ya.',
  },
  {
    n: 2, name: 'Sosis Gerindil', zone: 'keras',
    desc: 'Lonjong tapi bergumpal-gumpal',
    meaning: 'Sembelit ringan. Masih kurang air dan serat.',
    say: 'Masih bergerindil, Kak. Kayak sosis yang kebanyakan pikiran. Tambah sayur & air ya.',
  },
  {
    n: 3, name: 'Sosis Retak', zone: 'ideal',
    desc: 'Lonjong, ada retakan di permukaan',
    meaning: 'Normal. Sedikit lebih kering dari ideal.',
    say: 'Normal! Sedikit lagi minum, bisa naik kasta jadi Pisang Mulus.',
  },
  {
    n: 4, name: 'Pisang Mulus', zone: 'ideal',
    desc: 'Lonjong, lembut, permukaan mulus',
    meaning: 'Ideal. Ini target setiap setoran.',
    say: 'PERFEKTO! Mulus kayak jalan tol baru. Cici bangga banget sama Kakak!',
  },
  {
    n: 5, name: 'Nugget Lembek', zone: 'lembek',
    desc: 'Gumpalan lembut, tepinya jelas, gampang keluar',
    meaning: 'Agak lembek. Bisa karena kurang serat atau makanan tertentu.',
    say: 'Agak lembek, Kak. Habis makan pedas atau kurang serat nih?',
  },
  {
    n: 6, name: 'Bubur Ngembang', zone: 'cair',
    desc: 'Lembek berserabut, tepinya compang-camping',
    meaning: 'Diare ringan. Usus bergerak terlalu cepat.',
    say: 'Hmm, mulai mencret. Jaga minum & libur sambal dulu ya, Kak.',
  },
  {
    n: 7, name: 'Kuah Cokelat', zone: 'cair',
    desc: 'Cair semua, tanpa bagian padat',
    meaning: 'Diare. Risiko dehidrasi, perbanyak cairan.',
    say: 'Waduh, banjir bandang! Minum oralit yang banyak. Lebih dari 2 hari, ke dokter ya.',
  },
]

export const zoneOf = (n?: number | null): Zone | '' => (n ? BRISTOL[n - 1].zone : '')

/** Seberapa "sehat" sebuah tipe, 0–1. */
export const bristolHealth: Record<number, number> = { 1: 0.15, 2: 0.45, 3: 0.9, 4: 1, 5: 0.7, 6: 0.35, 7: 0.1 }

export const COLORS = [
  { name: 'Cokelat', hex: '#8B5A3C', flag: null },
  { name: 'Kuning', hex: '#D9A93A', flag: null },
  { name: 'Hijau', hex: '#6E8B3D', flag: null },
  { name: 'Hitam', hex: '#2A2222', flag: 'black' },
  { name: 'Pucat', hex: '#D8CDBF', flag: 'pale' },
  { name: 'Merah', hex: '#B8333F', flag: 'red' },
] as const

export const EFFORT = ['😌', '🙂', '😣', '😖', '🥵']
export const BLOOD = ['Tidak ada', 'Di tisu', 'Di kloset', 'Bercampur di feses']

/** Pesan tanda bahaya untuk kombinasi warna & darah. */
export function redFlag(color?: number, blood?: number): string | null {
  if (color === 3)
    return 'Feses hitam pekat seperti aspal bisa tanda perdarahan di saluran cerna atas. Kecuali Kakak minum suplemen zat besi atau norit, segera periksa ke dokter.'
  if (color === 4) return 'Feses pucat seperti dempul bisa berarti aliran empedu terganggu. Kalau berulang, periksa ke dokter.'
  if (blood === 3) return 'Darah bercampur di feses perlu dicek dokter, apalagi kalau berulang.'
  if (blood === 1 || blood === 2)
    return 'Darah merah segar di tisu atau kloset sering karena ambeien atau luka kecil di anus. Cici catat. Kalau makin banyak atau sering, ke dokter ya.'
  if (color === 5) return 'Kemerahan? Habis makan buah naga merah atau bit? Kalau tidak, bisa jadi darah. Perhatikan setoran berikutnya.'
  return null
}
