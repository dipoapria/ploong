/*
 * Sinkron cloud (Supabase). Prinsip: data utama tetap di HP (cepat & jalan offline),
 * lalu dicocokkan ke cloud. Bentrok diselesaikan "yang terakhir diubah menang" (updatedAt).
 * Penanda tarik data memakai kolom synced_at yang diisi server.
 */
import { useEffect, useState } from 'react'
import { db, type Day, type Log } from './db'
import { sb } from './supabase'

const PREF_KEYS = ['settings', 'outfit', 'style', 'seenBadges']

export interface SyncState {
  status: 'off' | 'idle' | 'syncing' | 'error'
  /** true setelah membuka link "lupa kata sandi" dari email */
  recovery?: boolean
  email?: string
  at?: number
  error?: string
}
let state: SyncState = { status: 'off' }
const subs = new Set<(s: SyncState) => void>()
const emit = (s: Partial<SyncState>) => {
  state = { ...state, ...s }
  subs.forEach(f => f(state))
}
export function useSync() {
  const [s, set] = useState(state)
  useEffect(() => {
    subs.add(set)
    return () => void subs.delete(set)
  }, [])
  return s
}

const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v)
    } catch {
      /* abaikan */
    }
  },
}
const iso = (t: number) => new Date(t).toISOString()
const ms = (s: string) => Date.parse(s)

/* ---------------- akun: email + kata sandi ---------------- */
const pesan = (m: string) =>
  /invalid login/i.test(m)
    ? 'Email atau kata sandi salah.'
    : /not confirmed/i.test(m)
      ? 'Email belum dikonfirmasi. Buka email dari Supabase dan klik link konfirmasinya dulu.'
      : /already registered/i.test(m)
        ? 'Email ini sudah terdaftar. Pakai tombol Masuk.'
        : /at least|weak/i.test(m)
          ? 'Kata sandi terlalu pendek, minimal 6 karakter.'
          : /rate limit/i.test(m)
            ? 'Terlalu sering mencoba. Tunggu sebentar lalu ulangi.'
            : m

/** Daftar akun baru. Hasil 'confirm' = perlu klik link konfirmasi di email dulu. */
export async function signUp(email: string, password: string): Promise<'ok' | 'confirm'> {
  const c = await sb()
  if (!c) throw new Error('Sinkron cloud belum disiapkan')
  // link konfirmasi diarahkan ke alamat Ploong yang sedang dipakai, bukan Site URL bawaan (localhost)
  const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } })
  if (error) throw new Error(pesan(error.message))
  if (data.session) {
    requestSync(0)
    return 'ok'
  }
  return 'confirm'
}
export async function signIn(email: string, password: string) {
  const c = await sb()
  if (!c) throw new Error('Sinkron cloud belum disiapkan')
  const { error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw new Error(pesan(error.message))
  requestSync(0)
}
/** Kirim email berisi link untuk membuat kata sandi baru (dibuka di browser). */
export async function resetPassword(email: string) {
  const c = await sb()
  if (!c) throw new Error('Sinkron cloud belum disiapkan')
  const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })
  if (error) throw new Error(pesan(error.message))
}
export async function updatePassword(password: string) {
  const c = await sb()
  if (!c) throw new Error('Sinkron cloud belum disiapkan')
  const { error } = await c.auth.updateUser({ password })
  if (error) throw new Error(pesan(error.message))
  emit({ recovery: false })
}
export async function signOut() {
  const c = await sb()
  await c?.auth.signOut()
  emit({ status: 'off', email: undefined })
}

/** Dipanggil sekali saat aplikasi dibuka. */
export async function initSync() {
  const c = await sb()
  if (!c) return
  const { data } = await c.auth.getSession()
  if (data.session) {
    emit({ status: 'idle', email: data.session.user.email })
    requestSync(300)
  }
  c.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') emit({ recovery: true })
    if (session) {
      emit({ email: session.user.email, status: state.status === 'off' ? 'idle' : state.status })
    } else emit({ status: 'off', email: undefined })
  })
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && requestSync(500))
  window.addEventListener('online', () => requestSync(500))
}

/* ---------------- sinkron ---------------- */
let timer: number | undefined
let running = false
let again = false
export function requestSync(delay = 2000) {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => void run(), delay)
}

