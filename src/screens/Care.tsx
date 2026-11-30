import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { MISSIONS, ago, daysWithoutBlood, fmtDate, missionDone } from '../lib/analysis'
import { CheckIcon } from '../components/icons'
import { SFX } from '../lib/sound'

const SYMPTOMS = ['Nyeri', 'Gatal', 'Perih/panas', 'Benjolan keluar', 'Darah segar']

function SquatArt() {
  return (
    <svg viewBox="0 0 140 120" aria-label="Posisi jongkok di toilet jongkok">
      <rect x="22" y="100" width="96" height="10" rx="5" fill="var(--surface-2)" stroke="var(--muted)" strokeWidth="2.5" />
      <ellipse cx="70" cy="100" rx="22" ry="5" fill="var(--sweat)" opacity=".5" />
      <circle cx="58" cy="22" r="11" fill="var(--worm)" stroke="var(--worm-d)" strokeWidth="2.5" />
      <path d="M60 33 L54 72 L86 60 L84 98" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58 44 L80 54" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
      <path d="M54 72 L48 98" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 76 Q34 60 46 52" fill="none" stroke="var(--pink-d)" strokeWidth="2" strokeDasharray="3 3" />
      <text x="20" y="64" fontSize="10" fontWeight="800" fill="var(--pink-d)" fontFamily="Nunito, sans-serif">
        lurus
      </text>
    </svg>
  )
}

export function Care() {
  const a = useApp()
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [])
  const done = MISSIONS.filter(m => missionDone(m.id, a.today, a.todayLogs))
  const noBlood = daysWithoutBlood(a.logs, a.days, now)
  const bloodEvents = a.logs.filter(l => (l.blood ?? 0) > 0).slice(-6).reverse()

  const tapMission = (id: string, auto: boolean) => {
    if (!auto) return a.toggleMission(id)
    if (id === 'air') return a.addWater()
    if (id === 'serat') return a.toggleFactor('Sayur & buah')
    if (id === 'gerak') return a.toggleFactor('Olahraga')
    SFX.tap()
    a.toast('Misi ini tercentang otomatis dari catatan setor')
  }

  const prev = useRef(done.length)
  useEffect(() => {
    const was = prev.current
    prev.current = done.length
    if (done.length === MISSIONS.length && was < MISSIONS.length) {
      SFX.levelUp()
      a.confetti()
      a.toast('Semua misi beres! Ambeienmu sujud syukur')
    }
  }, [done.length]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <h2 className="title">Pojok Rawat</h2>
      <p className="muted subtitle">Khusus ambeien & sembelit, versi toilet jongkok.</p>
      <div className="carehero">
        <div className="big">
          <b>{noBlood}</b>
          <span>hari tanpa darah</span>
        </div>
        <div className="big">
          <b>{a.rh.lastTs ? ago(a.rh.lastTs, now).replace(' lalu', '') : '–'}</b>
          <span>sejak setor terakhir</span>
        </div>
      </div>

      <div className="card">
        <h3>
          Misi harian{' '}
          <span className="sub">
            {done.length}/{MISSIONS.length} · +5 XP per misi
          </span>
        </h3>
        <div className="bar">
          <i style={{ width: `${(done.length / MISSIONS.length) * 100}%` }} />
        </div>
        {MISSIONS.map(m => {
          const on = missionDone(m.id, a.today, a.todayLogs)
          return (
            <button key={m.id} className="mission" aria-pressed={on} onClick={() => tapMission(m.id, m.auto)}>
              <span className="box">
                <CheckIcon />
              </span>
              <span>
                <span className="mt">{m.name}</span>
                <small>{m.hint}</small>
              </span>
              <span className="x">{m.id === 'air' ? `${a.today.water}/8` : '+5'}</span>
            </button>
          )
        })}
      </div>

      <div className="card">
        <h3>Keluhan ambeien hari ini</h3>
        <div className="toggles">
          <button className="tog" aria-pressed={a.today.symptoms.length === 0} onClick={() => a.toggleSymptom('')}>
            Aman, tidak ada
          </button>
          {SYMPTOMS.map(s => (
            <button
              key={s}
              className="tog"
              aria-pressed={a.today.symptoms.includes(s)}
              onClick={() => {
                a.toggleSymptom(s)
                if (s === 'Darah segar' && !a.today.symptoms.includes(s)) {
                  SFX.uhoh()
                  a.toast('Dicatat. Hitungan hari tanpa darah diulang')
                }
              }}
            >
              {s}
            </button>
          ))}
        </div>
        {a.today.symptoms.length > 0 && <p className="muted small">Kalau sedang kambuh: rendam duduk air hangat 10–15 menit, 2–3× sehari, perbanyak air & serat, dan hindari ngeden.</p>}
      </div>

      {a.jimat.includes('bebasdarah') && (
        <div className="card">
          <h3>
            Riwayat pemulihan <span className="sub">Plester Ajaib</span>
          </h3>
          {bloodEvents.length ? (
            bloodEvents.map(l => (
              <p className="small" key={l.id}>
                {fmtDate(l.startedAt)}: darah {['', 'di tisu', 'di kloset', 'bercampur'][l.blood ?? 0]}, tipe {l.bristol}
                {(l.effort ?? 0) >= 4 ? ', ngeden berat' : ''}
              </p>
            ))
          ) : (
            <p className="small">Belum ada catatan darah sama sekali. Pertahankan!</p>
          )}
        </div>
      )}

      <div className="card posture">
        <SquatArt />
        <p>
          <b>Toilet jongkok itu posisi terbaik:</b> sudut anus jadi lurus, feses keluar tanpa ngeden. Tapi jongkok lama sambil main HP menekan pembuluh di anus, jadi <b>maksimal 10 menit</b>. Embuskan napas
          saat mengejan, jangan ditahan.
        </p>
      </div>

      <div className="card">
        <h3>Kebiasaan ramah ambeien</h3>
        <ul className="tips">
          <li>Cebok pakai air mengalir, lalu tepuk-tepuk kering. Jangan digosok.</li>
          <li>Kalau kebelet, langsung ke WC. Menunda bikin feses makin keras.</li>
          <li>Belum keluar dalam 5 menit? Berdiri dulu, coba lagi nanti.</li>
          <li>Serat 25–30 gram sehari: sayur, buah, oat, kacang-kacangan.</li>
        </ul>
      </div>

      <div className="card">
        <h3 className="danger-t">Segera ke dokter kalau…</h3>
        <ul className="flags">
          <li>Feses hitam pekat seperti aspal, atau darah bercampur di feses</li>
          <li>Feses pucat seperti dempul</li>
          <li>Perdarahan terus-menerus, atau benjolan tidak bisa masuk lagi dan sangat nyeri</li>
          <li>Tidak BAB lebih dari 7 hari, atau perut kembung hebat dan muntah</li>
          <li>Pola BAB berubah lebih dari 3 minggu, atau berat badan turun tanpa sebab</li>
        </ul>
        <p className="muted small">Ploong membantu memantau, bukan mendiagnosis.</p>
      </div>
    </>
  )
}
