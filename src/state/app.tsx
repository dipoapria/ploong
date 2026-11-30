import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, dayKey, emptyDay, saveLog, setKV, updateDay, type Day, type Log } from '../lib/db'
import { SFX, setSoundEnabled, type SfxName } from '../lib/sound'
import { haptic, setHapticEnabled } from '../lib/haptics'
import { byDay, gutScore, jimatSlots, levelOf, rhythm, totalXp, xpForLog, type Rhythm } from '../lib/analysis'
import { BADGES, badgeById, earned, type Ctx as BadgeCtx } from '../lib/badges'
import { DEFAULT_OUTFIT, type Outfit } from '../cici/Cici'
import { confettiBurst } from '../components/confetti'

export interface Settings {
  sound: boolean
  haptic: boolean
  theme: 'auto' | 'light' | 'dark'
  nudges: boolean
  golden: boolean
}
const DEFAULT_SETTINGS: Settings = { sound: true, haptic: true, theme: 'auto', nudges: true, golden: true }

export type SheetName = 'session' | 'log' | 'done' | 'return' | 'report' | 'wardrobe' | 'badge' | null

export interface Draft {
  startedAt: number
  endedAt: number
  durationSec: number | null
  source: Log['source']
}
export interface Saved {
  log: Log
  xp: number
  bonus: string[]
  newBadges: string[]
  levelUp: number | null
  rhythm: number
}

interface AppCtx {
  ready: boolean
  logs: Log[]
  days: Map<string, Day>
  today: Day
  todayLogs: Log[]
  settings: Settings
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  outfit: Outfit
  setOutfit: (o: Outfit) => void
  jimat: string[]
  toggleJimat: (id: string) => boolean
  earnedIds: string[]
  xp: number
  lvl: ReturnType<typeof levelOf>
  rh: Rhythm
  score: ReturnType<typeof gutScore>
  session: { startedAt: number } | null
  play: (n: SfxName, arg?: never) => void
  babble: (t: string) => void
  buzz: (k?: 'light' | 'medium' | 'heavy') => void
  toast: (t: string) => void
  toastText: string | null
  confetti: () => void
  sheet: SheetName
  openSheet: (s: SheetName) => void
  draft: Draft | null
  setDraft: (d: Draft | null) => void
  saved: Saved | null
  badgeView: string | null
  showBadge: (id: string) => void
  startSession: () => Promise<void>
  finishSession: () => Promise<void>
  cancelSession: () => Promise<void>
  commitLog: (extra: Pick<Log, 'bristol' | 'effort' | 'complete' | 'blood' | 'color'>, override?: Draft) => Promise<void>
  addWater: () => void
  toggleFactor: (f: string) => void
  toggleMission: (id: string) => void
  toggleSymptom: (s: string) => void
}

const Ctx = createContext<AppCtx | null>(null)
export const useApp = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp di luar AppProvider')
  return c
}

