import { useMemo } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { badgeById, type Ctx as BadgeCtx } from '../lib/badges'
import { CATS, styleById } from '../lib/style'
import { dec, stats } from '../lib/analysis'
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
  const st = styleById(b.style)!
  const cat = CATS.find(c => c.id === st.cat)!
  const on = a.style[st.cat] === st.id
  const hidden = b.secret && !got

  return (
    <Sheet open={open} onClose={() => a.openSheet(null)} label={`Lencana ${hidden ? 'rahasia' : b.name}`}>
      <div className="bdetail">
        <span className={`bd big ${got ? '' : 'locked'}`}>{hidden ? '❓' : b.icon}</span>
        <h2>{hidden ? 'Lencana Rahasia' : b.name}</h2>
        <p className="muted">{hidden ? 'Syaratnya rahasia. Petunjuk: masih seputar dunia per-setoran-an. Terus catat, nanti ketemu sendiri!' : b.how}</p>
        {!hidden && (
          <>
            <div className="bar">
              <i style={{ width: `${(prog / b.target) * 100}%` }} />
            </div>
            <p className="small muted">
              {prog} / {b.target}
            </p>
          </>
        )}
      </div>
      <div className={`jimatcard ${got ? '' : 'locked'}`}>
        <span className="tag">Membuka {cat.id === 'bingkai' ? 'bingkai kartu' : cat.name}</span>
        <b>
          {hidden ? '???' : `${st.icon} ${st.name}`}
        </b>
        <p>{hidden ? 'Gaya rahasia untuk tampilan Ploong.' : st.desc}</p>
      </div>
      {got ? (
        <button
          className="bigbtn"
          onClick={() => {
            a.setStyle(st.cat, on ? defaultOf(st.cat) : st.id)
            if (on) SFX.whooshDown()
            else {
              SFX.sparkle()
              window.setTimeout(SFX.coin, 120)
              if (st.cat === 'perayaan') window.setTimeout(() => a.confetti(st.id.replace('perayaan-', '') as never), 300)
            }
            a.buzz('medium')
            a.toast(on ? `${st.name} dilepas` : `${st.name} dipakai!`)
          }}
        >
          {on ? 'Lepas gaya ini' : 'Pakai sekarang'}
        </button>
      ) : (
        <button
          className="ghostbtn"
          onClick={() => {
            a.previewFrame(st.id)
            a.openSheet(null)
            SFX.sparkle()
            a.toast('Pratinjau bingkai 5 detik')
          }}
        >
          👀 Pratinjau 5 detik
        </button>
      )}
    </Sheet>
  )
}
const defaultOf = (cat: string) => ({ tema: 'tema-default', sentuhan: 'sentuhan-none', tombol: 'tombol-default', perayaan: 'perayaan-default', logo: 'logo-default', aura: 'aura-none' })[cat]!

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
