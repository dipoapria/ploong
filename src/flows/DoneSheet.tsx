import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici, auraOf } from '../cici/Cici'
import { BRISTOL } from '../lib/bristol'
import { COMEBACK_LINES, DONE_LINES, pick } from '../lib/lines'
import { styleById } from '../lib/style'
import { fmtClock, fmtDate, startOfDay } from '../lib/analysis'
import { badgeById } from '../lib/badges'
import { SFX } from '../lib/sound'
import { useMemo } from 'react'

export function DoneSheet({ onHome }: { onHome: () => void }) {
  const a = useApp()
  const s = a.saved
  const open = a.sheet === 'done' && !!s
  const b = s ? BRISTOL[s.log.bristol - 1] : null
  const line = useMemo(() => (!b ? '' : (s?.gap ?? 0) >= 3 ? pick(COMEBACK_LINES) : pick(DONE_LINES[b.zone])), [s?.log.id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !b) return <Sheet open={false} full label="Tersimpan">{null}</Sheet>

  return (
    <Sheet open={open} full label="Setoran tersimpan">
      <div className="done">
        <Cici mood={s.log.bristol === 4 ? 'love' : b.zone === 'ideal' ? 'excited' : 'proud'} outfit={a.outfitView} track aura={auraOf(a.style.aura)} className="done-cici" onTap={() => SFX.giggle()} />
        <div className="ploong" aria-label="Ploong!">
          {'Ploong!'.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.07}s` }}>
              {ch}
            </span>
          ))}
        </div>
        <p className="sessmsg">{line}</p>
        {startOfDay(s.log.startedAt) !== startOfDay(Date.now()) && <span className="chip pink">📅 Dicatat untuk {fmtDate(s.log.startedAt)}</span>}
        <div className="xp">+{s.xp} XP</div>
        {s.bonus.length > 0 && <p className="bonus">{s.bonus.join(' · ')}</p>}
        {s.levelUp && (
          <div className="levelup">
            Naik ke <b>Level {s.levelUp}</b>! {a.lvl.title}
          </div>
        )}
        <div className="stats3">
          <div className="stat">
            <b>{s.log.durationSec == null ? '?' : fmtClock(s.log.durationSec)}</b>
            <span>durasi</span>
          </div>
          <div className="stat">
            <b>Tipe {s.log.bristol}</b>
            <span>{b.name}</span>
          </div>
          <div className="stat">
            <b>{s.rhythm}</b>
            <span>hari ritme</span>
          </div>
        </div>
        {s.newBadges.map(id => {
          const bd = badgeById(id)!
          return (
            <button key={id} className="newbadge" onClick={() => a.showBadge(id)}>
              <span className="bd">{bd.icon}</span>
              <span>
                <small>{bd.secret ? 'Lencana rahasia!' : 'Lencana baru!'}</small>
                <b>{bd.name}</b>
                <small>Gaya terbuka: {styleById(bd.style)?.name}</small>
              </span>
            </button>
          )
        })}
        <button className="bigbtn" onClick={onHome}>
          Mantap, balik ke beranda
        </button>
      </div>
    </Sheet>
  )
}
