alter table public.summaries add column if not exists owner_id text;
alter table public.summaries add column if not exists owner_email text;

create table if not exists public.room_settings (
  room text primary key,
  mode text not null default 'moderated'
);
alter table public.room_settings enable row level security;
drop policy if exists "rs read" on public.room_settings;
create policy "rs read" on public.room_settings for select using (true);
drop policy if exists "rs write" on public.room_settings;
create policy "rs write" on public.room_settings for insert with check (true);
drop policy if exists "rs upd" on public.room_settings;
create policy "rs upd" on public.room_settings for update using (true);