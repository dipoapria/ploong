import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { BADGES } from '../lib/badges'
import { CATS, STYLES, type StyleCat } from '../lib/style'
import { SFX } from '../lib/sound'
import { useState } from 'react'

/** Menu Tema: semua pilihan tampilan dalam satu lembar, dikelompokkan per tab kecil. */
export function TemaSheet() {
  const a = useApp()
  const open = a.sheet === 'tema'
  const [cat, setCat] = useState<StyleCat>('bingkai')
  const opts = STYLES.filter(s => s.cat === cat)
  const info = CATS.find(c => c.id === cat)!

  const choose = (id: string) => {
    if (cat === 'bingkai' && id !== 'bingkai-none' && !a.unlockedStyles.includes(id)) {
      const from = BADGES.find(b => b.style === id)
      a.previewFrame(id)
      SFX.sparkle()
      a.toast(from?.secret ? 'Pratinjau 5 detik · dari lencana rahasia' : `Pratinjau 5 detik · dapatkan "${from?.name}"`)
      return
    }
    a.setStyle(cat, id)
    SFX.sparkle()
    a.buzz()
    if (cat === 'perayaan') a.confetti(id === 'perayaan-default' ? 'normal' : (id.replace('perayaan-', '') as never))
    if (cat === 'sentuhan' && id === 'sentuhan-kentut') SFX.fart('squeak')
  }

  return (
    <Sheet open={open} onClose={() => a.openSheet(null)} label="Tema">
      <h2>Tema</h2>
      <div className="wd-tabs" role="tablist">
        {CATS.map(c => (
          <button
            key={c.id}
            role="tab"
            aria-selected={cat === c.id}
            className="tog"
            onClick={() => {
              setCat(c.id)
              SFX.tap()
            }}
          >
            {c.id === 'bingkai' ? 'Bingkai' : c.name}
          </button>
        ))}
      </div>
      <p className="muted small">{info.desc}{cat === 'bingkai' && ' · yang terkunci bisa dipratinjau 5 detik.'}</p>
      <div className="temagrid">
        {opts.map(o => {
          const locked = o.cat === 'bingkai' && o.id !== 'bingkai-none' && !a.unlockedStyles.includes(o.id)
          const from = BADGES.find(b => b.style === o.id)
          const hide = locked && from?.secret
          const on = a.style[cat] === o.id
          return (
            <button key={o.id} className={`temaitem ${on ? 'on' : ''} ${locked ? 'locked' : ''} ${o.cat === 'bingkai' ? `pv ${o.id}` : ''}`} onClick={() => choose(o.id)}>
              <span className="ti">{hide ? '❓' : o.icon}</span>
              <b>{hide ? '???' : o.name}</b>
              <small>{locked ? (hide ? 'Lencana rahasia' : `🔒 ${from?.name}`) : on ? 'Dipakai' : 'Ketuk untuk pakai'}</small>
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
