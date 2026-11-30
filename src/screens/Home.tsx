import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { Cici, type Mood } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { ToiletIcon } from '../components/icons'
import { FACTS, LONG_PRESS_LINES, STREAK_BROKEN, TAP_LINES, greeting, pick } from '../lib/lines'
import { addDays, ago, byDay, dominantZone, fmtClock, stats } from '../lib/analysis'
import { FACTORS } from '../lib/analysis'
import { dayKey, getKV, setKV } from '../lib/db'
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
  const night = new Date().getHours() < 4 && a.jimat.includes('kalong')
  const baseMood: Mood = a.rh.broken ? 'sad' : night ? 'sleepy' : 'happy'
  const [mood, setMood] = useState<Mood>(baseMood)
  const [line, setLine] = useState(() => greeting())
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
    if (a.jimat.includes('angin')) {
      const k = pick(['short', 'long', 'squeak', 'triple'] as const)
      react(pick(['ew', 'strain', 'wink'] as Mood[]), pick(['Prettt! Maaf, Kak. Terompet Angin aktif.', 'Itu bukan Cici. Itu... angin lalu.', 'Brrrt! Simfoni nomor 5 dalam usus mayor.']), () => SFX.fart(k))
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
    const t = Date.now()
    a.setDraft({ startedAt: t - 7 * 60000, endedAt: t, durationSec: null, source: 'quick' })
    a.openSheet('log')
    SFX.whoosh()
  }

  return (
    <>
      <div className="hero">
        <Cici mood={mood} outfit={a.outfit} track bump={bump} aura={a.jimat.includes('pisang')} onTap={onTap} onLongPress={onLong} className="hero-cici" label="Cici. Ketuk untuk menyapa, tahan untuk menggelitik" />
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

      <button className="bigbtn" onClick={a.session ? () => a.openSheet('session') : a.startSession}>
        <ToiletIcon size={30} />
        {a.session ? `Lanjut setor · ${fmtClock(sessionSec)}` : 'Mulai Setor'}
      </button>
      <div className="row2">
        <button className="ghostbtn" onClick={quick}>
          Barusan setor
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
