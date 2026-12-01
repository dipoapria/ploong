import { useApp, MARK_NO_BAB } from '../state/app'
import { Sheet } from '../components/Sheet'
import { BristolArt } from '../components/BristolArt'
import { BRISTOL } from '../lib/bristol'
import { byDay, fmtClock, fmtDate, fmtHM, startOfDay } from '../lib/analysis'
import { dayKey } from '../lib/db'
import { SFX } from '../lib/sound'

/** Detail satu hari dari kalender: lihat, tambah, ubah setoran, atau tandai "memang tidak BAB". */
export function DaySheet() {
  const a = useApp()
  const ts = a.dayView
  const open = a.sheet === 'day' && ts != null
  if (ts == null) return <Sheet open={false} label="Hari">{null}</Sheet>
  const key = dayKey(ts)
  const logs = byDay(a.logs).get(key) ?? []
  const noBab = a.days.get(key)?.missions.includes(MARK_NO_BAB) ?? false
  const isToday = startOfDay(Date.now()) === startOfDay(ts)
  const isFuture = startOfDay(ts) > startOfDay(Date.now())
  // waktu bawaan untuk catat setoran di hari ini: sekarang (kalau hari ini) atau jam 07.00 hari itu
  const defaultAt = isToday ? Date.now() : new Date(ts).setHours(7, 0, 0, 0)

  return (
    <Sheet open={open} onClose={() => a.openSheet(null)} label={`Setoran ${fmtDate(ts)}`}>
      <h2>{isToday ? 'Hari ini' : fmtDate(ts)}</h2>
      {logs.length ? (
        <div className="card hist">
          {logs.map(l => (
            <div className="hrow" key={l.id}>
              <BristolArt n={l.bristol} className="hart" />
              <button className="hmain" onClick={() => a.editLog(l)}>
                <b>
                  {fmtHM(l.startedAt)} · Tipe {l.bristol} {BRISTOL[l.bristol - 1].name}
                </b>
                <small>
                  {l.durationSec == null ? 'durasi ?' : fmtClock(l.durationSec)} · ketuk untuk ubah
                </small>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">{noBab ? 'Kakak menandai hari ini memang tidak BAB.' : 'Belum ada setoran yang tercatat di hari ini.'}</p>
      )}
      {!isFuture && (
        <button
          className="bigbtn small"
          onClick={() => {
            a.logPast(defaultAt)
            SFX.whoosh()
          }}
        >
          + Catat setoran di hari ini
        </button>
      )}
      {!logs.length && !isFuture && (
        <button className={`ghostbtn ${noBab ? 'on' : ''}`} onClick={() => a.setNoBab(key, !noBab)}>
          {noBab ? '✓ Ditandai: tidak BAB (ketuk untuk batal)' : 'Tandai: hari ini memang tidak BAB'}
        </button>
      )}
    </Sheet>
  )
}
