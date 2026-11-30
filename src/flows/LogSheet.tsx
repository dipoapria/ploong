import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici, type Mood } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { BristolArt } from '../components/BristolArt'
import { BLOOD, BRISTOL, COLORS, EFFORT, redFlag } from '../lib/bristol'
import { fmtClock } from '../lib/analysis'
import { SFX } from '../lib/sound'

const DURS: [string, number | null][] = [
  ['< 5 mnt', 240],
  ['5–10 mnt', 450],
  ['10–15 mnt', 750],
  ['> 15 mnt', 1000],
  ['Lupa', null],
]

export function LogSheet() {
  const a = useApp()
  const d = a.draft
  const open = a.sheet === 'log' && !!d
  const [sel, setSel] = useState<number | null>(null)
  const [dur, setDur] = useState<number | null | undefined>(undefined)
  const [details, setDetails] = useState(false)
  const [effort, setEffort] = useState<number>()
  const [complete, setComplete] = useState<boolean>()
  const [blood, setBlood] = useState<number>()
  const [color, setColor] = useState<number>()
  const [say, setSay] = useState('Geser & pilih yang paling mirip. Nggak usah malu, Cici udah lihat semuanya.')
  const [mood, setMood] = useState<Mood>('happy')
  const [bump, setBump] = useState(0)
  const [confirmDrop, setConfirmDrop] = useState(false)
  const car = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setSel(null)
    setDur(d?.source === 'quick' ? undefined : d?.durationSec)
    setDetails(false)
    setEffort(undefined)
    setComplete(undefined)
    setBlood(undefined)
    setColor(undefined)
    setConfirmDrop(false)
    setMood('happy')
    setSay('Geser & pilih yang paling mirip. Nggak usah malu, Cici udah lihat semuanya.')
    window.setTimeout(() => car.current?.querySelector<HTMLElement>('[data-n="4"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }), 80)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const speak = (m: Mood, t: string) => {
    setMood(m)
    setSay(t)
    setBump(b => b + 1)
    window.setTimeout(() => a.babble(t), 150)
  }

  const flag = redFlag(color, blood)
  useEffect(() => {
    if (flag) {
      SFX.uhoh()
      setMood('worried')
    }
  }, [flag])

  const title =
    d?.source === 'timer' ? `Ploong! ${fmtClock(d.durationSec ?? 0)}. Bentuknya kayak apa?` : d?.source === 'quick' ? 'Catat cepat: berapa lama & bentuknya?' : 'Sip! Bentuknya kayak apa?'
  const canSave = sel != null && (d?.source !== 'quick' || dur !== undefined)

  const save = () => {
    if (!d || sel == null) return
    const final = d.source === 'quick' ? { ...d, durationSec: dur ?? null, startedAt: d.endedAt - (dur ?? 420) * 1000 } : d
    void a.commitLog({ bristol: sel, effort, complete, blood, color }, final)
  }

  return (
    <Sheet open={open} label="Catat setoran">
      <h2>{title}</h2>
      {d?.source === 'quick' && (
        <div className="toggles">
          {DURS.map(([l, v]) => (
            <button
              key={l}
              className="tog"
              aria-pressed={dur === v}
              onClick={() => {
                setDur(v)
                SFX.tap()
                a.buzz()
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="bcar" ref={car}>
        {BRISTOL.map(b => (
          <button
            key={b.n}
            data-n={b.n}
            className={`bcard z-${b.zone} ${sel === b.n ? 'sel' : ''}`}
            aria-pressed={sel === b.n}
            onClick={e => {
              setSel(b.n)
              e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
              SFX.plop()
              a.buzz('medium')
              speak(b.n === 4 ? 'love' : b.zone === 'ideal' ? 'proud' : b.n === 1 ? 'strain' : b.zone === 'cair' ? 'ew' : 'worried', b.say)
            }}
          >
            <span className="no">TIPE {b.n}</span>
            <BristolArt n={b.n} />
            <b>{b.name}</b>
            <small>{b.desc}</small>
          </button>
        ))}
      </div>
      <div className="say">
        <Cici mood={mood} outfit={a.outfitView} bump={bump} />
        <Bubble text={say} />
      </div>
      {flag && (
        <div className="alert" role="alert">
          <span className="ic">!</span>
          <p>{flag}</p>
        </div>
      )}
      <button
        className="ghostbtn"
        aria-expanded={details}
        onClick={() => {
          setDetails(v => !v)
          SFX.pop()
        }}
      >
        {details ? '− Sembunyikan detail' : '+ Tambah detail (opsional)'}
      </button>
      {details && (
        <div className="details">
          <div>
            <div className="lbl">Seberapa ngeden?</div>
            <div className="effort">
              {EFFORT.map((e, i) => (
                <button
                  key={i}
                  className="tog"
                  aria-pressed={effort === i + 1}
                  aria-label={`Ngeden ${i + 1} dari 5`}
                  onClick={() => {
                    setEffort(i + 1)
                    SFX.tap()
                    a.buzz()
                    if (i >= 3) {
                      SFX.strain()
                      speak('strain', 'Ngeden berat itu musuh bebuyutan ambeien. Lain kali embuskan napas pelan & jangan dipaksa ya, Kak.')
                    }
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="lbl">Rasanya tuntas?</div>
            <div className="toggles">
              {[
                ['Tuntas, lega', true],
                ['Masih ada sisa', false],
              ].map(([l, v]) => (
                <button
                  key={String(v)}
                  className="tog"
                  aria-pressed={complete === v}
                  onClick={() => {
                    setComplete(v as boolean)
                    SFX.tap()
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="lbl">Ada darah?</div>
            <div className="toggles">
              {BLOOD.map((l, i) => (
                <button
                  key={l}
                  className="tog"
                  aria-pressed={blood === i}
                  onClick={() => {
                    setBlood(i)
                    SFX.tap()
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="lbl">Warna</div>
            <div className="swatches">
              {COLORS.map((c, i) => (
                <button
                  key={c.name}
                  className="sw"
                  style={{ background: c.hex }}
                  aria-label={c.name}
                  title={c.name}
                  aria-pressed={color === i}
                  onClick={() => {
                    setColor(i)
                    SFX.tap()
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      <button className="bigbtn" disabled={!canSave} onClick={save}>
        Simpan
      </button>
      <button
        className="linkbtn"
        onClick={() => {
          if (!confirmDrop) {
            setConfirmDrop(true)
            SFX.uhoh()
            return
          }
          a.setDraft(null)
          a.openSheet(null)
        }}
      >
        {confirmDrop ? 'Yakin? Ketuk lagi untuk membuang catatan ini' : 'Jangan dicatat'}
      </button>
    </Sheet>
  )
}
