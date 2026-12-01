import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici, type Mood } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { BristolArt } from '../components/BristolArt'
import { BLOOD, BRISTOL, COLORS, EFFORT, redFlag } from '../lib/bristol'
import { addDays, fmtClock, fmtDate, fmtHM, startOfDay, stats } from '../lib/analysis'
import { SFX } from '../lib/sound'

const DURS: [string, number | null][] = [
  ['< 5 mnt', 240],
  ['5–10 mnt', 450],
  ['10–15 mnt', 750],
  ['> 15 mnt', 1000],
  ['Lupa', null],
]

const pad = (n: number) => String(n).padStart(2, '0')
/** ms → nilai <input type="datetime-local"> (waktu lokal) */
const toInput = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const atClock = (dayTs: number, hm: string) => {
  const [h, m] = hm.split('.').map(Number)
  const d = new Date(dayTs)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}
const INTRO = 'Geser & pilih yang paling mirip. Nggak usah malu, Cici udah lihat semuanya.'
const INTRO_PAST = 'Lupa nyatet? Santai, Kak. Cici juga suka lupa naruh ekor. Kapan setornya & kayak apa bentuknya?'

/**
 * Lembar catat setoran. Tiga mode:
 *  - dari timer (source 'timer' / 'recovered'): langsung pilih bentuk
 *  - setoran terlewat (source 'quick'): pilih kapan + berapa lama + bentuk
 *  - ubah catatan lama (editId): semua isian terisi, bisa disimpan ulang atau dihapus
 */
