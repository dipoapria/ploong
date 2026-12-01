import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { Cici, auraOf, type Mood } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { ToiletIcon } from '../components/icons'
import { FACTS, FART_LINES, LONG_PRESS_LINES, STREAK_BROKEN, TAP_LINES, greeting, pick } from '../lib/lines'
import { FACTORS, addDays, ago, byDay, constipationTip, daysSince, dominantZone, fmtClock, startOfDay, stats } from '../lib/analysis'
import { dayKey, getKV, setKV } from '../lib/db'
import { MARK_NO_BAB } from '../state/app'
import { SFX } from '../lib/sound'

const REACTIONS: { mood: Mood; sfx: () => void }[] = [
  { mood: 'excited', sfx: SFX.giggle },
  { mood: 'love', sfx: SFX.kiss },
  { mood: 'wink', sfx: SFX.boing },
  { mood: 'shocked', sfx: SFX.shock },
  { mood: 'shy', sfx: SFX.giggle },
  { mood: 'dizzy', sfx: SFX.boing },
  { mood: 'ew', sfx: () => SFX.fart('short') },
]
const DAYN = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function Home() {
  const a = useApp()
  const night = new Date().getHours() < 4
  const ds = daysSince(a.rh.lastTs)
  const tip = ds == null ? null : constipationTip(ds)
  const baseMood: Mood = ds != null && ds >= 7 ? 'shocked' : a.rh.broken ? 'sad' : tip ? 'worried' : night ? 'sleepy' : 'happy'
  const [mood, setMood] = useState<Mood>(baseMood)
  const [line, setLine] = useState(() => a.season?.line ?? greeting())
  const [bump, setBump] = useState(0)
  const [factIdx, setFactIdx] = useState(() => Math.floor(Date.now() / 86_400_000) % FACTS.length)
  const back = useRef<number>()
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  // ritme putus → Cici sedih (sekali per kejadian, dengan trombon sedih)
  useEffect(() => {
    if (!a.ready || !a.rh.broken) return
    setMood('sad')
    setLine(pick(STREAK_BROKEN))
    void (async () => {
      const shown = await getKV<number | null>('sadFor', null)
      if (shown !== a.rh.lastTs) {
        await setKV('sadFor', a.rh.lastTs)
        window.setTimeout(SFX.sadTrombone, 600)
      }
    })()
  }, [a.ready, a.rh.broken, a.rh.lastTs])

  const react = (m: Mood, text: string, sfx: () => void) => {
    setMood(m)
    setLine(text)
    setBump(b => b + 1)
    sfx()
    window.setTimeout(() => a.babble(text), 250)
    a.buzz('medium')
    window.clearTimeout(back.current)
    back.current = window.setTimeout(() => setMood(baseMood), 2600)
  }
  const onTap = () => {
    const r = pick(REACTIONS)
    react(r.mood, pick(TAP_LINES), r.sfx)
  }
  const onLong = () => {
    if (Math.random() < 0.6) {
      const k = pick(['short', 'long', 'squeak', 'triple'] as const)
      react(pick(['ew', 'strain', 'wink'] as Mood[]), pick(FART_LINES), () => SFX.fart(k))
    } else react('shy', pick(LONG_PRESS_LINES), SFX.giggle)
  }

  const s = useMemo(() => stats(a.logs, a.days), [a.logs, a.days])
  const week = useMemo(() => {
    const bd = byDay(a.logs)
    return Array.from({ length: 7 }, (_, i) => {
      const ts = addDays(Date.now(), i - 6)
      const ls = bd.get(dayKey(ts)) ?? []
      return { name: DAYN[new Date(ts).getDay()], zone: dominantZone(ls), last: ls.length ? ls[ls.length - 1].bristol : null, n: ls.length, today: i === 6 }
    })
  }, [a.logs])

  const C = 314.16
  const sc = a.score.score
  const sessionSec = a.session ? (now - a.session.startedAt) / 1000 : 0

  const quick = () => {
    a.logPast()
    SFX.whoosh()
  }

  /* ---- Cici bertanya kalau ada hari yang kosong (mungkin lupa dicatat) ---- */
  const [skipped, setSkipped] = useState(() => {
    try {
      return localStorage.getItem('ploong-ask-skip') ?? ''
    } catch {
      return ''
    }
  })
  const ask = useMemo(() => {
    if (a.session || !a.logs.length) return null
    const today = startOfDay(Date.now())
    const yest = addDays(today, -1)
    const bd = byDay(a.logs)
    const answered = (k: string) => a.days.get(k)?.missions.includes(MARK_NO_BAB)
    const at = (dayTs: number) => {
      const [h, m] = (s.golden ?? '07.00').split('.').map(Number)
      return new Date(dayTs).setHours(h, m, 0, 0)
    }
    const yk = dayKey(yest)
    if (yest >= startOfDay(a.logs[0].startedAt) && !bd.has(yk) && !answered(yk) && skipped !== yk)
      return { key: yk, at: at(yest), q: 'Kak, kemarin setor nggak? Di Ploong belum ada catatannya.' }
    const tk = dayKey(today)
    if (new Date().getHours() >= 18 && !bd.has(tk) && !answered(tk) && skipped !== tk)
      return { key: tk, at: Date.now(), q: 'Hari ini udah setor belum, Kak? Kalau udah tapi lupa nyatet, catat sekarang aja.' }
    return null
  }, [a.session, a.logs, a.days, s.golden, skipped])
  const skipAsk = (k: string) => {
    setSkipped(k)
    try {
      localStorage.setItem('ploong-ask-skip', k)
    } catch {
      /* abaikan */
    }
  }

  return (
    <>
      <div className="hero">
        <Cici mood={mood} outfit={a.outfitView} track bump={bump} aura={auraOf(a.style.aura)} onTap={onTap} onLongPress={onLong} className="hero-cici" label="Cici. Ketuk untuk menyapa, tahan untuk menggelitik" />
        <Bubble text={line} />
      </div>

      <div className="card scorecard">
        <div className="ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--pink-l)" strokeWidth="13" />
            <circle cx="60" cy="60" r="50" fill="none" stroke={sc == null ? 'var(--line)' : sc >= 70 ? 'var(--pink)' : sc >= 50 ? 'var(--butter-d)' : 'var(--danger)'} strokeWidth="13" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (sc ?? 0) / 100)} />
          </svg>
          <div className="val">
            <div>
              <b>{sc ?? '–'}</b>
              <span>Skor Usus</span>
            </div>
          </div>
        </div>
        <div className="scoretxt">
          <h2>{a.score.label}</h2>
          <p>{sc == null ? 'Catat setoran pertama, nanti Cici hitung skornya.' : 'Dari bentuk, keteraturan, ngeden, dan durasi 7 hari terakhir.'}</p>
          <div className="chips">
            {a.rh.broken ? <span className="chip danger">Ritme putus ({a.rh.prev} hari)</span> : <span className="chip pink">Ritme {a.rh.days} hari</span>}
            <span className="chip">{a.rh.lastTs ? `Terakhir: ${ago(a.rh.lastTs, now)}` : 'Belum pernah setor'}</span>
          </div>
        </div>
      </div>

      {ask && (
        <div className="card askcard">
          <p>
            <b>Cici nanya:</b> {ask.q}
          </p>
          <div className="askbtns">
            <button
              className="bigbtn small"
              onClick={() => {
                a.logPast(ask.at)
                SFX.whoosh()
              }}
            >
              Udah, catat
            </button>
            <button
              className="ghostbtn"
              onClick={() => {
                a.setNoBab(ask.key, true)
                react('worried', 'Oke, Cici catat: nggak BAB. Minum air hangat & makan pepaya ya, Kak. Jangan dipaksa ngeden.', SFX.pop)
              }}
            >
              Nggak BAB
            </button>
          </div>
          <button className="linkbtn" onClick={() => skipAsk(ask.key)}>
            Nanti aja
          </button>
        </div>
      )}

      {a.season && <div className="season">🎉 Cici pakai baju {a.season.name}! Matikan di Aku → Pengaturan kalau tidak mau.</div>}

      {tip && ds != null && (
        <div className={`card constip ${tip.level}`}>
          <div className="cday">
            <b>{ds}</b>
            <span>hari belum setor</span>
          </div>
          <p>{tip.text}</p>
        </div>
      )}

      <button className="bigbtn startbtn" onClick={a.session ? () => a.openSheet('session') : a.startSession}>
        <ToiletIcon size={30} />
        {a.session ? `Lanjut setor · ${fmtClock(sessionSec)}` : 'Mulai Setor'}
      </button>
      <div className="row2">
        <button className="ghostbtn" onClick={quick}>
          Lupa catat? 📝
        </button>
        <button
          className="ghostbtn"
          onClick={() => {
            const t = s.golden
              ? `Jam emasmu sekitar ${s.golden}. Itu saat usus paling semangat, biasanya ±30 menit setelah makan. Datang tepat waktu, nggak perlu ngeden.`
              : 'Jam emas = jam ususmu paling aktif. Cici butuh minimal 5 setoran buat menebaknya. Rajin catat ya, Kak!'
            react('proud', t, SFX.sparkle)
          }}
        >
          {s.golden ? `Jam emas ${s.golden}` : 'Jam emas: ?'}
        </button>
      </div>

      <div className="card">
        <h3>
          7 hari terakhir <span className="sub">angka = tipe Bristol</span>
        </h3>
        <div className="week">
          {week.map((w, i) => (
            <div className="day" key={i}>
              <div className={`dot ${w.zone} ${w.today ? 'today' : ''}`}>
                {w.last ?? '·'}
                {w.n > 1 && <i className="multi">{w.n}</i>}
              </div>
              {w.today ? 'Hari ini' : w.name}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>
          Catatan hari ini <span className="sub">buat cari pemicu</span>
        </h3>
        <div className="water">
          <div className="glasses" aria-label={`${a.today.water} dari 8 gelas air`}>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className={`glass ${i < a.today.water ? 'full' : ''}`} />
            ))}
            <span className="wcount">{a.today.water}/8</span>
          </div>
          <button className="plus" onClick={a.addWater} aria-label="Tambah segelas air">
            +
          </button>
        </div>
        <div className="toggles">
          {FACTORS.map(f => (
            <button key={f} className="tog" aria-pressed={a.today.factors.includes(f)} onClick={() => a.toggleFactor(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <button
        className="fact"
        onClick={() => {
          setFactIdx(i => (i + 1) % FACTS.length)
          SFX.pop()
        }}
      >
        <span className="tag">Fakta Ploong · ketuk untuk lanjut</span>
        <p>{FACTS[factIdx]}</p>
      </button>
    </>
  )
}
