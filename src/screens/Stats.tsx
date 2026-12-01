import { useMemo, useState } from 'react'
import { useApp } from '../state/app'
import { dec, fmtClock, fmtDate, fmtHM, insights, stats } from '../lib/analysis'
import { BRISTOL } from '../lib/bristol'
import { BristolArt } from '../components/BristolArt'
import { Cici } from '../cici/Cici'
import { dayKey } from '../lib/db'
import { MARK_NO_BAB } from '../state/app'
import { SFX } from '../lib/sound'

function Trend({ data }: { data: (number | null)[] }) {
  const W = 340, H = 170, l = 26, r = 10, t = 12, b = 26
  const pw = W - l - r, ph = H - t - b
  const y = (v: number) => t + ph * (1 - (v - 1) / 6)
  const x = (i: number) => l + (pw * i) / (data.length - 1)
  const pts = data.map((v, i) => (v == null ? null : ([x(i), y(v)] as const))).filter(Boolean) as (readonly [number, number])[]
  const lastIdx = data.map((v, i) => (v == null ? -1 : i)).reduce((m, v) => Math.max(m, v), -1)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tren tipe Bristol 14 hari">
      <rect x={l} y={y(4)} width={pw} height={y(3) - y(4)} fill="var(--mint)" rx="6" />
      <text x={W - r - 4} y={y(4) + 12} textAnchor="end" style={{ fill: 'var(--mint-d)' }}>
        zona ideal
      </text>
      {[1, 4, 7].map(v => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="3 4" />
          <text x={l - 8} y={y(v) + 3} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      {pts.length > 1 && <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--pink-d)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {data.map((v, i) =>
        v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={i === lastIdx ? 6 : 3.5} fill={i === lastIdx ? 'var(--pink-d)' : 'var(--surface)'} stroke="var(--pink-d)" strokeWidth="2" />,
      )}
      {[
        [0, '14 hr lalu', 'start'],
        [7, '7 hr lalu', 'middle'],
        [13, 'hari ini', 'end'],
      ].map(([i, lb, an]) => (
        <text key={lb} x={x(i as number)} y={H - 6} textAnchor={an as 'start'}>
          {lb}
        </text>
      ))}
    </svg>
  )
}

function Hours({ data }: { data: number[] }) {
  const W = 340, H = 130, l = 6, r = 6, t = 14, b = 22
  const pw = W - l - r, ph = H - t - b
  const max = Math.max(1, ...data)
  const bw = pw / 24
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sebaran jam setor">
      {data.map((v, i) => {
        const h = v ? (ph * v) / max : 2
        const pk = v === max && v > 0
        return (
          <g key={i}>
            <rect x={l + i * bw + 2} y={t + ph - h} width={bw - 4} height={h} rx="3" fill={pk ? 'var(--pink-d)' : v ? 'var(--pink)' : 'var(--line)'} />
            {pk && (
              <text x={l + i * bw + bw / 2} y={t + ph - h - 4} textAnchor="middle" style={{ fill: 'var(--pink-d)' }}>
                {v}×
              </text>
            )}
          </g>
        )
      })}
      {[0, 6, 12, 18, 23].map(hh => (
        <text key={hh} x={l + hh * bw + bw / 2} y={H - 6} textAnchor="middle">
          {String(hh).padStart(2, '0')}
        </text>
      ))}
    </svg>
  )
}

