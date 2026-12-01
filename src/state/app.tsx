import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, dayKey, emptyDay, saveLog, setKV, updateDay, type Day, type Log } from '../lib/db'
import { SFX, setBabbleMode, setSoundEnabled, type BabbleMode, type SfxName } from '../lib/sound'
import { haptic, setHapticEnabled } from '../lib/haptics'
import { byDay, gutScore, levelOf, rhythm, totalXp, xpForLog, type Rhythm } from '../lib/analysis'
import { badgeById, earned, type Ctx as BadgeCtx } from '../lib/badges'
import { DEFAULT_STYLE, THEMES, THEME_KEYS, type StyleCat } from '../lib/style'
import { currentSeason, type Season } from '../lib/seasons'
import { cloudSession, initSync, requestSync } from '../lib/sync'
import { DEFAULT_OUTFIT, type Outfit } from '../cici/Cici'
import { confettiBurst, type ConfettiKind } from '../components/confetti'

export interface Settings {
  sound: boolean
  haptic: boolean
  theme: 'auto' | 'light' | 'dark'
  nudges: boolean
  golden: boolean
  seasonal: boolean
  babble: BabbleMode
  /** YYYY-MM-DD, diisi Kakak sendiri di Pengaturan (tidak disimpan di kode) */
  birthday: string
}
const DEFAULT_SETTINGS: Settings = { sound: true, haptic: true, theme: 'auto', nudges: true, golden: true, seasonal: true, babble: 'panjang', birthday: '' }

/** Setelah berapa menit sesi terbuka dianggap "kelupaan". */
export const FORGOT_MIN = 20

export type SheetName = 'session' | 'log' | 'done' | 'return' | 'report' | 'wardrobe' | 'badge' | 'account' | 'tema' | 'day' | null

/** Penanda di day.missions: Kakak menjawab "hari itu memang tidak BAB" (bukan lupa catat). */
export const MARK_NO_BAB = 'tanya:belum'

export interface Draft {
  startedAt: number
  endedAt: number
  durationSec: number | null
  source: Log['source']
  /** kalau diisi: mengubah catatan lama, bukan membuat baru */
  editId?: string
  prefill?: Partial<Log>
}
export interface Saved {
  log: Log
  xp: number
  bonus: string[]
  gap: number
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
  /** baju yang disimpan Kakak */
  outfit: Outfit
  /** baju yang sedang tampil (bisa tertimpa baju musiman) */
  outfitView: Outfit
  season: Season | null
  setOutfit: (o: Outfit) => void
  style: Record<StyleCat, string>
  setStyle: (cat: StyleCat, id: string) => void
  unlockedStyles: string[]
  /** bingkai yang sedang dipratinjau (5 detik) */
  framePreview: string | null
  previewFrame: (id: string) => void
  earnedIds: string[]
  xp: number
  lvl: ReturnType<typeof levelOf>
  rh: Rhythm
  score: ReturnType<typeof gutScore>
  session: { startedAt: number } | null
  play: (n: SfxName) => void
  babble: (t: string) => void
  buzz: (k?: 'light' | 'medium' | 'heavy') => void
  toast: (t: string) => void
  toastText: string | null
  confetti: (k?: ConfettiKind) => void
  sheet: SheetName
  openSheet: (s: SheetName) => void
  draft: Draft | null
  setDraft: (d: Draft | null) => void
  saved: Saved | null
  badgeView: string | null
  showBadge: (id: string) => void
  /** awal hari (ms) yang sedang dibuka dari kalender */
  dayView: number | null
  openDay: (ts: number) => void
  /** buka lembar catat untuk setoran yang sudah lewat; `at` = perkiraan jam selesai */
  logPast: (at?: number) => void
  editLog: (l: Log) => void
  saveEdit: (id: string, changes: Partial<Log>) => Promise<void>
  removeLog: (id: string) => Promise<void>
  setNoBab: (date: string, on: boolean) => void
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

const perayaanKind = (id: string): ConfettiKind =>
  ({ 'perayaan-sayur': 'sayur', 'perayaan-kembangapi': 'kembangapi', 'perayaan-pelangi': 'pelangi', 'perayaan-bendungan': 'bendungan' })[id] as ConfettiKind ?? 'normal'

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
  const savedStyle = { ...DEFAULT_STYLE, ...((kv.get('style') as Partial<Record<StyleCat, string>>) ?? {}) }
  const session = (kv.get('session') as { startedAt: number } | null) ?? null
  const seen = kv.get('seenBadges') as string[] | undefined

  const tk = dayKey()
  const today = days.get(tk) ?? emptyDay(tk)
  const todayLogs = useMemo(() => byDay(logs).get(tk) ?? [], [logs, tk])

