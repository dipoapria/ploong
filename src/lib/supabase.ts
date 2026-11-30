import type { SupabaseClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** true kalau alamat & kunci Supabase sudah diisi (lihat .env.example). */
export const cloudConfigured = !!(URL && KEY)

let client: Promise<SupabaseClient> | null = null

/** Klien Supabase, dimuat hanya saat dibutuhkan supaya aplikasi tetap ringan. */
export function sb(): Promise<SupabaseClient> | null {
  if (!cloudConfigured) return null
  client ??= import('@supabase/supabase-js').then(m =>
    m.createClient(URL!, KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'ploong-auth' },
    }),
  )
  return client
}
