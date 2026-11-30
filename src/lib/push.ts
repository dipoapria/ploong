/*
 * Notifikasi push (colekan menit 5/10/20 saat Ploong ditutup).
 * Di iPhone hanya jalan kalau Ploong DIPASANG di Layar Utama (iOS 16.4+) dan izin diberikan dari ketukan tombol.
 */
import { sb } from './supabase'

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

function keyBytes(b64: string) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4)
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

export type PushResult = 'ok' | 'not-installed' | 'unsupported' | 'denied' | 'no-login' | 'no-config'

export async function enablePush(): Promise<PushResult> {
  if (!pushSupported()) return isInstalled() ? 'unsupported' : 'not-installed'
  if (!VAPID) return 'no-config'
  const c = await sb()
  if (!c) return 'no-config'
  const { data } = await c.auth.getSession()
  if (!data.session) return 'no-login'
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return 'denied'
  const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }))
  const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
  const { error } = await c.from('push_subscriptions').upsert({ endpoint: j.endpoint, user_id: data.session.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth })
  if (error) throw error
  return 'ok'
}

export async function disablePush() {
  if (!pushSupported()) return
  const reg = await navigator.serviceWorker.ready
  const sub = await reg.pushManager.getSubscription()
  if (!sub) return
  const c = await sb()
  await c?.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
  await sub.unsubscribe()
}

export const PUSH_MESSAGES: Record<PushResult, string> = {
  ok: 'Colekan aktif! Cici akan mencolek di menit 5, 10, dan 20.',
  'not-installed': 'Pasang Ploong dulu di Layar Utama (Safari → Bagikan → Tambah ke Layar Utama), lalu buka dari ikon itu.',
  unsupported: 'Perangkat ini belum mendukung notifikasi web. Butuh iOS 16.4 ke atas.',
  denied: 'Izin notifikasi ditolak. Nyalakan di Pengaturan iPhone → Notifikasi → Ploong.',
  'no-login': 'Masuk akun dulu (Aku → Akun & sinkron), baru colekan bisa dikirim.',
  'no-config': 'Server notifikasi belum disambungkan.',
}
