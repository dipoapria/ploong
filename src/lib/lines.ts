/* Semua ocehan Cici. Gaya: imut, kocak, sedikit nakal. Panggilan: Kak. */

export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

export function greeting(h = new Date().getHours()): string {
  if (h < 4) return pick(['Kak, jam segini masih melek? Usus juga butuh tidur lho.', 'Malem-malem kebelet? Cici siap jaga, walau ngantuk.'])
  if (h < 10)
    return pick([
      'Pagi, Kak! Habis sarapan, usus biasanya mulai dangdutan. Siap-siap ya.',
      'Selamat pagi! Perut udah dag-dig-dug belum? Jam emas sebentar lagi.',
      'Pagi, Kak! Minum segelas air hangat dulu, biar setorannya meluncur mulus.',
    ])
  if (h < 15) return pick(['Siang, Kak! Jangan lupa minum, biar nanti setorannya nggak jadi batu akik.', 'Siang! Makan siang pakai sayur ya, demi kelancaran bersama.'])
  if (h < 19) return pick(['Sore, Kak! Hari ini udah setor belum? Cici kepo.', 'Sore-sore enaknya jalan kaki 20 menit. Usus ikut joget.'])
  return pick(['Malam, Kak! Hari ini perut aman sentosa?', 'Malam! Jangan makan pedas tengah malam ya, besok pagi bisa jadi tragedi.'])
}

export const TAP_LINES = [
  'Hihi, geli! Jangan colek-colek, nanti Cici malu.',
  'Cici memang cacing, tapi bukan yang tinggal di ususmu ya. Amit-amit!',
  'Kalau kebelet, jangan ditunda. Usus yang dicuekin bisa ngambek, fesesnya jadi keras.',
  'Serat itu makanan favorit bakteri baik. Makan sayur yuk, demi Cici.',
  'Kentut 10–20 kali sehari itu normal lho, Kak. Jadi lepasin aja, asal jangan di lift.',
  'Kak, kalau setorannya nyangkut jangan dipaksa. Itu namanya bukan setor, tapi negosiasi.',
  'Cici lagi diet... diet gosip. Mau cerita setoran tadi?',
  'Tahu nggak, 75% feses itu air. Sisanya bakteri, serat, dan kenangan masa lalu.',
  'Jongkok kelamaan sambil scroll TikTok? Ambeien suka banget sama kebiasaan itu.',
  'Kak, cebok pakai air ya. Tepuk-tepuk lembut, jangan digosok kayak nyuci baju.',
  'Cici nggak punya tangan buat cebok. Makanya Cici iri sama Kakak.',
  'Kalau kentut bunyi "prett", itu bukan aib. Itu musik alami, Kak.',
  'Jangan tahan kentut di rapat. Gasnya nggak hilang, cuma pindah tempat.',
  'Cici sayang Kakak. Tapi Cici lebih sayang kalau Kakak minum 8 gelas air.',
  'Kak, jangan colek-colek terus. Nanti Cici laporin ke Bu RT: "warga ini suka grepe cacing".',
  'Feses itu kayak mantan: ditahan-tahan malah bikin sakit. Lepaskan!',
  'Cici nggak punya pantat. Makanya Cici jagain pantat Kakak baik-baik.',
  'Kalau kentut di tempat umum, salahkan kucing. Itu tips dari Cici, jangan bilang siapa-siapa.',
  'Sembelit itu kayak macet Jakarta, Kak. Solusinya: serat, air, dan sabar.',
] as const

export const FART_LINES = [
  'Prettt! Maaf, Kak. Itu bukan Cici, itu... angin lalu.',
  'Brrrt! Simfoni nomor 5 dalam usus mayor.',
  'Ups. Kalau baunya sampai ke HP Kakak, Cici nggak tanggung jawab.',
  'Itu tadi kentut atau Kakak injak bebek karet?',
  'Gas buang kualitas ekspor. Jangan dihirup dalam-dalam ya.',
  'Pssst... yang diam-diam itu biasanya paling mematikan.',
] as const

export const LONG_PRESS_LINES = [
  'Aaaa geli geli geli! Ampun, Kak!',
  'Kakak iseng banget sih. Cici aduin ke ambeien lho.',
  'Hihihi, stop! Nanti Cici kentut beneran.',
] as const

export const SESSION_LINES = {
  safe: [
    'Santai aja, napas pelan. Mau scroll sosmed? Silakan, Cici yang jaga jam.',
    'Jangan ngeden sambil tahan napas ya. Embuskan napas pelan-pelan, biar gravitasi yang kerja.',
    'Toilet jongkok itu posisi juara. Sudutnya pas, tinggal tunggu meluncur.',
  ],
  long: [
    'Udah 5 menit. Kalau belum keluar, jangan dipaksa. Coba lagi nanti juga nggak apa-apa.',
    'Kak, scroll-nya udah sampai video kucing ke-50 belum? Ingat waktu ya.',
  ],
  tooLong: [
    'Lebih dari 10 menit! Pembuluh di anus makin tertekan. Berdiri dulu, ambeienmu minta tolong.',
    'Kak, kaki kesemutan belum? Udahan dulu, lanjut nanti kalau kebelet lagi.',
  ],
}

