/*
 * Menu Tema: semua pilihan tampilan Ploong di satu tempat.
 * Warna & latar, sentuhan, tombol, perayaan, logo, dan aura bebas dipakai.
 * BINGKAI (hiasan kecil di tepi kartu + stiker sudut) hanya terbuka dari lencana.
 */

export type StyleCat = 'bingkai' | 'tema' | 'sentuhan' | 'tombol' | 'perayaan' | 'logo' | 'aura'

export const CATS: { id: StyleCat; name: string; desc: string }[] = [
  { id: 'bingkai', name: 'Bingkai dari lencana', desc: 'Hiasan kecil di tepi kartu. Terbuka dari lencana' },
  { id: 'tema', name: 'Warna & latar', desc: 'Warna aplikasi & latar yang bergerak' },
  { id: 'sentuhan', name: 'Sentuhan', desc: 'Efek setiap kali layar diketuk' },
  { id: 'tombol', name: 'Tombol Setor', desc: 'Kulit tombol Mulai Setor' },
  { id: 'perayaan', name: 'Perayaan', desc: 'Pesta setelah setoran disimpan' },
  { id: 'logo', name: 'Logo', desc: 'Gaya tulisan Ploong' },
  { id: 'aura', name: 'Aura Cici', desc: 'Hiasan yang melayang di sekitar Cici' },
]

export interface StyleOpt {
  id: string
  cat: StyleCat
  name: string
  desc: string
  icon: string
}