export function LogSheet() {
  const a = useApp()
  const d = a.draft
  const open = a.sheet === 'log' && !!d
  const editing = !!d?.editId
  const past = d?.source === 'quick' || editing
  const [sel, setSel] = useState<number | null>(null)
  const [dur, setDur] = useState<number | null | undefined>(undefined)
  const [when, setWhen] = useState(Date.now())
  const [whenKey, setWhenKey] = useState('now')
  const [details, setDetails] = useState(false)
  const [effort, setEffort] = useState<number>()
  const [complete, setComplete] = useState<boolean>()
  const [blood, setBlood] = useState<number>()
  const [color, setColor] = useState<number>()
  const [say, setSay] = useState(INTRO)
  const [mood, setMood] = useState<Mood>('happy')
  const [bump, setBump] = useState(0)
  const [confirmDrop, setConfirmDrop] = useState(false)
  const car = useRef<HTMLDivElement>(null)

  const golden = useMemo(() => stats(a.logs, a.days).golden ?? '07.00', [a.logs, a.days])
  // pilihan cepat "kapan", dihitung ulang setiap lembar dibuka
  const presets = useMemo(() => {
    const now = Date.now()
    const today = startOfDay(now)
    const list: { key: string; label: string; t: number }[] = [
      { key: 'now', label: 'Barusan', t: now },
      { key: '1h', label: '± 1 jam lalu', t: now - 3600e3 },
      { key: '3h', label: '± 3 jam lalu', t: now - 3 * 3600e3 },
    ]
    const pagi = atClock(today, golden)
    if (pagi < now - 3600e3) list.push({ key: 'pagi', label: `Tadi pagi ${golden}`, t: pagi })
    list.push({ key: 'kemarin', label: `Kemarin ${golden}`, t: atClock(addDays(today, -1), golden) })
    return list
  }, [open, golden]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open || !d) return
    const p = d.prefill
    setSel(p?.bristol ?? null)
    setDur(editing ? (p?.durationSec ?? null) : d.source === 'quick' ? undefined : d.durationSec)
    setEffort(p?.effort)
    setComplete(p?.complete)
    setBlood(p?.blood)
    setColor(p?.color)
    setDetails(!!p && (p.effort != null || p.complete != null || p.blood != null || p.color != null))
    // "Barusan" kalau draft dibuat sekarang; selain itu pakai waktu yang dibawa draft (dari kalender / tanya Cici / edit)
    const fresh = Math.abs(d.endedAt - Date.now()) < 60e3
    setWhen(d.endedAt)
    setWhenKey(fresh ? 'now' : 'custom')
    setConfirmDrop(false)
    setMood(past ? 'wink' : 'happy')
    setSay(editing ? 'Mau ubah apa, Kak? Jam, lama, atau bentuknya?' : past ? INTRO_PAST : INTRO)
    const n = p?.bristol ?? 4
    window.setTimeout(() => car.current?.querySelector<HTMLElement>(`[data-n="${n}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest' }), 80)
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

  const title = editing
    ? 'Ubah catatan setoran'
    : d?.source === 'timer'
      ? `Ploong! ${fmtClock(d.durationSec ?? 0)}. Bentuknya kayak apa?`
      : d?.source === 'quick'
        ? 'Catat setoran yang terlewat'
        : 'Sip! Bentuknya kayak apa?'
  const canSave = sel != null && (!past || dur !== undefined)
  const durChoices: [string, number | null][] = editing && dur != null && !DURS.some(([, v]) => v === dur) ? [[`Tercatat ${fmtClock(dur)}`, dur], ...DURS] : DURS

  const save = () => {
    if (!d || sel == null) return
    const extra = { bristol: sel, effort, complete, blood, color }
    if (!past) return void a.commitLog(extra, d)
    const end = Math.min(when, Date.now())
    const timing = { endedAt: end, startedAt: end - (dur ?? 420) * 1000, durationSec: dur ?? null }
    if (editing) return void a.saveEdit(d.editId!, { ...extra, ...timing })
    void a.commitLog(extra, { ...d, ...timing })
  }

  return (
    <Sheet open={open} label="Catat setoran">
      <h2>{title}</h2>
      {past && (
        <div className="whenbox">
          <div className="lbl">Kapan?</div>
          <div className="toggles">
            {presets.map(pr => (
              <button
                key={pr.key}
                className="tog"
                aria-pressed={whenKey === pr.key}
                onClick={() => {
                  setWhen(pr.t)
                  setWhenKey(pr.key)
                  SFX.tap()
                  a.buzz()
                }}
              >
                {pr.label}
              </button>
            ))}
            <button
              className="tog"
              aria-pressed={whenKey === 'custom'}
              onClick={() => {
                setWhenKey('custom')
                SFX.tap()
              }}
            >
              📅 Pilih tanggal & jam
            </button>
          </div>
          {whenKey === 'custom' && (
            <input
              id="log-when"
              type="datetime-local"
              className="dtinput"
              value={toInput(when)}
              max={toInput(Date.now())}
              onChange={e => {
                const t = new Date(e.target.value).getTime()
                if (!Number.isNaN(t)) setWhen(Math.min(t, Date.now()))
              }}
            />
          )}
          <p className="whenline">
            Selesai sekitar <b>{fmtDate(when)}, {fmtHM(when)}</b>
          </p>
          <div className="lbl">Berapa lama?</div>
          <div className="toggles">
            {durChoices.map(([l, v]) => (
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
        {editing ? 'Simpan perubahan' : 'Simpan'}
      </button>
      <button
        className={`linkbtn ${confirmDrop ? 'danger-t' : ''}`}
        onClick={() => {
          if (!confirmDrop) {
            setConfirmDrop(true)
            SFX.uhoh()
            return
          }
          if (editing) void a.removeLog(d!.editId!)
          a.setDraft(null)
          a.openSheet(null)
        }}
      >
        {editing
          ? confirmDrop
            ? 'Yakin? Ketuk lagi untuk menghapus setoran ini'
            : 'Hapus setoran ini'
          : confirmDrop
            ? 'Yakin? Ketuk lagi untuk membuang catatan ini'
            : 'Jangan dicatat'}
      </button>
      {editing && (
        <button
          className="linkbtn"
          onClick={() => {
            a.setDraft(null)
            a.openSheet(null)
          }}
        >
          Batal
        </button>
      )}
    </Sheet>
  )
}
