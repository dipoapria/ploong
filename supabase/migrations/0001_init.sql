-- Ploong: skema awal untuk sinkron cloud (Supabase free tier)
-- Semua tabel dikunci Row Level Security: setiap akun hanya bisa membaca & menulis datanya sendiri.
-- Siap dipakai beberapa anggota keluarga, masing-masing dengan akun sendiri.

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
  updated_at timestamptz not null default now()
);
create index if not exists logs_user_time on public.logs (user_id, started_at desc);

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
  primary key (user_id, date)
);

-- pengaturan, baju Cici, jimat, lencana yang sudah dilihat
create table if not exists public.prefs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  value jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- sesi setor yang sedang berjalan: dipakai server untuk mengirim colekan menit ke-5 & 10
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

alter table public.logs enable row level security;
alter table public.days enable row level security;
alter table public.prefs enable row level security;
alter table public.active_sessions enable row level security;
alter table public.push_subscriptions enable row level security;

do $$
declare t text;
begin
  foreach t in array array['logs', 'days', 'prefs', 'active_sessions', 'push_subscriptions'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t
    );
  end loop;
end $$;
