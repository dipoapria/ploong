-- Ploong: skema awal untuk sinkron cloud (Supabase free tier)
-- Jalankan sekali di Supabase → SQL Editor → New query → tempel → Run.
-- Semua tabel dikunci Row Level Security: setiap akun hanya bisa membaca & menulis datanya sendiri.

create table if not exists public.logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_sec integer,
  bristol smallint not null check (bristol between 1 and 7),
  effort smallint check (effort between 1 and 5),
  complete boolean,
  blood smallint check (blood between 0 and 3),
  color smallint,
  source text not null default 'timer',
  xp integer,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  synced_at timestamptz not null default now()
);
create index if not exists logs_user_synced on public.logs (user_id, synced_at);

create table if not exists public.days (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  water smallint not null default 0,
  factors text[] not null default '{}',
  missions text[] not null default '{}',
  symptoms text[] not null default '{}',
  farts integer not null default 0,
  bonus_xp integer not null default 0,
  updated_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  primary key (user_id, date)
);
create index if not exists days_user_synced on public.days (user_id, synced_at);

-- pengaturan, baju Cici, gaya Ploong, lencana yang sudah dilihat
create table if not exists public.prefs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  value jsonb,
  updated_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- sesi setor yang sedang berjalan: dipakai server untuk mengirim colekan menit ke-5, 10, 20
create table if not exists public.active_sessions (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null,
  nudged_5 boolean not null default false,
  nudged_10 boolean not null default false,
  nudged_20 boolean not null default false
);

-- langganan Web Push per perangkat
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- synced_at selalu diisi jam server, dipakai perangkat lain untuk menarik perubahan terbaru
create or replace function public.touch_synced_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.synced_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['logs', 'days', 'prefs'] loop
    execute format('drop trigger if exists touch_synced on public.%I', t);
    execute format('create trigger touch_synced before insert or update on public.%I for each row execute function public.touch_synced_at()', t);
  end loop;
  foreach t in array array['logs', 'days', 'prefs', 'active_sessions', 'push_subscriptions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t
    );
  end loop;
end $$;
