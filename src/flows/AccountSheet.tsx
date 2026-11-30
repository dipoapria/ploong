import { useState } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { cloudConfigured } from '../lib/supabase'
import { requestSync, sendCode, signOut, useSync, verifyCode } from '../lib/sync'
import { ago } from '../lib/analysis'
import { SFX } from '../lib/sound'

/** Masuk dengan kode 6 angka dari email (lebih cocok untuk PWA iPhone daripada magic link). */
export function AccountSheet() {
  const a = useApp()
  const sync = useSync()
  const open = a.sheet === 'account'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const close = () => a.openSheet(null)
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      await sendCode(email.trim())
      setStep('code')
      SFX.ding()
    } catch (x) {
      setErr(`Kode belum terkirim: ${(x as Error).message}`)
      SFX.uhoh()
    } finally {
      setBusy(false)
    }
  }
  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      await verifyCode(email.trim(), code.trim())
      SFX.yay()
      a.toast('Berhasil masuk! Data mulai disinkronkan')
      setStep('email')
      setCode('')
    } catch (x) {
      setErr(`Kodenya belum cocok: ${(x as Error).message}`)
      SFX.uhoh()
    } finally {
      setBusy(false)
    }
  }

  const loggedIn = sync.status !== 'off'

  return (
    <Sheet open={open} onClose={close} label="Akun & sinkron">
      <h2>Akun & sinkron cloud</h2>
      {!cloudConfigured ? (
        <div className="say">
          <Cici mood="sleepy" outfit={a.outfitView} />
          <Bubble text="Cloud-nya belum disambungkan ke proyek Supabase. Sementara ini semua data aman tersimpan di HP ini." />
        </div>
      ) : loggedIn ? (
        <>
          <div className="say">
            <Cici mood="proud" outfit={a.outfitView} />
            <Bubble text={`Masuk sebagai ${sync.email}. Setoranmu ikut ke semua perangkat yang login dengan email ini.`} />
          </div>
          <div className="card settings">
            <div className="set">
              <div>
                Status
                <small>
                  {sync.status === 'syncing' ? 'Sedang sinkron…' : sync.status === 'error' ? `Gagal: ${sync.error}` : sync.at ? `Tersinkron ${ago(sync.at)}` : 'Siap'}
                </small>
              </div>
              <button className="chip btnchip" onClick={() => requestSync(0)}>
                Sinkron sekarang
              </button>
            </div>
            <div className="set">
              <div>
                Keluar<small>Data di HP ini tetap ada</small>
              </div>
              <button className="chip btnchip" onClick={() => void signOut()}>
                Keluar
              </button>
            </div>
          </div>
        </>
      ) : step === 'email' ? (
        <form className="authform" onSubmit={send}>
          <p className="muted small">Masukkan email. Cici kirim kode 6 angka. Tanpa password, tanpa ribet.</p>
          <input id="auth-email" type="email" inputMode="email" autoComplete="email" required placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} />
          <button className="bigbtn small" disabled={busy || !email.includes('@')}>
            {busy ? 'Mengirim…' : 'Kirim kode'}
          </button>
        </form>
      ) : (
        <form className="authform" onSubmit={verify}>
          <p className="muted small">Kode sudah dikirim ke {email}. Cek kotak masuk atau folder spam.</p>
          <input
            id="auth-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,8}"
            maxLength={8}
            required
            placeholder="123456"
            className="codein"
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          />
          <button className="bigbtn small" disabled={busy || code.length < 6}>
            {busy ? 'Mengecek…' : 'Masuk'}
          </button>
          <button type="button" className="linkbtn" onClick={() => setStep('email')}>
            Ganti email
          </button>
        </form>
      )}
      {err && (
        <div className="alert" role="alert">
          <span className="ic">!</span>
          <p>{err}</p>
        </div>
      )}
    </Sheet>
  )
}
