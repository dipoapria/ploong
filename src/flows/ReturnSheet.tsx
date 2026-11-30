import { useState } from 'react'
import { useApp, setBadge } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { fmtHM } from '../lib/analysis'
import { setKV } from '../lib/db'
import { SFX } from '../lib/sound'

const OPTS: [string, number | null][] = [
  ['± 5 menit', 300],
  ['± 10 menit', 600],
  ['± 15 menit', 900],
  ['20 menit lebih', 1200],
  ['Lupa', null],
]

/** Muncul kalau sesi masih terbuka > 25 menit: Kakak lupa balik ke Ploong setelah setor. */
export function ReturnSheet() {
  const a = useApp()
  const [pick, setPick] = useState<number | null | undefined>(undefined)
  const open = a.sheet === 'return' && !!a.session
  const start = a.session?.startedAt ?? Date.now()

  const go = async () => {
    if (pick === undefined) return
    const dur = pick
    a.setDraft({ startedAt: start, endedAt: dur == null ? start + 600000 : start + dur * 1000, durationSec: dur, source: 'recovered' })
    await setKV('session', null)
    setBadge(0)
    setPick(undefined)
    SFX.whoosh()
    a.openSheet('log')
  }

  return (
    <Sheet open={open} label="Setoran yang terlupa">
      <div className="say">
        <Cici mood="shy" outfit={a.outfitView} />
        <Bubble text={`Kak, tadi mulai setor jam ${fmtHM(start)} terus kabur ke sosmed ya? Hihi. Kira-kira berapa lama tadi?`} />
      </div>
      <div className="toggles">
        {OPTS.map(([l, v]) => (
          <button
            key={l}
            className="tog"
            aria-pressed={pick === v}
            onClick={() => {
              setPick(v)
              SFX.tap()
              a.buzz()
            }}
          >
            {l}
          </button>
        ))}
      </div>
      <button className="bigbtn" disabled={pick === undefined} onClick={() => void go()}>
        Lanjut pilih bentuk
      </button>
      <button
        className="linkbtn"
        onClick={() => {
          void a.cancelSession()
          a.toast('Oke, ternyata cuma kentut. Dicatat!')
        }}
      >
        Ternyata nggak jadi (cuma kentut)
      </button>
    </Sheet>
  )
}
