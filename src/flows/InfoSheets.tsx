import { useMemo } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { badgeById, type Ctx as BadgeCtx } from '../lib/badges'
import { dec, jimatSlots, stats } from '../lib/analysis'
import { SFX } from '../lib/sound'

export function BadgeSheet() {
  const a = useApp()
  const b = a.badgeView ? badgeById(a.badgeView) : null
  const open = a.sheet === 'badge' && !!b
  const farts = useMemo(() => [...a.days.values()].reduce((s, d) => s + (d.farts ?? 0), 0), [a.days])
  if (!b) return <Sheet open={false} label="Lencana">{null}</Sheet>
  const ctx: BadgeCtx = { logs: a.logs, days: a.days, level: a.lvl.level, farts }
  const prog = Math.min(b.target, b.progress(ctx))
  const got = a.earnedIds.includes(b.id)
  const on = a.jimat.includes(b.id)

  return (
    <Sheet open={open} onClose={() => a.openSheet(null)} label={`Lencana ${b.name}`}>
      <div className="bdetail">
        <span className={`bd big ${got ? '' : 'locked'}`}>{b.icon}</span>
        <h2>{b.name}</h2>
        <p className="muted">{b.how}</p>
        <div className="bar">
          <i style={{ width: `${(prog / b.target) * 100}%` }} />
        </div>
        <p className="small muted">
          {prog} / {b.target}
        </p>
      </div>
      <div className={`jimatcard ${got ? '' : 'locked'}`}>
        <span className="tag">Jimat · {b.jimat.kind}</span>
        <b>{b.jimat.name}</b>
        <p>{b.jimat.effect}</p>
      </div>
      {got ? (
        <button
          className="bigbtn"
          onClick={() => {
            const ok = a.toggleJimat(b.id)
            if (!ok) {
              SFX.uhoh()
              a.toast(`Slot jimat penuh (${jimatSlots(a.lvl.level)} slot di Lv ${a.lvl.level}). Lepas satu dulu.`)
              return
            }
            if (on) SFX.whooshDown()
            else {
              SFX.sparkle()
              window.setTimeout(SFX.coin, 120)
            }
            a.buzz('medium')
            a.toast(on ? `${b.jimat.name} dilepas` : `${b.jimat.name} terpasang!`)
          }}
        >
          {on ? 'Lepas jimat' : 'Pasang jimat'}
        </button>
      ) : (
        <p className="muted small center">Dapatkan lencananya dulu untuk membuka jimat ini.</p>
      )}
    </Sheet>
  )
}

export function ReportSheet() {
  const a = useApp()
  const open = a.sheet === 'report'
  const s = useMemo(() => stats(a.logs, a.days), [a.logs, a.days])
  const rows: [string, string][] = [
    ['Jumlah setoran', `${s.count} dalam ${s.span} hari`],
    ['Frekuensi BAB', `${dec(s.freq)}× / hari`],
    ['Jeda terpanjang tanpa BAB', `${s.longestGap} hari`],
    ['Bristol tipe 1–2 (keras)', `${s.hardPct}%`],
    ['Bristol tipe 3–4 (normal)', `${s.idealPct}%`],
    ['Bristol tipe 5–7 (lembek/cair)', `${s.loosePct}%`],
    ['Mengejan berat (skala 4–5)', `${s.strain} kali`],
    ['Darah terlihat', `${s.blood} kali`],
    ['Durasi rata-rata di toilet', s.avgDur == null ? '–' : `${dec(s.avgDur)} menit`],
    ['Rata-rata air minum', s.avgWater == null ? '–' : `${dec(s.avgWater)} gelas`],
  ]
  const text = `Ringkasan BAB (${s.span} hari terakhir, dari aplikasi Ploong)\n` + rows.map(([k, v]) => `- ${k}: ${v}`).join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      a.toast('Ringkasan disalin. Tempel ke WhatsApp dokter')
      SFX.ding()
    } catch {
      a.toast('Gagal menyalin. Coba tahan & salin manual')
    }
  }

  return (
    <Sheet open={open} onClose={() => a.openSheet(null)} label="Laporan untuk dokter">
      <h2>Laporan untuk Dokter</h2>
      <p className="muted small">{s.span} hari terakhir. Tunjukkan layar ini atau salin ringkasannya saat periksa.</p>
      <table className="report">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="bigbtn small" onClick={() => void copy()}>
        Salin ringkasan
      </button>
    </Sheet>
  )
}
