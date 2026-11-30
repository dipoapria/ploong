import { useState } from 'react'
import { useApp, type Settings } from '../state/app'
import { Cici } from '../cici/Cici'
import { BADGES } from '../lib/badges'
import { jimatSlots } from '../lib/analysis'
import { exportAll, wipeAll } from '../lib/db'
import { SFX } from '../lib/sound'
import { HangerIcon } from '../components/icons'

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className="sw2" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />
}

export function Me() {
  const a = useApp()
  const [wipe, setWipe] = useState(0)
  const slots = jimatSlots(a.lvl.level)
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
        <Cici mood="proud" outfit={a.outfit} track aura={a.jimat.includes('pisang')} onTap={() => SFX.giggle()} />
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
          Slot Jimat{' '}
          <span className="sub">
            {a.jimat.length}/{slots} terpasang · {slots < 3 ? `slot ${slots + 1} di Lv ${slots === 1 ? 3 : 6}` : 'slot penuh'}
          </span>
        </h3>
        <div className="jslots">
          {Array.from({ length: 3 }, (_, i) => {
            const id = a.jimat[i]
            const b = BADGES.find(x => x.id === id)
            const locked = i >= slots
            return (
              <button key={i} className={`jslot ${locked ? 'locked' : ''} ${b ? 'on' : ''}`} disabled={locked && !b} onClick={() => b && a.showBadge(b.id)}>
                <span className="jic">{b ? b.icon : locked ? '🔒' : '+'}</span>
                <small>{b ? b.jimat.name : locked ? `Lv ${i === 1 ? 3 : 6}` : 'Kosong'}</small>
              </button>
            )
          })}
        </div>
        <p className="muted small">Setiap lencana membuka satu jimat. Pasang jimat untuk efek nyata: XP ekstra, perisai ritme, suara, atau wawasan baru.</p>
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
            return (
              <button
                key={b.id}
                className={`badge ${got ? '' : 'locked'} ${a.jimat.includes(b.id) ? 'equipped' : ''}`}
                onClick={() => {
                  a.showBadge(b.id)
                  SFX.pop()
                }}
              >
                <span className="bd">{b.icon}</span>
                {b.name}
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
            Kunci PIN<small>Segera hadir. Default mati supaya tetap sat-set</small>
          </div>
          <Switch on={false} onChange={() => a.toast('Kunci PIN segera hadir')} label="Kunci PIN" />
        </div>
        <div className="set">
          <div>
            Akun & sinkron cloud<small>Segera: masuk via kode email atau Google</small>
          </div>
          <span className="chip">Segera</span>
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
