-- Ploong: jadwal pengecekan colekan tiap menit.
-- Jalankan SETELAH fungsi "nudge" ter-deploy. Ganti dua bagian <...> sebelum Run:
--   <PROJECT_REF>  = kode proyek di alamat Supabase (https://<PROJECT_REF>.supabase.co)
--   <CRON_SECRET>  = kata sandi acak yang sama dengan secret CRON_SECRET di Edge Functions

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('ploong-nudge') where exists (select 1 from cron.job where jobname = 'ploong-nudge');

select cron.schedule(
  'ploong-nudge',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/nudge',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer <CRON_SECRET>'),
    body := '{}'::jsonb
  );
  $$
);