  const xp = useMemo(() => totalXp(logs, days), [logs, days])
  const lvl = levelOf(xp)
  const farts = useMemo(() => [...days.values()].reduce((s, d) => s + (d.farts ?? 0), 0), [days])
  const bctx: BadgeCtx = { logs, days, level: lvl.level, farts, birthday: settings.birthday }
  const earnedIds = useMemo(() => earned(bctx), [logs, days, lvl.level, farts, settings.birthday]) // eslint-disable-line react-hooks/exhaustive-deps
  const unlockedStyles = useMemo(() => earnedIds.map(id => badgeById(id)!.style), [earnedIds])
  // hanya bingkai yang butuh lencana; bingkai yang belum terbuka kembali ke Polos
  const style = { ...savedStyle, bingkai: savedStyle.bingkai === DEFAULT_STYLE.bingkai || unlockedStyles.includes(savedStyle.bingkai) ? savedStyle.bingkai : DEFAULT_STYLE.bingkai }
  const [framePreview, setFramePreview] = useState<string | null>(null)
  const pvRef = useRef<number>()
  const previewFrame = (id: string) => {
    setFramePreview(id)
    window.clearTimeout(pvRef.current)
    pvRef.current = window.setTimeout(() => setFramePreview(null), 5000)
  }
  const rh = rhythm(logs)
  const score = gutScore(logs)
  const season = settings.seasonal ? currentSeason(new Date(), settings.birthday) : null
  const outfitView = season ? { ...outfit, ...season.outfit } : outfit

  useEffect(() => void initSync(), [])

