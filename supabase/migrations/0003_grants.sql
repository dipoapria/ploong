-- Ploong: izin akses tabel untuk pengguna yang sudah login.
-- Proyek Supabase baru tidak lagi memberi izin ini otomatis. Aman dijalankan berulang.
-- Pengunjung tanpa login (anon) tetap TIDAK diberi akses, dan RLS tetap membatasi tiap akun ke datanya sendiri.

grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete on
  public.logs,
  public.days,
  public.prefs,
  public.active_sessions,
  public.push_subscriptions
to authenticated;

grant all on
  public.logs,
  public.days,
  public.prefs,
  public.active_sessions,
  public.push_subscriptions
to service_role;