export const STYLES: StyleOpt[] = [
  { id: 'tema-default', cat: 'tema', name: 'Permen Pink', desc: 'Tema bawaan Ploong.', icon: '🍬' },
  { id: 'tema-pisang', cat: 'tema', name: 'Pisang Mulus', desc: 'Kuning mentega dengan pisang-pisang yang melayang pelan.', icon: '🍌' },
  { id: 'tema-lautan', cat: 'tema', name: 'Lautan', desc: 'Biru segar, gelembung air naik dari dasar layar.', icon: '🫧' },
  { id: 'tema-zen', cat: 'tema', name: 'Taman Zen', desc: 'Hijau tenang, kelopak bunga berguguran.', icon: '🌸' },
  { id: 'tema-kalong', cat: 'tema', name: 'Malam Kalong', desc: 'Langit malam berbintang, sesekali kalong terbang lewat.', icon: '🦇' },
  { id: 'tema-sultan', cat: 'tema', name: 'Emas Sultan', desc: 'Emas & merah marun, kilau bertaburan.', icon: '👑' },
  { id: 'tema-fajar', cat: 'tema', name: 'Fajar Subuh', desc: 'Jingga lembut matahari terbit, awan berarak.', icon: '🌅' },
  { id: 'sentuhan-none', cat: 'sentuhan', name: 'Biasa', desc: 'Tanpa efek.', icon: '👆' },
  { id: 'sentuhan-cipratan', cat: 'sentuhan', name: 'Cipratan Air', desc: 'Setiap ketukan memercikkan air seperti kloset disiram.', icon: '💦' },
  { id: 'sentuhan-kentut', cat: 'sentuhan', name: 'Kentut Mini', desc: 'Setiap ketukan mengeluarkan kepulan gas kecil. Prett!', icon: '💨' },
  { id: 'tombol-default', cat: 'tombol', name: 'Biasa', desc: 'Tombol pink bawaan.', icon: '🚽' },
  { id: 'tombol-petir', cat: 'tombol', name: 'Petir Kilat', desc: 'Kilatan cahaya menyapu tombol, cincin timer berputar.', icon: '⚡' },
  { id: 'tombol-emas', cat: 'tombol', name: 'Kloset Emas', desc: 'Tombol emas berkilau, untuk penyetor kelas dunia.', icon: '🏆' },
  { id: 'perayaan-default', cat: 'perayaan', name: 'Konfeti', desc: 'Konfeti, bunga, dan sedikit 💩.', icon: '🎉' },
  { id: 'perayaan-sayur', cat: 'perayaan', name: 'Hujan Sayur', desc: 'Brokoli, daun, dan sawi berjatuhan.', icon: '🥦' },
  { id: 'perayaan-kembangapi', cat: 'perayaan', name: 'Kembang Api', desc: 'Ledakan kembang api warna-warni.', icon: '🎆' },
  { id: 'perayaan-pelangi', cat: 'perayaan', name: 'Kentut Pelangi', desc: 'Jejak pelangi melesat diiringi bunyi prett.', icon: '🌈' },
  { id: 'perayaan-bendungan', cat: 'perayaan', name: 'Bendungan Jebol', desc: 'Air menyembur dari bawah layar. Cocok untuk akhirnya setor!', icon: '🌊' },
  { id: 'logo-default', cat: 'logo', name: 'Biasa', desc: 'Tulisan Ploong bawaan.', icon: 'P' },
  { id: 'logo-goyang', cat: 'logo', name: 'Ploong Goyang', desc: 'Huruf-huruf Ploong berjoget bergantian.', icon: '💃' },
  { id: 'aura-none', cat: 'aura', name: 'Tanpa', desc: 'Cici tampil polos.', icon: '·' },
  { id: 'aura-hati', cat: 'aura', name: 'Hati Sembuh', desc: 'Hati kecil berkedip di sekitar Cici.', icon: '💗' },
  { id: 'aura-bintang', cat: 'aura', name: 'Bintang Pintar', desc: 'Bintang emas berkelip di sekitar Cici.', icon: '⭐' },
  { id: 'bingkai-none', cat: 'bingkai', name: 'Polos', desc: 'Kartu tanpa bingkai.', icon: '▫️' },
  ...(
    [
      ['tetes', 'Tetes Air', '💧'],
      ['pisang', 'Pisang', '🍌'],
      ['petir', 'Petir', '⚡'],
      ['air', 'Gelas Penuh', '🫧'],
      ['kalender', 'Kalender', '📅'],
      ['daun', 'Daun Zen', '🍃'],
      ['brokoli', 'Brokoli', '🥦'],
      ['hati', 'Hati Sembuh', '💗'],
      ['angin', 'Angin Lalu', '💨'],
      ['bintang', 'Malam Bintang', '✦'],
      ['lup', 'Detektif', '🔍'],
      ['emas', 'Emas Sultan', '👑'],
      ['ombak', 'Ombak', '🌊'],
      ['fajar', 'Fajar', '🌅'],
      ['pelangi', 'Pelangi', '🌈'],
      ['kloset', 'Kloset Emas', '🚽'],
      ['pena', 'Pena Teliti', '✏️'],
      ['tujuh', 'Tujuh Rupa', '🎨'],
      ['gerigi', 'Mesin Giling', '⚙️'],
      ['lilin', 'Pertapa', '🕯️'],
      ['kue', 'Ulang Tahun', '🎂'],
      ['petasan', 'Tahun Baru', '🎆'],
    ] as const
  ).map(([k, name, icon]) => ({ id: `bingkai-${k}`, cat: 'bingkai' as StyleCat, name, desc: `Tepi kartu bergaya ${name.toLowerCase()} dengan stiker ${icon} di sudut.`, icon })),
]

export const DEFAULT_STYLE: Record<StyleCat, string> = {
  bingkai: 'bingkai-none',
  tema: 'tema-default',
  sentuhan: 'sentuhan-none',
  tombol: 'tombol-default',
  perayaan: 'perayaan-default',
  logo: 'logo-default',
  aura: 'aura-none',
}
export const styleById = (id: string) => STYLES.find(s => s.id === id)
export const isDefault = (id: string) => Object.values(DEFAULT_STYLE).includes(id)