export const NUDGE = {
  five: 'Cici colek: udah 5 menit nih, Kak~ Kalau belum keluar, jangan dipaksa ya.',
  ten: 'Udah 10 menit, Kak! Taruh HP-nya, berdiri dulu. Ambeienmu protes 🥺',
  twenty: 'Kak, udah kelar belum? Ketuk Cici buat catat setorannya.',
}

export const CANCEL_LINES = [
  'Oke, cuma angin lewat. Semoga harum.',
  'Alarm palsu! Gas buang terdeteksi, setoran belum.',
  'Prett doang ternyata. Nggak apa-apa, itu juga olahraga usus.',
] as const

export const DONE_LINES = {
  ideal: ['Setoran kualitas premium! Perut lega, hati senang.', 'Mulus banget, Kak! Kalau ada lomba setor, Kakak juara.'],
  keras: ['Tetap hebat udah setor! Hari ini perbanyak air & serat ya.', 'Perjuangan yang berat. Cici kasih pelukan virtual.'],
  lembek: ['Tersimpan. Perhatikan makanan hari ini ya, Kak.', 'Agak lembek, tapi Cici tetap bangga.'],
  cair: ['Tersimpan. Jaga cairan tubuh, Cici pantau terus.', 'Banjir terdeteksi. Minum oralit, istirahat, jangan jauh-jauh dari WC.'],
}

export const STREAK_BROKEN = [
  'Huhu... ritme setor kita putus. Cici sedih. Tapi jangan dipaksa ngeden ya, Kak. Mulai lagi pelan-pelan.',
  'Udah lebih dari 3 hari nggak setor. Cici nangis di pojokan. Minum air yang banyak & makan pepaya ya.',
  'Ususmu lagi mogok kerja, Kak. Ayo kita demo pakai air putih & sayur!',
] as const

export const COMEBACK_LINES = [
  'BENDUNGAN JEBOL! Akhirnya, Kak! Cici sampai nangis terharu.',
  'Setelah penantian panjang... dia datang juga! Selamat, Kak!',
  'Tahanan berhasil dibebaskan! Perut lega, Cici bahagia.',
] as const

export const WARDROBE_LINES = [
  'Cocok banget! Cici jadi pengen selfie.',
  'Ih, Kakak pinter milih. Cici makin cantik!',
  'Wow, Cici siap jalan di catwalk... catwalk kloset.',
  'Ini sih outfit buat kondangan ke WC tetangga.',
  'Cici merasa seperti cacing sultan hari ini.',
] as const

export const FACTS = [
  'Sekitar 75% feses itu air. Sisanya sebagian besar bakteri, serat yang nggak tercerna, dan sel-sel usus yang luruh.',
  'Warna cokelat feses berasal dari stercobilin, hasil olahan bilirubin dari sel darah merah yang sudah tua.',
  'BAB normal itu antara 3 kali sehari sampai 3 kali seminggu. Nggak harus tiap hari!',
  'Jongkok atau duduk lebih dari 10 menit menekan bantalan pembuluh darah di anus. Itu salah satu pemicu ambeien.',
  'Refleks gastrokolik: setelah makan, usus besar ikut bergerak. Makanya sering kebelet setelah sarapan.',
  'Pada sekitar sepertiga orang, kopi merangsang usus besar dalam hitungan menit.',
  'Menunda BAB bikin feses makin keras, karena usus besar terus menyerap airnya.',
  'Darah merah segar di tisu umumnya dari ambeien atau luka kecil. Darah hitam pekat biasanya dari saluran cerna atas.',
  'Habis makan buah naga merah atau bit, feses bisa kemerahan. Itu pigmen, bukan darah.',
  'Suplemen zat besi bisa membuat feses hitam kehijauan. Itu umumnya normal.',
  'Serat larut (oat, pisang matang, apel) melunakkan feses. Serat tidak larut (sayur, kulit buah) menambah massanya.',
  'Pepaya matang dikenal membantu melancarkan BAB. Pisang yang masih mentah justru cenderung bikin keras.',
  'Cebok pakai air lebih ramah untuk ambeien daripada tisu kering yang digosok-gosok.',
  'Olahraga ringan 20–30 menit membantu mempercepat waktu transit di usus.',
  'Toilet jongkok membuat sudut anorektal lebih lurus, sehingga feses lebih mudah keluar tanpa ngeden.',
  'Usus dan otak saling "ngobrol" lewat sumbu otak–usus. Stres bisa bikin perut ngambek.',
  'Waktu transit makanan dari mulut sampai keluar umumnya 1–3 hari.',
  'Feses yang mengapung kebanyakan karena berisi banyak gas, belum tentu karena lemak.',
  'Pencahar sebaiknya tidak dipakai rutin tanpa saran dokter.',
  'Mengejan sambil menahan napas menaikkan tekanan di perut dan anus. Embuskan napas pelan saat mengejan.',
] as const
