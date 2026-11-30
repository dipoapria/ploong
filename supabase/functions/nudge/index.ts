// Supabase Edge Function "nudge": dipanggil pg_cron tiap menit.
// Mengirim colekan menit ke-5, 10, dan 20 untuk sesi setor yang masih terbuka.
// Secrets yang dibutuhkan: CRON_SECRET, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT
// (SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY sudah otomatis tersedia).
import { createClient } from 'npm:@supabase/supabase-js@2.46.1'
import webpush from 'npm:web-push@3.6.7'

const STEPS = [
  { min: 5, col: 'nudged_5', title: 'Cici colek 👉', body: 'Udah 5 menit nih, Kak~ Kalau belum keluar, jangan dipaksa ya.' },
  { min: 10, col: 'nudged_10', title: 'Udah 10 menit! 🥺', body: 'Taruh HP-nya, berdiri dulu. Ambeienmu protes.' },
  { min: 20, col: 'nudged_20', title: 'Kak, udah kelar belum?', body: 'Ketuk di sini buat catat setorannya sebelum lupa.' },
] as const

Deno.serve(async req => {
  if (req.headers.get('Authorization') !== `Bearer ${Deno.env.get('CRON_SECRET')}`) return new Response('unauthorized', { status: 401 })

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!)

  const { data: sessions, error } = await db.from('active_sessions').select('*')
  if (error) return new Response(error.message, { status: 500 })

  let sent = 0
  for (const s of sessions ?? []) {
    const minutes = (Date.now() - Date.parse(s.started_at)) / 60000
    // ambil langkah tertinggi yang sudah lewat & belum dikirim (tidak mengirim colekan lama yang terlewat)
    const step = [...STEPS].reverse().find(st => minutes >= st.min && !s[st.col])
    if (!step) continue
    const done = Object.fromEntries(STEPS.filter(st => st.min <= step.min).map(st => [st.col, true]))
    await db.from('active_sessions').update(done).eq('user_id', s.user_id)

    const { data: subs } = await db.from('push_subscriptions').select('*').eq('user_id', s.user_id)
    for (const sub of subs ?? []) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify({ title: step.title, body: step.body, tag: 'ploong-sesi', url: './' }),
          { TTL: 300, urgency: 'high' },
        )
        sent++
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode
        if (code === 404 || code === 410) await db.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
      }
    }
  }
  return new Response(JSON.stringify({ sessions: sessions?.length ?? 0, sent }), { headers: { 'Content-Type': 'application/json' } })
})