/* ---------------- palet tema ---------------- */
type Vars = Record<string, string>
const DARK_SEM: Vars = {
  '--mint': '#21433a', '--mint-d': '#8fe3c4', '--butter': '#463a1c', '--butter-d': '#f4d27c',
  '--lilac': '#352c50', '--lilac-d': '#c8b4ff', '--danger': '#ff7d90', '--danger-l': '#4a2229',
}
export const THEMES: Record<string, { light: Vars; dark: Vars; forceDark?: boolean }> = {
  'tema-pisang': {
    light: { '--bg': '#fff8e1', '--stage': '#fcefc7', '--pink': '#f7c948', '--pink-d': '#b8860f', '--pink-l': '#fff0bf', '--on-pink': '#4a3505', '--line': '#f3e2b0', '--surface-2': '#fffbef' },
    dark: { '--bg': '#211b0e', '--stage': '#16110a', '--surface': '#2c2414', '--surface-2': '#352c18', '--pink': '#f7c948', '--pink-d': '#ffd866', '--pink-l': '#4a3b14', '--on-pink': '#3a2905', '--line': '#4a3d20' },
  },
  'tema-lautan': {
    light: { '--bg': '#eef7fd', '--stage': '#dcefFb', '--pink': '#7cc3f2', '--pink-d': '#2373aa', '--pink-l': '#dcEFfb', '--on-pink': '#0d3352', '--line': '#cfe6f5', '--surface-2': '#f5fafe' },
    dark: { '--bg': '#0f1a24', '--stage': '#0a121a', '--surface': '#172633', '--surface-2': '#1d2f3e', '--pink': '#7cc3f2', '--pink-d': '#8fd0ff', '--pink-l': '#1e3a52', '--on-pink': '#0a2338', '--line': '#294257' },
  },
  'tema-zen': {
    light: { '--bg': '#f1f8f1', '--stage': '#e1f0e1', '--pink': '#9ed6b0', '--pink-d': '#357d4f', '--pink-l': '#ddf1e2', '--on-pink': '#123a22', '--line': '#d2e8d7', '--surface-2': '#f7fcf7' },
    dark: { '--bg': '#121c15', '--stage': '#0b130d', '--surface': '#1a281e', '--surface-2': '#203226', '--pink': '#9ed6b0', '--pink-d': '#a8e8bd', '--pink-l': '#24402d', '--on-pink': '#0e2c18', '--line': '#2c4434' },
  },
  'tema-kalong': {
    forceDark: true,
    light: {},
    dark: {
      '--bg': '#191b3a', '--stage': '#10112a', '--surface': '#24264d', '--surface-2': '#2c2f5c', '--ink': '#ecebff', '--muted': '#a9a8d6', '--line': '#3a3d70',
      '--pink': '#b9a6ff', '--pink-d': '#d0c2ff', '--pink-l': '#3b3570', '--on-pink': '#1c1640', ...DARK_SEM,
    },
  },
  'tema-sultan': {
    light: { '--bg': '#fff7e8', '--stage': '#f6e6c4', '--pink': '#e2b53e', '--pink-d': '#9c2b3a', '--pink-l': '#fbe7b8', '--on-pink': '#4a1018', '--line': '#efd9a8', '--surface-2': '#fffbf2' },
    dark: { '--bg': '#1e1410', '--stage': '#140c09', '--surface': '#2a1c16', '--surface-2': '#33231b', '--pink': '#e2b53e', '--pink-d': '#f2c95a', '--pink-l': '#4a3418', '--on-pink': '#3a1a08', '--line': '#4a3524' },
  },
  'tema-fajar': {
    light: { '--bg': '#fff1ea', '--stage': '#ffe0d0', '--pink': '#ffa982', '--pink-d': '#c4552c', '--pink-l': '#ffe2d4', '--on-pink': '#4a1e0c', '--line': '#f7d6c6', '--surface-2': '#fff8f4' },
    dark: { '--bg': '#22140f', '--stage': '#170d0a', '--surface': '#2e1d17', '--surface-2': '#38241c', '--pink': '#ffa982', '--pink-d': '#ffb898', '--pink-l': '#4d2c20', '--on-pink': '#3a160a', '--line': '#4e3328' },
  },
}
// semua nama variabel yang mungkin di-override, supaya bisa dibersihkan saat ganti tema
export const THEME_KEYS = [...new Set(Object.values(THEMES).flatMap(t => [...Object.keys(t.light), ...Object.keys(t.dark)]))]
