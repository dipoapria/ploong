import { useState } from 'react'
import { useApp, type Settings } from '../state/app'
import { Cici, auraOf } from '../cici/Cici'
import { BADGES } from '../lib/badges'
import { CATS, STYLES, isDefault } from '../lib/style'
import { exportAll, wipeAll } from '../lib/db'
import { useSync } from '../lib/sync'
import { cloudConfigured } from '../lib/supabase'
import { SFX } from '../lib/sound'
import { HangerIcon } from '../components/icons'

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className="sw2" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />
}

export function Me() {
  const a = useApp()
  const [wipe, setWipe] = useState(0)
  const sync = useSync()
  const pct = ((a.xp - a.lvl.from) / (a.lvl.to - a.lvl.from)) * 100
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    a.setSetting(k, v)
    if (k === 'sound' && v) window.setTimeout(SFX.giggle, 50)
    else SFX.tap()
    a.buzz()
  }

  const doExport = async () => {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const el = document.createElement('a')
    el.href = url
    el.download = `ploong-${new Date().toISOString().slice(0, 10)}.json`
    el.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
    a.toast('Data diekspor')
  }

  return (
    <>
      <div className="card prof">
        <Cici mood="proud" outfit={a.outfitView} track aura={auraOf(a.style.aura)} onTap={() => SFX.giggle()} />
        <div>
          <span className="tag pinktag">Level {a.lvl.level}</span>
          <h2 className="ptitle">{a.lvl.title}</h2>
          <div className="bar pink">
            <i style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
          <p className="muted small">
            {a.xp} / {a.lvl.to} XP menuju "{a.lvl.next}"
          </p>
        </div>
      </div>

      <button
        className="bigbtn wardrobe-btn"
        onClick={() => {
          a.openSheet('wardrobe')
          SFX.whoosh()
        }}
      >
        <HangerIcon /> Lemari Cici
      </button>

      <div className="card">
        <h3>
          Gaya Ploong <span className="sub">dibuka dari lencana</span>
        </h3>
        {CATS.map(c => {
          const opts = STYLES.filter(s => s.cat === c.id)
          return (
            <div className="stylerow" key={c.id}>
              <div className="lbl">{c.name}</div>
              <div className="stylechips">
                {opts.map(o => {
                  const unlocked = isDefault(o.id) || a.unlockedStyles.includes(o.id)
                  const from = BADGES.find(b => b.style === o.id)
                  return (
                    <button
                      key={o.id}
                      className={`stylechip ${a.style[c.id] === o.id ? 'on' : ''} ${unlocked ? '' : 'locked'}`}
                      onClick={() => {
                        if (!unlocked) {
                          SFX.uhoh()
                          a.toast(from?.secret ? 'Terkunci: dari lencana rahasia' : `Terkunci: dapatkan lencana "${from?.name}"`)
                          return
                        }
                        a.setStyle(c.id, o.id)
                        SFX.sparkle()
                        a.buzz()
                        if (c.id === 'perayaan') a.confetti()
                      }}
                    >
                      <span>{unlocked ? o.icon : '🔒'}</span>
                      {unlocked || !from?.secret ? o.name : '???'}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3>
          Lencana{' '}
          <span className="sub">
            {a.earnedIds.length} dari {BADGES.length}
          </span>
        </h3>
        <div className="badges">
          {BADGES.map(b => {
            const got = a.earnedIds.includes(b.id)
            const hidden = b.secret && !got
            return (
              <button
                key={b.id}
                className={`badge ${got ? '' : 'locked'} ${a.unlockedStyles.includes(b.style) && Object.values(a.style).includes(b.style) ? 'equipped' : ''}`}
                onClick={() => {
                  a.showBadge(b.id)
                  SFX.pop()
                }}
              >
                <span className="bd">{hidden ? '❓' : b.icon}</span>
                {hidden ? 'Rahasia' : b.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card settings">
        <h3>Pengaturan</h3>
        <div className="set">
          <div>
            Suara jenaka<small>Plung, siram, kentut, ocehan Cici</small>
          </div>
          <Switch on={a.settings.sound} onChange={v => set('sound', v)} label="Suara jenaka" />
        </div>
        <div className="set">
          <div>
            Getar<small>Di iPhone butuh iOS 18 ke atas</small>
          </div>
          <Switch on={a.settings.haptic} onChange={v => set('haptic', v)} label="Getar" />
        </div>
        <div className="set">
          <div>
            Colekan menit ke-5 & 10<small>Saat Ploong ditutup: aktif setelah sinkron cloud dipasang</small>
          </div>
          <Switch on={a.settings.nudges} onChange={v => set('nudges', v)} label="Colekan menit 5 dan 10" />
        </div>
        <div className="set">
          <div>
            Tampilan<small>Ikuti iPhone, terang, atau gelap</small>
          </div>
          <div className="seg">
            {(['auto', 'light', 'dark'] as const).map(t => (
              <button key={t} aria-pressed={a.settings.theme === t} onClick={() => set('theme', t)}>
                {t === 'auto' ? 'Auto' : t === 'light' ? 'Terang' : 'Gelap'}
              </button>
            ))}
          </div>
        </div>
        <div className="set">
          <div>
            Ocehan Cici<small>Bunyi "bicara" Cici saat muncul kalimat</small>
          </div>
          <div className="seg">
            {(['pendek', 'panjang', 'mati'] as const).map(t => (
              <button
                key={t}
                aria-pressed={a.settings.babble === t}
                onClick={() => {
                  set('babble', t)
                  window.setTimeout(() => a.babble('Halo Kak! Ini suara Cici kalau lagi ngoceh panjang soal setoran tadi pagi, seru banget kan?'), 120)
                }}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="set">
          <div>
            Baju musiman<small>Lebaran, 17 Agustus, Hari Toilet Sedunia, dll.</small>
          </div>
          <Switch on={a.settings.seasonal} onChange={v => set('seasonal', v)} label="Baju musiman otomatis" />
        </div>
        <div className="set">
          <div>
            Kunci PIN<small>Segera hadir. Default mati supaya tetap sat-set</small>
          </div>
          <Switch on={false} onChange={() => a.toast('Kunci PIN segera hadir')} label="Kunci PIN" />
        </div>
        <div className="set">
          <div>
            Akun & sinkron cloud
            <small>{!cloudConfigured ? 'Menunggu proyek Supabase disambungkan' : sync.status === 'off' ? 'Belum masuk' : sync.email}</small>
          </div>
          <button
            className="chip btnchip"
            onClick={() => {
              a.openSheet('account')
              SFX.whoosh()
            }}
          >
            {sync.status === 'off' ? 'Masuk' : 'Kelola'}
          </button>
        </div>
      </div>

      <div className="card settings">
        <h3>Data</h3>
        <div className="set">
          <div>
            Ekspor data<small>Simpan cadangan dalam file JSON</small>
          </div>
          <button className="chip btnchip" onClick={() => void doExport()}>
            Ekspor
          </button>
        </div>
        <div className="set">
          <div>
            Hapus semua data<small>Tidak bisa dibatalkan</small>
          </div>
          <button
            className={`chip btnchip ${wipe ? 'danger' : ''}`}
            onClick={async () => {
              if (wipe < 2) {
                setWipe(w => w + 1)
                SFX.uhoh()
                return
              }
              await wipeAll()
              setWipe(0)
              SFX.flush()
              a.toast('Semua data dihapus. Mulai dari nol!')
            }}
          >
            {wipe === 0 ? 'Hapus' : wipe === 1 ? 'Yakin?' : 'Ketuk lagi = hapus'}
          </button>
        </div>
      </div>
      <p className="muted small center">Ploong v0.1 · dibuat dengan cinta & sedikit bau</p>
    </>
  )
}
