import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici, type Mood } from '../cici/Cici'
import { CANCEL_LINES, NUDGE, SESSION_LINES, pick } from '../lib/lines'
import { fmtClock } from '../lib/analysis'
import { SFX } from '../lib/sound'
import { ToiletIcon } from '../components/icons'

export function SessionSheet() {
  const a = useApp()
  const open = a.sheet === 'session' && !!a.session
  const [now, setNow] = useState(Date.now())
  const [nudge, setNudge] = useState<string | null>(null)
  const [bump, setBump] = useState(0)
  const [tapMood, setTapMood] = useState<Mood | null>(null)
  const fired = useRef<Record<string, boolean>>({})
  const startedAt = a.session?.startedAt

  useEffect(() => {
    fired.current = {}
  }, [startedAt])
  useEffect(() => {
    if (!open) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [open])

  const s = startedAt ? Math.max(0, (now - startedAt) / 1000) : 0
  const phase = s < 300 ? 'safe' : s < 600 ? 'long' : 'tooLong'
  const line = useMemo(() => pick(SESSION_LINES[phase]), [phase])

  // colekan menit ke-5 & ke-10 (saat app terbuka; versi push saat app ditutup menyusul bersama Supabase)
  useEffect(() => {
    if (!open || !a.settings.nudges) return
    const fire = (key: string, at: number, text: string) => {
      if (s >= at && s - at < 30 && !fired.current[key]) {
        fired.current[key] = true
        setNudge(text)
        SFX.ding()
        a.buzz('heavy')
        window.setTimeout(() => setNudge(null), 5000)
      }
    }
    fire('five', 300, NUDGE.five)
    fire('ten', 600, NUDGE.ten)
  }, [Math.floor(s), open]) // eslint-disable-line react-hooks/exhaustive-deps

  const kilat = a.jimat.includes('kilat')
  const zen = a.jimat.includes('zen')
  const C = 666
  const col = phase === 'safe' ? 'var(--mint-d)' : phase === 'long' ? 'var(--butter-d)' : 'var(--danger)'
  const bg = phase === 'safe' ? 'var(--mint)' : phase === 'long' ? 'var(--butter)' : 'var(--danger-l)'
  const mood: Mood = tapMood ?? (phase === 'safe' ? 'happy' : phase === 'long' ? 'worried' : 'shocked')

  return (
    <Sheet open={open} full label="Sedang setor">
      <AnimatePresence>
        {nudge && (
          <motion.button className="notif" initial={{ y: -120 }} animate={{ y: 0 }} exit={{ y: -120 }} transition={{ type: 'spring', damping: 18, stiffness: 260 }} onClick={() => setNudge(null)}>
            <span className="appic">
              <ToiletIcon size={24} />
            </span>
            <span>
              <span className="meta">
                <span>PLOONG</span>
                <span>sekarang</span>
              </span>
              <span className="ntext">{nudge}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
      <div className="session">
        <div className="sess-top">
          <span className="tag">Sedang setor</span>
          <button
            className="linkbtn"
            onClick={() => {
              SFX.whooshDown()
              a.openSheet(null)
            }}
          >
            Kecilkan
          </button>
        </div>
        <div className="timerwrap">
          <svg className={`tr ${kilat ? 'kilat' : ''}`} viewBox="0 0 236 236">
            <circle cx="118" cy="118" r="106" fill="none" stroke="var(--line)" strokeWidth="14" />
            <circle cx="118" cy="118" r="106" fill="none" stroke={col} strokeWidth="14" strokeLinecap="round" strokeDasharray={kilat ? '22 10' : C} strokeDashoffset={kilat ? 0 : C * (1 - Math.min(s / 600, 1))} style={{ transition: 'stroke .4s, stroke-dashoffset .3s linear' }} />
          </svg>
          {zen && <div className="zen" aria-hidden="true" />}
          <Cici
            mood={mood}
            outfit={a.outfit}
            bump={bump}
            track
            className="sess-cici"
            onTap={() => {
              setTapMood('strain')
              setBump(b => b + 1)
              SFX.strain()
              a.buzz('medium')
              window.setTimeout(() => setTapMood(null), 1600)
            }}
          />
          <div className="t">{fmtClock(s)}</div>
        </div>
        <span className="phase" style={{ background: bg, color: col }}>
          {phase === 'safe' ? 'Zona aman' : phase === 'long' ? 'Mulai lama' : 'Kelamaan!'}
        </span>
        {zen && <p className="zen-txt">Tarik napas 4 detik… embuskan 6 detik. Jangan ngeden sambil menahan napas.</p>}
        <p className="sessmsg">{line}</p>
        <div className="scrollhint">
          <div className="ph" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p>
            Mau scroll sosmed? Silakan, timer tetap jalan walau Ploong ditutup. Saat Kakak balik, Cici langsung tanya hasilnya.
          </p>
        </div>
        <button className="bigbtn" onClick={() => void a.finishSession()}>
          Selesai, Ploong!
        </button>
        <button
          className="linkbtn"
          onClick={() => {
            void a.cancelSession()
            a.toast(pick(CANCEL_LINES))
          }}
        >
          Batal, cuma kentut
        </button>
      </div>
    </Sheet>
  )
}
