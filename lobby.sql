create table if not exists public.lobby (
  id uuid default gen_random_uuid() primary key,
  room text not null,
  name text not null,
  status text not null default 'waiting',
  is_admin boolean not null default false,
  created_at timestamptz default now(),
  unique (room, name)
);
alter table public.lobby enable row level security;
drop policy if exists "lobby read" on public.lobby;
create policy "lobby read" on public.lobby for select using (true);
drop policy if exists "lobby write" on public.lobby;
create policy "lobby write" on public.lobby for insert with check (true);
drop policy if exists "lobby upd" on public.lobby;
create policy "lobby upd" on public.lobby for update using (true);
drop policy if exists "lobby del" on public.lobby;
create policy "lobby del" on public.lobby for delete using (true);
do $$ begin
  alter publication supabase_realtime add table public.lobby;
exception when duplicate_object then null; end $$;