async function run() {
  const c = await sb()
  if (!c) return
  const { data } = await c.auth.getSession()
  const session = data.session
  if (!session) return emit({ status: 'off' })
  if (running) {
    again = true
    return
  }
  running = true
  emit({ status: 'syncing', email: session.user.email })
  const uid = session.user.id
  try {
    /* ---- tarik ---- */
    const pull = async (table: string, apply: (rows: Record<string, unknown>[]) => Promise<void>) => {
      const key = `ploong-cur-${uid}-${table}`
      let cursor = ls.get(key) ?? '1970-01-01T00:00:00Z'
      for (;;) {
        const { data: rows, error } = await c.from(table).select('*').gt('synced_at', cursor).order('synced_at').limit(500)
        if (error) throw error
        if (!rows?.length) break
        await apply(rows)
        cursor = rows[rows.length - 1].synced_at as string
        ls.set(key, cursor)
        if (rows.length < 500) break
      }
    }
    await pull('logs', async rows => {
      for (const r of rows) {
        const local = await db.logs.get(r.id as string)
        if (local && local.updatedAt >= ms(r.updated_at as string)) continue
        await db.logs.put(rowToLog(r))
      }
    })
    await pull('days', async rows => {
      for (const r of rows) {
        const local = await db.days.get(r.date as string)
        if (local && local.updatedAt >= ms(r.updated_at as string)) continue
        await db.days.put(rowToDay(r))
      }
    })
    await pull('prefs', async rows => {
      for (const r of rows) {
        const local = await db.kv.get(r.key as string)
        if (local && local.updatedAt >= ms(r.updated_at as string)) continue
        await db.kv.put({ key: r.key as string, value: r.value, updatedAt: ms(r.updated_at as string) })
      }
    })

    /* ---- dorong ---- */
    const dLogs = await db.logs.where('dirty').equals(1).toArray()
    if (dLogs.length) {
      const { error } = await c.from('logs').upsert(dLogs.map(l => logToRow(l, uid)))
      if (error) throw error
      await clean('logs', dLogs.map(l => [l.id, l.updatedAt]))
    }
    const dDays = await db.days.where('dirty').equals(1).toArray()
    if (dDays.length) {
      const { error } = await c.from('days').upsert(dDays.map(d => dayToRow(d, uid)), { onConflict: 'user_id,date' })
      if (error) throw error
      await clean('days', dDays.map(d => [d.date, d.updatedAt]))
    }
    const pushedKey = `ploong-prefpush-${uid}`
    const since = Number(ls.get(pushedKey) ?? 0)
    const prefs = (await db.kv.bulkGet(PREF_KEYS)).filter(p => p && p.updatedAt > since)
    if (prefs.length) {
      const { error } = await c
        .from('prefs')
        .upsert(prefs.map(p => ({ user_id: uid, key: p!.key, value: p!.value, updated_at: iso(p!.updatedAt) })), { onConflict: 'user_id,key' })
      if (error) throw error
      ls.set(pushedKey, String(Math.max(...prefs.map(p => p!.updatedAt))))
    }
    emit({ status: 'idle', at: Date.now(), error: undefined })
  } catch (e) {
    emit({ status: 'error', error: (e as Error).message })
  } finally {
    running = false
    if (again) {
      again = false
      requestSync(500)
    }
  }
}

/** Tandai bersih hanya kalau baris belum diubah lagi selama dikirim. */
async function clean(table: 'logs' | 'days', items: [string, number][]) {
  const t = db.table(table)
  await db.transaction('rw', t, async () => {
    for (const [k, at] of items) {
      const cur = (await t.get(k)) as { updatedAt: number } | undefined
      if (cur && cur.updatedAt === at) await t.update(k, { dirty: 0 })
    }
  })
}

/** Catat sesi setor yang sedang jalan di cloud (untuk notifikasi menit 5/10/20 nanti). */
export async function cloudSession(startedAt: number | null) {
  const c = await sb()
  if (!c) return
  const { data } = await c.auth.getSession()
  if (!data.session) return
  if (startedAt) await c.from('active_sessions').upsert({ user_id: data.session.user.id, started_at: iso(startedAt), nudged_5: false, nudged_10: false, nudged_20: false })
  else await c.from('active_sessions').delete().eq('user_id', data.session.user.id)
}

/* ---------------- pemetaan kolom ---------------- */
const logToRow = (l: Log, uid: string) => ({
  id: l.id,
  user_id: uid,
  started_at: iso(l.startedAt),
  ended_at: iso(l.endedAt),
  duration_sec: l.durationSec,
  bristol: l.bristol,
  effort: l.effort ?? null,
  complete: l.complete ?? null,
  blood: l.blood ?? null,
  color: l.color ?? null,
  source: l.source,
  xp: l.xp ?? null,
  deleted: !!l.deleted,
  updated_at: iso(l.updatedAt),
})
const rowToLog = (r: Record<string, unknown>): Log => ({
  id: r.id as string,
  startedAt: ms(r.started_at as string),
  endedAt: ms(r.ended_at as string),
  durationSec: (r.duration_sec as number | null) ?? null,
  bristol: r.bristol as number,
  effort: (r.effort as number | null) ?? undefined,
  complete: (r.complete as boolean | null) ?? undefined,
  blood: (r.blood as number | null) ?? undefined,
  color: (r.color as number | null) ?? undefined,
  source: r.source as Log['source'],
  xp: (r.xp as number | null) ?? undefined,
  deleted: r.deleted ? 1 : 0,
  updatedAt: ms(r.updated_at as string),
  dirty: 0,
})
const dayToRow = (d: Day, uid: string) => ({
  user_id: uid,
  date: d.date,
  water: d.water,
  factors: d.factors,
  missions: d.missions,
  symptoms: d.symptoms,
  farts: d.farts ?? 0,
  bonus_xp: d.bonusXp ?? 0,
  updated_at: iso(d.updatedAt),
})
const rowToDay = (r: Record<string, unknown>): Day => ({
  date: r.date as string,
  water: r.water as number,
  factors: (r.factors as string[]) ?? [],
  missions: (r.missions as string[]) ?? [],
  symptoms: (r.symptoms as string[]) ?? [],
  farts: (r.farts as number) ?? 0,
  bonusXp: (r.bonus_xp as number) ?? 0,
  updatedAt: ms(r.updated_at as string),
  dirty: 0,
})