  // sinkronkan pengaturan ke modul suara/getar/tema
  useEffect(() => setSoundEnabled(settings.sound), [settings.sound])
  useEffect(() => setHapticEnabled(settings.haptic), [settings.haptic])
  useEffect(() => setBabbleMode(settings.babble), [settings.babble])
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const t = THEMES[style.tema]
      const sysDark = matchMedia('(prefers-color-scheme: dark)').matches
      const dark = t?.forceDark || settings.theme === 'dark' || (settings.theme === 'auto' && sysDark)
      if (t?.forceDark) root.dataset.theme = 'dark'
      else if (settings.theme === 'auto') delete root.dataset.theme
      else root.dataset.theme = settings.theme
      THEME_KEYS.forEach(k => root.style.removeProperty(k))
      if (t) Object.entries(dark ? t.dark : t.light).forEach(([k, v]) => root.style.setProperty(k, v))
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim()
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', bg))
    }
    apply()
    const mq = matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.theme, style.tema])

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
    tRef.current = window.setTimeout(() => setToastText(null), 2800)
  }, [])

  const confetti = useCallback((k?: ConfettiKind) => confettiBurst(k ?? perayaanKind(style.perayaan)), [style.perayaan])

  const [sheet, setSheet] = useState<SheetName>(null)
  const [draftState, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [badgeView, setBadgeView] = useState<string | null>(null)
  const [dayView, setDayView] = useState<number | null>(null)
  const openDay = (ts: number) => {
    setDayView(ts)
    setSheet('day')
  }
  const logPast = (at?: number) => {
    const t = Math.min(at ?? Date.now(), Date.now())
    setDraft({ startedAt: t - 7 * 60000, endedAt: t, durationSec: null, source: 'quick' })
    setSheet('log')
  }
  const editLog = (l: Log) => {
    setDraft({ startedAt: l.startedAt, endedAt: l.endedAt, durationSec: l.durationSec, source: l.source, editId: l.id, prefill: l })
    setSheet('log')
  }
  const saveEdit = async (id: string, changes: Partial<Log>) => {
    await db.logs.update(id, { ...changes, updatedAt: Date.now(), dirty: 1 })
    requestSync(800)
    setDraft(null)
    setSheet(null)
    SFX.plop()
    haptic('medium')
    toast('Catatan setoran diperbarui')
  }
  const removeLog = async (id: string) => {
    await db.logs.update(id, { deleted: 1, dirty: 1, updatedAt: Date.now() })
    requestSync(800)
    SFX.flush()
    toast('Setoran dihapus')
  }
  const setNoBab = (date: string, on: boolean) => {
    void updateDay(date, d => {
      d.missions = on ? [...d.missions.filter(m => m !== MARK_NO_BAB), MARK_NO_BAB] : d.missions.filter(m => m !== MARK_NO_BAB)
    }).then(() => requestSync())
    SFX.tap()
    haptic()
  }
  const openSheet = useCallback((s: SheetName) => setSheet(s), [])
  const showBadge = (id: string) => {
    setBadgeView(id)
    setSheet('badge')
  }

  const kvSet = async (k: string, v: unknown) => {
    await setKV(k, v)
    requestSync()
  }
  const setSetting = <K extends keyof Settings>(k: K, v: Settings[K]) => void kvSet('settings', { ...settings, [k]: v })
  const setOutfit = (o: Outfit) => void kvSet('outfit', o)
  const setStyle = (cat: StyleCat, id: string) => void kvSet('style', { ...style, [cat]: id })

  /* ---------- lencana baru di luar alur simpan (air, kentut, level) ---------- */
  useEffect(() => {
    if (!ready || seen === undefined || sheet === 'done') return
    const fresh = earnedIds.filter(id => !seen.includes(id))
    if (!fresh.length) return
    void kvSet('seenBadges', [...seen, ...fresh])
    const b = badgeById(fresh[0])!
    SFX.fanfare()
    haptic('heavy')
    toast(`${b.secret ? 'Lencana rahasia' : 'Lencana baru'}: ${b.icon} ${b.name}! Bingkai baru terbuka`)
  }, [ready, earnedIds.join(), seen?.length, sheet]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- sesi setor ---------- */
  const startSession = async () => {
    const t = Date.now()
    await setKV('session', { startedAt: t })
    void cloudSession(t)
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
    void cloudSession(null)
    setBadge(0)
    setSheet('log')
  }
  const cancelSession = async () => {
    await setKV('session', null)
    void cloudSession(null)
    setBadge(0)
    await updateDay(dayKey(), d => {
      d.farts = (d.farts ?? 0) + 1
    })
    requestSync()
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
      setSheet(s => (s === 'log' || s === 'done' ? s : min > FORGOT_MIN ? 'return' : 'session'))
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [ready, sessionAt])

  const commitLog: AppCtx['commitLog'] = async (extra, override) => {
    const draft = override ?? draftState
    if (!draft) return
    const before = lvl.level
    const prev = logs.filter(l => l.startedAt < draft.startedAt).pop()
    const { xp: gained, bonus, gap } = xpForLog({ ...draft, bristol: extra.bristol }, prev?.startedAt ?? null)
    const log = await saveLog({ ...draft, ...extra, xp: gained })
    // ternyata hari itu ada setoran: hapus tanda "tidak BAB" kalau pernah dijawab
    const lk = dayKey(log.startedAt)
    if (days.get(lk)?.missions.includes(MARK_NO_BAB)) await updateDay(lk, d => void (d.missions = d.missions.filter(m => m !== MARK_NO_BAB)))
    requestSync(800)
    const allLogs = [...logs, log].sort((a, b) => a.startedAt - b.startedAt)
    const after = levelOf(totalXp(allLogs, days)).level
    const nowEarned = earned({ logs: allLogs, days, level: after, farts, birthday: settings.birthday })
    const newBadges = nowEarned.filter(id => !(seen ?? []).includes(id))
    if (newBadges.length) await kvSet('seenBadges', [...(seen ?? []), ...newBadges])
    setSaved({ log, xp: gained, bonus, gap, newBadges, levelUp: after > before ? after : null, rhythm: rhythm(allLogs).days })
    setDraft(null)
    setSheet('done')
    SFX.plung()
    window.setTimeout(SFX.flush, 250)
    const kind = gap >= 4 ? 'bendungan' : perayaanKind(style.perayaan)
    window.setTimeout(kind === 'kembangapi' ? SFX.fanfare : SFX.yay, 1100)
    if (kind === 'pelangi') window.setTimeout(() => SFX.fart('triple'), 400)
    if (after > before) window.setTimeout(SFX.levelUp, 1900)
    haptic('heavy')
    window.setTimeout(() => confettiBurst(kind), 350)
  }

  /* ---------- catatan harian ---------- */
  const day = (fn: (d: Day) => void) => {
    void updateDay(tk, fn).then(() => requestSync())
  }
  const addWater = () => {
    if (today.water >= 12) return
    day(d => {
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
    day(d => {
      d.factors = d.factors.includes(f) ? d.factors.filter(x => x !== f) : [...d.factors, f]
    })
    SFX.tap()
    haptic()
  }
  const toggleMission = (id: string) => {
    const on = !today.missions.includes(id)
    day(d => {
      d.missions = on ? [...d.missions, id] : d.missions.filter(x => x !== id)
    })
    on ? SFX.coin() : SFX.tap()
    haptic()
  }
  const toggleSymptom = (s: string) => {
    day(d => {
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
    outfitView,
    season,
    setOutfit,
    style,
    setStyle,
    unlockedStyles,
    framePreview,
    previewFrame,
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
    dayView,
    openDay,
    logPast,
    editLog,
    saveEdit,
    removeLog,
    setNoBab,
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
