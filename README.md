# Ploong

Teman setor harian bersama **Cici si cacing**. Aplikasi pemantau buang air besar (BAB) berbentuk PWA:
dipasang di iPhone lewat Safari → Bagikan → **Tambah ke Layar Utama**. Semua gratis.

## Fitur (v0.1)
- **Mulai Setor** dengan timer yang tetap jalan walau aplikasi ditutup; kalau lupa kembali, Cici menanyakan durasinya.
- Catat bentuk dengan **Skala Bristol** (7 kartu bergambar), detail opsional: ngeden, tuntas, darah, warna + peringatan tanda bahaya.
- **Skor Usus**, ritme (streak yang ramah: bolong 1 hari tidak memutus), jam emas, tren, kalender, **Detektif Pemicu**.
- **Pojok Rawat** untuk ambeien & sembelit (versi toilet jongkok), misi harian, laporan untuk dokter.
- **Lemari Cici**: 7 warna + 70-an aksesoris di 8 slot.
- **Lencana → Jimat**: tiap lencana membuka jimat dengan efek nyata (XP, perisai ritme, suara, wawasan).
- Suara jenaka disintesis (tanpa file), getar, mode gelap. Data tersimpan di perangkat (IndexedDB).

## Menjalankan di laptop
```bash
npm install
npm run dev        # buka alamat yang muncul; dari iPhone di Wi-Fi yang sama pakai alamat "Network"
npm run build      # hasil di dist/
```

## Rencana berikutnya
- Akun (kode email / Google) + sinkron Supabase → `supabase/migrations/0001_init.sql`
- Web Push untuk colekan menit ke-5, 10, 20 saat aplikasi ditutup (Supabase Edge Function + pg_cron)
- Kunci PIN opsional, tes waktu transit (jagung/bit), laporan PDF

## Deploy
Push ke branch `main` → GitHub Actions membangun & menerbitkan ke GitHub Pages (`.github/workflows/deploy.yml`).
Isi repository variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` setelah proyek Supabase dibuat.

> Ploong membantu memantau, bukan mendiagnosis. Kalau ada tanda bahaya, periksa ke dokter.
