import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici, auraOf, type Mood, type Outfit } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { ITEMS, SLOTS, itemsBySlot, type Slot } from '../cici/items'
import { PALETTES } from '../cici/palette'
import { WARDROBE_LINES, pick } from '../lib/lines'
import { SFX } from '../lib/sound'

const SLOT_KEYS: Slot[] = ['head', 'eyes', 'face', 'neck', 'body', 'hand', 'tail', 'bg']

export function WardrobeSheet() {
  const a = useApp()
  const open = a.sheet === 'wardrobe'
  const [tab, setTab] = useState<Slot | 'color'>('head')
  const [mood, setMood] = useState<Mood>('happy')
  const [bump, setBump] = useState(0)
  const [line, setLine] = useState('Mau dandanin Cici pakai apa hari ini, Kak?')
  const view = SLOTS.find(s => s.id === tab)!.view
  const o = a.outfit

  const react = (m: Mood, t: string) => {
    setMood(m)
    setLine(t)
    setBump(b => b + 1)
    window.setTimeout(() => a.babble(t), 120)
    window.setTimeout(() => setMood('happy'), 1800)
  }

  const apply = (next: Outfit, removing = false) => {
    a.setOutfit(next)
    a.buzz()
    if (removing) {
      SFX.whooshDown()
      react('shocked', 'Eh, dilepas? Cici jadi malu...')
    } else {
      SFX.sparkle()
      react(pick(['love', 'excited', 'wink', 'proud'] as Mood[]), pick(WARDROBE_LINES))
    }
  }

  const randomize = () => {
    SFX.drumroll(0.9)
    const next: Outfit = { color: pick(PALETTES).id }
    SLOT_KEYS.forEach(s => {
      const opts = itemsBySlot(s)
      next[s] = Math.random() < (s === 'bg' || s === 'head' ? 0.85 : 0.5) ? pick(opts).id : null
    })
    window.setTimeout(() => {
      a.setOutfit(next)
      SFX.fanfare()
      a.buzz('heavy')
      react('excited', 'Tadaaa! Gaya acak level dewa. Suka nggak, Kak?')
    }, 950)
  }

  const count = useMemo(() => ITEMS.length + PALETTES.length, [])

  return (
    <Sheet open={open} full label="Lemari Cici">
      <div className="wd-head">
        <h2>Lemari Cici</h2>
        <button
          className="chip btnchip"
          onClick={() => {
            a.openSheet(null)
            SFX.whooshDown()
          }}
        >
          Selesai
        </button>
      </div>
      <div className="wd-stage">
        <Cici mood={mood} outfit={o} track bump={bump} aura={auraOf(a.style.aura)} className="wd-cici" onTap={() => react(pick(['love', 'wink', 'shy'] as Mood[]), 'Cantik nggak? Jawab jujur!')} />
        <Bubble text={line} className="wd-bubble" />
      </div>
      <div className="wd-actions">
        <button className="ghostbtn" onClick={randomize}>
          🎲 Acak gaya
        </button>
        <button className="ghostbtn" onClick={() => apply({ color: o.color }, true)}>
          Lepas semua
        </button>
      </div>
      <div className="wd-tabs" role="tablist">
        {SLOTS.map(s => (
          <button
            key={s.id}
            role="tab"
            aria-selected={tab === s.id}
            className="tog"
            onClick={() => {
              setTab(s.id)
              SFX.tap()
            }}
          >
            {s.name}
          </button>
        ))}
      </div>
      <motion.div className="wd-grid" key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'color'
          ? PALETTES.map(p => (
              <button key={p.id} className={`wd-item ${o.color === p.id ? 'on' : ''}`} onClick={() => apply({ ...o, color: p.id })}>
                <Cici still outfit={{ color: p.id }} viewBox={view} label={p.name} />
                <small>{p.name}</small>
              </button>
            ))
          : [
              <button key="none" className={`wd-item ${!o[tab] ? 'on' : ''}`} onClick={() => apply({ ...o, [tab]: null }, true)}>
                <span className="none-x">∅</span>
                <small>Tanpa</small>
              </button>,
              ...itemsBySlot(tab).map(it => (
                <button key={it.id} className={`wd-item ${o[tab] === it.id ? 'on' : ''}`} onClick={() => apply({ ...o, [tab]: it.id })}>
                  <Cici still outfit={{ color: o.color, [tab]: it.id }} viewBox={view} label={it.name} />
                  <small>{it.name}</small>
                </button>
              )),
            ]}
      </motion.div>
      <p className="muted small center">{count} pilihan · semua gratis, tinggal pakai</p>
    </Sheet>
  )
}