export const setBadge = (n: number) => {
  try {
    const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> }
    if (n) void nav.setAppBadge?.(n)
    else void nav.clearAppBadge?.()
  } catch {
    /* tidak didukung */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const logsQ = useLiveQuery(() => db.logs.orderBy('startedAt').filter(l => !l.deleted).toArray(), [])
  const daysQ = useLiveQuery(async () => new Map((await db.days.toArray()).map(d => [d.date, d])), [])
  const kvQ = useLiveQuery(async () => new Map((await db.kv.toArray()).map(k => [k.key, k.value])), [])
  const ready = !!(logsQ && daysQ && kvQ)
  const logs = useMemo(() => logsQ ?? [], [logsQ])
  const days = useMemo(() => daysQ ?? new Map<string, Day>(), [daysQ])
  const kv = kvQ ?? new Map<string, unknown>()

  const settings = { ...DEFAULT_SETTINGS, ...((kv.get('settings') as Partial<Settings>) ?? {}) }
  const outfit = (kv.get('outfit') as Outfit) ?? DEFAULT_OUTFIT
  const jimat = (kv.get('jimat') as string[]) ?? []
  const session = (kv.get('session') as { startedAt: number } | null) ?? null
  const seen = kv.get('seenBadges') as string[] | undefined

  const tk = dayKey()
  const today = days.get(tk) ?? emptyDay(tk)
  const todayLogs = useMemo(() => byDay(logs).get(tk) ?? [], [logs, tk])

  const xp = useMemo(() => totalXp(logs, days), [logs, days])
  const lvl = levelOf(xp)
  const farts = useMemo(() => [...days.values()].reduce((s, d) => s + (d.farts ?? 0), 0), [days])
  const bctx: BadgeCtx = { logs, days, level: lvl.level, farts }
  const earnedIds = useMemo(() => earned(bctx), [logs, days, lvl.level, farts]) // eslint-disable-line react-hooks/exhaustive-deps
  const activeJimat = jimat.filter(j => earnedIds.includes(j))
  const rh = rhythm(logs, activeJimat.includes('ritme') ? 2 : 1)
  const score = gutScore(logs)

  // sinkronkan pengaturan ke modul suara/getar/tema
  useEffect(() => setSoundEnabled(settings.sound), [settings.sound])
  useEffect(() => setHapticEnabled(settings.haptic), [settings.haptic])
  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'auto') delete root.dataset.theme
    else root.dataset.theme = settings.theme
  }, [settings.theme])

  const play = useCallback((n: SfxName) => {
    ;(SFX[n] as () => void)()
  }, [])
  const babble = useCallback((t: string) => SFX.babble(t), [])
  const buzz = useCallback((k: 'light' | 'medium' | 'heavy' = 'light') => haptic(k), [])

  const [toastText, setToastText] = useState<string | null>(null)
  const tRef = useRef<number>()
  const toast = useCallback((t: string) => {
    setToastText(t)
    window.clearTimeout(tRef.current)
    tRef.current = window.setTimeout(() => setToastText(null), 2600)
  }, [])

  const confetti = useCallback(() => confettiBurst(activeJimat.includes('serat') ? 'leaf' : 'normal'), [activeJimat.join()]) // eslint-disable-line react-hooks/exhaustive-deps

  const [sheet, setSheet] = useState<SheetName>(null)
  const [draftState, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [badgeView, setBadgeView] = useState<string | null>(null)
  const openSheet = useCallback((s: SheetName) => setSheet(s), [])
  const showBadge = (id: string) => {
    setBadgeView(id)
    setSheet('badge')
  }

  const setSetting = <K extends keyof Settings>(k: K, v: Settings[K]) => void setKV('settings', { ...settings, [k]: v })
  const setOutfit = (o: Outfit) => void setKV('outfit', o)
  const toggleJimat = (id: string) => {
    if (jimat.includes(id)) {
      void setKV('jimat', jimat.filter(j => j !== id))
      return true
    }
    const slots = jimatSlots(lvl.level)
    if (activeJimat.length >= slots) return false
    void setKV('jimat', [...activeJimat, id])
    return true
  }

  /* ---------- lencana baru di luar alur simpan (air, kentut, level) ---------- */
  useEffect(() => {
    if (!ready || seen === undefined || sheet === 'done') return
    const fresh = earnedIds.filter(id => !seen.includes(id))
    if (!fresh.length) return
    void setKV('seenBadges', [...seen, ...fresh])
    const b = badgeById(fresh[0])!
    SFX.fanfare()
    haptic('heavy')
    toast(`Lencana baru: ${b.icon} ${b.name}! Jimat terbuka`)
  }, [ready, earnedIds.join(), seen?.length, sheet]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- sesi setor ---------- */
  const startSession = async () => {
    await setKV('session', { startedAt: Date.now() })
    setBadge(1)
    SFX.plop()
    haptic('medium')
    setSheet('session')
  }
  const finishSession = async () => {
    if (!session) return
    const now = Date.now()
    setDraft({ startedAt: session.startedAt, endedAt: now, durationSec: Math.round((now - session.startedAt) / 1000), source: 'timer' })
    await setKV('session', null)
    setBadge(0)
    setSheet('log')
  }
  const cancelSession = async () => {
    await setKV('session', null)
    setBadge(0)
    await updateDay(dayKey(), d => {
      d.farts = (d.farts ?? 0) + 1
      if (activeJimat.includes('angin')) d.bonusXp = (d.bonusXp ?? 0) + 2
    })
    SFX.fart('long')
    haptic('medium')
    setSheet(null)
  }

  // kalau app dibuka lagi saat sesi masih terbuka: lanjutkan, atau tanya kalau sudah lama
  const sessionAt = session?.startedAt
  useEffect(() => {
    if (!ready) return
    const check = () => {
      if (document.visibilityState !== 'visible' || !sessionAt) return
      const min = (Date.now() - sessionAt) / 60000
      setSheet(s => (s === 'log' || s === 'done' ? s : min > 25 ? 'return' : 'session'))
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [ready, sessionAt])

  const commitLog: AppCtx['commitLog'] = async (extra, override) => {
    const draft = override ?? draftState
    if (!draft) return
    const before = lvl.level
    const { xp: gained, bonus } = xpForLog({ ...draft, bristol: extra.bristol }, activeJimat, today.water)
    const log = await saveLog({ ...draft, ...extra, xp: gained })
    const allLogs = [...logs, log]
    const after = levelOf(totalXp(allLogs, days)).level
    const nowEarned = earned({ logs: allLogs, days, level: after, farts })
    const newBadges = nowEarned.filter(id => !(seen ?? []).includes(id))
    if (newBadges.length) await setKV('seenBadges', [...(seen ?? []), ...newBadges])
    setSaved({ log, xp: gained, bonus, newBadges, levelUp: after > before ? after : null, rhythm: rhythm(allLogs, activeJimat.includes('ritme') ? 2 : 1).days })
    setDraft(null)
    setSheet('done')
    activeJimat.includes('perdana') ? SFX.plung() : SFX.plop()
    window.setTimeout(SFX.flush, 250)
    window.setTimeout(activeJimat.includes('sultan') ? SFX.fanfare : SFX.yay, 1100)
    if (after > before) window.setTimeout(SFX.levelUp, 1900)
    haptic('heavy')
    window.setTimeout(confetti, 350)
  }

  /* ---------- catatan harian ---------- */
  const addWater = () => {
    if (today.water >= 12) return
    void updateDay(tk, d => {
      d.water += 1
    })
    SFX.glug()
    haptic()
    if (today.water + 1 === 8) {
      window.setTimeout(SFX.ding, 200)
      toast('Target 8 gelas tercapai! +5 XP')
    }
  }
  const toggleFactor = (f: string) => {
    void updateDay(tk, d => {
      d.factors = d.factors.includes(f) ? d.factors.filter(x => x !== f) : [...d.factors, f]
    })
    SFX.tap()
    haptic()
  }
  const toggleMission = (id: string) => {
    const on = !today.missions.includes(id)
    void updateDay(tk, d => {
      d.missions = on ? [...d.missions, id] : d.missions.filter(x => x !== id)
    })
    on ? SFX.coin() : SFX.tap()
    haptic()
  }
  const toggleSymptom = (s: string) => {
    void updateDay(tk, d => {
      if (s === '') d.symptoms = []
      else d.symptoms = d.symptoms.includes(s) ? d.symptoms.filter(x => x !== s) : [...d.symptoms, s]
    })
    SFX.tap()
    haptic()
  }

  const value: AppCtx = {
    ready,
    logs,
    days,
    today,
    todayLogs,
    settings,
    setSetting,
    outfit,
    setOutfit,
    jimat: activeJimat,
    toggleJimat,
    earnedIds,
    xp,
    lvl,
    rh,
    score,
    session,
    play,
    babble,
    buzz,
    toast,
    toastText,
    confetti,
    sheet,
    openSheet,
    draft: draftState,
    setDraft,
    saved,
    badgeView,
    showBadge,
    startSession,
    finishSession,
    cancelSession,
    commitLog,
    addWater,
    toggleFactor,
    toggleMission,
    toggleSymptom,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export { BADGES }
