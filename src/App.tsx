import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider, useApp } from './state/app'
import { Home } from './screens/Home'
import { Stats } from './screens/Stats'
import { Care } from './screens/Care'
import { Me } from './screens/Me'
import { SessionSheet } from './flows/SessionSheet'
import { ReturnSheet } from './flows/ReturnSheet'
import { LogSheet } from './flows/LogSheet'
import { DoneSheet } from './flows/DoneSheet'
import { WardrobeSheet } from './flows/WardrobeSheet'
import { BadgeSheet, ReportSheet } from './flows/InfoSheets'
import { CareIcon, ChartIcon, HomeIcon, MeIcon, SoundIcon, ToiletIcon } from './components/icons'
import { registerConfetti } from './components/confetti'
import { SFX } from './lib/sound'
import { Gallery } from './dev/Gallery'
import { Ambient, spawnTap } from './components/Ambient'
import { AccountSheet } from './flows/AccountSheet'
import { TemaSheet } from './flows/TemaSheet'
import { DaySheet } from './flows/DaySheet'
import { useSync } from './lib/sync'

type Tab = 'home' | 'stats' | 'care' | 'me'
const TABS: { id: Tab; name: string; Icon: () => JSX.Element }[] = [
  { id: 'home', name: 'Beranda', Icon: HomeIcon },
  { id: 'stats', name: 'Riwayat', Icon: ChartIcon },
  { id: 'care', name: 'Rawat', Icon: CareIcon },
  { id: 'me', name: 'Aku', Icon: MeIcon },
]
const fromHash = (): Tab => {
  const h = location.hash.slice(1) as Tab
  return TABS.some(t => t.id === h) ? h : 'home'
}

function Shell() {
  const a = useApp()
  const [tab, setTab] = useState<Tab>(fromHash)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const on = () => setTab(fromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = (t: Tab) => {
    if (t === tab) scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
    setTab(t)
    history.replaceState(null, '', t === 'home' ? location.pathname : `#${t}`)
    SFX.tap()
    a.buzz()
  }

  const fartTap = useRef(0)
  const sync = useSync()
  useEffect(() => {
    if (sync.recovery) a.openSheet('account')
  }, [sync.recovery]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!a.ready) return <div className="loading">Ploong…</div>

  const onTapFx = (e: React.PointerEvent<HTMLElement>) => {
    if (a.style.sentuhan === 'sentuhan-none') return
    spawnTap(a.style.sentuhan, e.currentTarget, e.clientX, e.clientY)
    if (a.style.sentuhan === 'sentuhan-kentut' && Date.now() - fartTap.current > 450) {
      fartTap.current = Date.now()
      SFX.fart('squeak')
    }
    if (a.style.sentuhan === 'sentuhan-cipratan') SFX.splash()
  }

  return (
    <main className={`app ${a.style.tombol} ${a.framePreview ?? a.style.bingkai}`} onPointerDown={onTapFx}>
      <Ambient tema={a.style.tema} />
      <header className="top">
        <div className={`brand ${a.style.logo}`} aria-label="Ploong">
          {'Ploong'.split('').map((c, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
              {c}
            </span>
          ))}
        </div>
        <button className="iconbtn" aria-label={a.settings.sound ? 'Matikan suara' : 'Nyalakan suara'} onClick={() => a.setSetting('sound', !a.settings.sound)}>
          <SoundIcon on={a.settings.sound} />
        </button>
      </header>

      <div className="screens" ref={scroller}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={tab}
            className="screen"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          >
            {tab === 'home' && <Home />}
            {tab === 'stats' && <Stats />}
            {tab === 'care' && <Care />}
            {tab === 'me' && <Me />}
          </motion.section>
        </AnimatePresence>
      </div>

      <nav className="tabbar">
        {TABS.slice(0, 2).map(t => (
          <button key={t.id} className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
            <t.Icon />
            {t.name}
          </button>
        ))}
        <button className={`fab ${a.session ? 'live' : ''}`} aria-label={a.session ? 'Lanjut setor' : 'Mulai setor'} onClick={() => (a.session ? a.openSheet('session') : void a.startSession())}>
          <ToiletIcon size={36} />
        </button>
        {TABS.slice(2).map(t => (
          <button key={t.id} className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
            <t.Icon />
            {t.name}
          </button>
        ))}
      </nav>

      <SessionSheet />
      <ReturnSheet />
      <LogSheet />
      <DoneSheet
        onHome={() => {
          a.openSheet(null)
          setTab('home')
          history.replaceState(null, '', location.pathname)
        }}
      />
      <WardrobeSheet />
      <BadgeSheet />
      <ReportSheet />
      <AccountSheet />
      <TemaSheet />
      <DaySheet />

      <AnimatePresence>
        {a.toastText && (
          <motion.div className="toast" role="status" initial={{ y: 30, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} exit={{ y: 20, opacity: 0, x: '-50%' }}>
            {a.toastText}
          </motion.div>
        )}
      </AnimatePresence>
      <canvas className="confetti" ref={registerConfetti} />
    </main>
  )
}

export default function App() {
  if (import.meta.env.DEV && location.hash === '#galeri') return <Gallery />
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
