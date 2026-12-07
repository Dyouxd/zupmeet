create table if not exists public.meeting_audio (
  id uuid default gen_random_uuid() primary key,
  room text not null,
  url text not null,
  created_at timestamptz default now()
);
alter table public.meeting_audio enable row level security;
drop policy if exists "ma read" on public.meeting_audio;
create policy "ma read" on public.meeting_audio for select using (true);
drop policy if exists "ma write" on public.meeting_audio;
create policy "ma write" on public.meeting_audio for insert with check (true);
create index if not exists idx_ma_room on public.meeting_audio(room);

create table if not exists public.pautas (
  id uuid default gen_random_uuid() primary key,
  room text not null,
  owner_id text,
  titulo text not null,
  discussao text,
  decisoes text,
  acoes jsonb default '[]',
  status text default 'aberta',
  created_at timestamptz default now()
);
alter table public.pautas enable row level security;
drop policy if exists "p read" on public.pautas;
create policy "p read" on public.pautas for select using (true);
drop policy if exists "p write" on public.pautas;
create policy "p write" on public.pautas for insert with check (true);
drop policy if exists "p upd" on public.pautas;
create policy "p upd" on public.pautas for update using (true);
drop policy if exists "p del" on public.pautas;
create policy "p del" on public.pautas for delete using (true);
create index if not exists idx_pautas_owner on public.pautas(owner_id);
create index if not exists idx_pautas_room on public.pautas(room);