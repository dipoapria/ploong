import Dexie, { type Table } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'

/** Satu kali setor. */
export interface Log {
  id: string
  startedAt: number
  endedAt: number
  /** null = durasi tidak diketahui */
  durationSec: number | null
  bristol: number
  /** 1–5 */
  effort?: number
  complete?: boolean
  /** 0 tidak ada, 1 di tisu, 2 di kloset, 3 bercampur */
  blood?: number
  /** indeks COLORS */
  color?: number
  source: 'timer' | 'quick' | 'recovered'
  /** XP yang didapat saat disimpan (efek jimat dihitung saat itu) */
  xp?: number
  updatedAt: number
  deleted?: 0 | 1
  dirty?: 0 | 1
}

/** Catatan harian: air, faktor, misi, keluhan. */
export interface Day {
  date: string
  water: number
  factors: string[]
  missions: string[]
  symptoms: string[]
  farts: number
  /** XP tambahan harian dari efek jimat (mis. Terompet Angin) */
  bonusXp?: number
  updatedAt: number
  dirty?: 0 | 1
}

export interface KV {
  key: string
  value: unknown
  updatedAt: number
}

class PloongDB extends Dexie {
  logs!: Table<Log, string>
  days!: Table<Day, string>
  kv!: Table<KV, string>
  constructor() {
    super('ploong')
    this.version(1).stores({
      logs: 'id, startedAt, updatedAt, dirty',
      days: 'date, updatedAt, dirty',
      kv: 'key',
    })
  }
}

export const db = new PloongDB()

export const uid = () =>
  (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })

export const dayKey = (ts: number | Date = Date.now()) => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const emptyDay = (date: string): Day => ({ date, water: 0, factors: [], missions: [], symptoms: [], farts: 0, updatedAt: 0 })

export async function updateDay(date: string, fn: (d: Day) => void) {
  await db.transaction('rw', db.days, async () => {
    const d = (await db.days.get(date)) ?? emptyDay(date)
    fn(d)
    d.updatedAt = Date.now()
    d.dirty = 1
    await db.days.put(d)
  })
}

export async function setKV<T>(key: string, value: T) {
  await db.kv.put({ key, value, updatedAt: Date.now() })
}
export async function getKV<T>(key: string, fallback: T): Promise<T> {
  const r = await db.kv.get(key)
  return (r?.value as T) ?? fallback
}

export function useKV<T>(key: string, fallback: T): T {
  const v = useLiveQuery(() => db.kv.get(key), [key])
  return (v?.value as T) ?? fallback
}

export function useLogs(): Log[] | undefined {
  return useLiveQuery(() => db.logs.orderBy('startedAt').filter(l => !l.deleted).toArray(), [])
}

export function useDays(): Map<string, Day> | undefined {
  return useLiveQuery(async () => new Map((await db.days.toArray()).map(d => [d.date, d])), [])
}

export async function saveLog(l: Omit<Log, 'id' | 'updatedAt'>): Promise<Log> {
  const log: Log = { ...l, id: uid(), updatedAt: Date.now(), dirty: 1, deleted: 0 }
  await db.logs.put(log)
  return log
}

export async function deleteLog(id: string) {
  await db.logs.update(id, { deleted: 1, dirty: 1, updatedAt: Date.now() })
}

export async function exportAll() {
  return {
    app: 'ploong',
    exportedAt: new Date().toISOString(),
    logs: await db.logs.toArray(),
    days: await db.days.toArray(),
    kv: await db.kv.toArray(),
  }
}

export async function wipeAll() {
  await Promise.all([db.logs.clear(), db.days.clear(), db.kv.clear()])
}