export function Stats() {
  const a = useApp()
  const s = useMemo(() => stats(a.logs, a.days), [a.logs, a.days])
  const ins = useMemo(() => insights(a.logs, a.days), [a.logs, a.days])
  const [confirm, setConfirm] = useState<string | null>(null)
  const recent = [...a.logs].reverse().slice(0, 25)
  const shownIns = ins

  if (!a.logs.length)
    return (
      <>
        <h2 className="title">Riwayat & Analisis</h2>
        <div className="card empty">
          <Cici mood="sleepy" outfit={a.outfitView} />
          <p>
            Belum ada setoran. Tekan <b>Mulai Setor</b> di Beranda, nanti grafik, jam emas, dan detektif pemicu muncul di sini.
          </p>
        </div>
        <button className="ghostbtn" onClick={() => a.logPast()}>
          + Catat setoran yang terlewat
        </button>
      </>
    )

  return (
    <>
      <h2 className="title">Riwayat & Analisis</h2>
      <div className="kpis">
        <div className="kpi">
          <b>{dec(s.freq)}×</b>
          <span>setor per hari</span>
        </div>
        <div className="kpi">
          <b>{s.avgDur == null ? '–' : `${dec(s.avgDur)} mnt`}</b>
          <span>rata-rata durasi</span>
        </div>
        <div className="kpi">
          <b>{s.idealPct}%</b>
          <span>bentuk ideal (3–4)</span>
        </div>
        <div className="kpi">
          <b>{s.strain}×</b>
          <span>ngeden berat</span>
        </div>
      </div>
      <p className="muted small">Ringkasan {s.span} hari terakhir · {s.count} setoran</p>

      <div className="card">
        <h3>
          Tren Bristol <span className="sub">14 hari</span>
        </h3>
        <Trend data={s.trend} />
      </div>

      <div className="card">
        <h3>
          Jam setor <span className="sub">28 hari</span>
        </h3>
        <Hours data={s.hours} />
        <p className="muted small">
          {s.golden
            ? `Jam emasmu sekitar ${s.golden}. Usus besar paling aktif setelah makan (refleks gastrokolik), jadi sempatkan ke WC 15–30 menit setelah sarapan.`
            : 'Jam emas muncul setelah 5 setoran.'}
        </p>
      </div>

      <div className="card">
        <h3>
          Kalender setor <span className="sub">4 minggu</span>
        </h3>
        <div className="cal">
          {s.cal.map((c, i) => (
            <button
              key={i}
              className={`cd ${c.zone || (a.days.get(dayKey(c.ts))?.missions.includes(MARK_NO_BAB) ? 'nobab' : '')} ${i === 27 ? 'today' : ''}`}
              aria-label={`${fmtDate(c.ts)}: ${c.count} setoran`}
              onClick={() => {
                a.openDay(c.ts)
                SFX.pop()
              }}
            >
              {new Date(c.ts).getDate()}
            </button>
          ))}
        </div>
        <div className="legend">
          <span>
            <i style={{ background: 'var(--mint-d)' }} />
            Ideal
          </span>
          <span>
            <i style={{ background: 'var(--butter-d)' }} />
            Keras
          </span>
          <span>
            <i style={{ background: 'var(--lilac-d)' }} />
            Lembek/cair
          </span>
          <span>
            <i className="nb" />
            Tidak BAB
          </span>
          <span>
            <i className="none" />
            Belum dicatat
          </span>
        </div>
        <p className="muted small">Ketuk tanggal untuk melihat, menambah, atau mengubah setoran hari itu.</p>
      </div>

      <div className="card">
        <h3>
          Detektif Pemicu
        </h3>
        {shownIns.length ? (
          shownIns.map(x => (
            <div className="insight" key={x.tag}>
              <span className="tag">{x.tag}</span>
              <p>{x.text}</p>
            </div>
          ))
        ) : (
          <p className="muted small">
            Cici masih mengumpulkan bukti. Rajin centang "Catatan hari ini" di Beranda. Temuan muncul kalau sebuah faktor punya minimal 3 setoran dengan dan tanpa faktor itu.
          </p>
        )}
      </div>

      <div className="card">
        <h3>
          Riwayat setoran <span className="sub">ketuk untuk ubah</span>
        </h3>
        <button className="ghostbtn addpast" onClick={() => a.logPast()}>
          + Catat setoran yang terlewat
        </button>
        <div className="hist">
          {recent.map(l => (
            <div className="hrow" key={l.id}>
              <BristolArt n={l.bristol} className="hart" />
              <button className="hmain" onClick={() => a.editLog(l)}>
                <b>
                  Tipe {l.bristol} · {BRISTOL[l.bristol - 1].name}
                </b>
                <small>
                  {fmtDate(l.startedAt)}, {fmtHM(l.startedAt)} · {l.durationSec == null ? 'durasi ?' : fmtClock(l.durationSec)}
                  {(l.blood ?? 0) > 0 && ' · ada darah'}
                  {(l.effort ?? 0) >= 4 && ' · ngeden berat'}
                  {l.source === 'quick' && ' · dicatat belakangan'}
                </small>
              </button>
              <button
                className={`hdel ${confirm === l.id ? 'on' : ''}`}
                onClick={() => {
                  if (confirm !== l.id) {
                    setConfirm(l.id)
                    SFX.uhoh()
                    return
                  }
                  void a.removeLog(l.id)
                  setConfirm(null)
                }}
                aria-label="Hapus setoran"
              >
                {confirm === l.id ? 'Hapus?' : '×'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        className="bigbtn small"
        onClick={() => {
          a.openSheet('report')
          SFX.whoosh()
        }}
      >
        Laporan untuk Dokter
      </button>
    </>
  )
}
