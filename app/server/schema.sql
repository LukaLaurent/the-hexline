create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 3 and 16 and name ~ '^[A-Za-z0-9 _-]+$'),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles for select using (true);
drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create table if not exists public.scores (
  user_id uuid not null references auth.users on delete cascade,
  board text not null,
  score integer not null,
  wave integer not null,
  lives integer not null,
  kills integer not null,
  version text,
  created_at timestamptz not null default now(),
  primary key (user_id, board)
);
create index if not exists scores_board_score on public.scores (board, score desc);
alter table public.scores enable row level security;
drop policy if exists "scores are public" on public.scores;
create policy "scores are public" on public.scores for select using (true);

create or replace view public.leaderboard with (security_invoker = true) as
  select s.board, s.user_id, p.name, s.score, s.wave, s.lives, s.kills, s.created_at
  from public.scores s join public.profiles p on p.id = s.user_id;
grant select on public.leaderboard to anon, authenticated;

create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('bug','idea','review')),
  text text not null check (char_length(text) between 5 and 1000),
  version text,
  info text,
  created_at timestamptz not null default now()
);
create index reports_user_created on public.reports (user_id, created_at desc);
alter table public.reports enable row level security;
create policy reports_admin_read on public.reports for select to authenticated using ((select auth.uid()) = '33589ae0-ccb5-4bfc-a46f-e1043b7b8dc8'::uuid);
create policy reports_admin_delete on public.reports for delete to authenticated using ((select auth.uid()) = '33589ae0-ccb5-4bfc-a46f-e1043b7b8dc8'::uuid);
grant select, delete on public.reports to authenticated;

create table public.messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null default '' check (char_length(text) <= 500),
  gift jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index messages_user_id_idx on public.messages (user_id, id desc);
alter table public.messages enable row level security;
create policy messages_own_read on public.messages for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.messages to authenticated;
alter publication supabase_realtime add table public.messages;
