import { useState } from 'react'
import { useApp } from '../state/app'
import { Sheet } from '../components/Sheet'
import { Cici } from '../cici/Cici'
import { Bubble } from '../components/Bubble'
import { cloudConfigured } from '../lib/supabase'
import { requestSync, signIn, signOut, signUp, useSync } from '../lib/sync'
import { ago } from '../lib/analysis'
import { SFX } from '../lib/sound'

/** Masuk dengan email + kata sandi (aman untuk Ploong yang dipasang di Layar Utama iPhone). */
export function AccountSheet() {
  const a = useApp()
  const sync = useSync()
  const open = a.sheet === 'account'
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [mode, setMode] = useState<'masuk' | 'daftar' | 'cekemail'>('masuk')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const close = () => a.openSheet(null)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      if (mode === 'daftar') {
        const r = await signUp(email.trim(), pw)
        if (r === 'confirm') {
          setMode('cekemail')
          SFX.ding()
          return
        }
      } else await signIn(email.trim(), pw)
      SFX.yay()
      a.toast('Berhasil masuk! Data mulai disinkronkan')
      setPw('')
      setMode('masuk')
    } catch (x) {
      setErr((x as Error).message)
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
      ) : mode === 'cekemail' ? (
        <div className="authform">
          <div className="say">
            <Cici mood="excited" outfit={a.outfitView} />
            <Bubble text={`Cici sudah kirim email konfirmasi ke ${email}. Buka emailnya, klik link konfirmasi (boleh di browser mana saja), lalu balik ke sini dan Masuk.`} />
          </div>
          <button type="button" className="bigbtn small" onClick={() => setMode('masuk')}>
            Sudah konfirmasi, Masuk
          </button>
        </div>
      ) : (
        <form className="authform" onSubmit={submit}>
          <div className="seg wide">
            <button type="button" aria-pressed={mode === 'masuk'} onClick={() => setMode('masuk')}>
              Masuk
            </button>
            <button type="button" aria-pressed={mode === 'daftar'} onClick={() => setMode('daftar')}>
              Daftar baru
            </button>
          </div>
          <p className="muted small">{mode === 'daftar' ? 'Pertama kali? Buat akun sekali saja. Kata sandi minimal 6 karakter.' : 'Masuk supaya setoranmu tersimpan di cloud & ikut ke perangkat lain.'}</p>
          <input id="auth-email" type="email" inputMode="email" autoComplete="email" required placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} />
          <div className="pwrow">
            <input
              id="auth-pw"
              type={show ? 'text' : 'password'}
              autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'}
              required
              minLength={6}
              placeholder="Kata sandi"
              value={pw}
              onChange={e => setPw(e.target.value)}
            />
            <button type="button" className="chip btnchip" onClick={() => setShow(v => !v)}>
              {show ? 'Sembunyikan' : 'Lihat'}
            </button>
          </div>
          <button className="bigbtn small" disabled={busy || !email.includes('@') || pw.length < 6}>
            {busy ? 'Sebentar…' : mode === 'daftar' ? 'Daftar' : 'Masuk'}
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
