-- Tabela de mensagens do chat
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  room text not null,
  sender text not null,
  type text not null default 'text',
  content text,
  file_name text,
  duration numeric default 0,
  client_id text,
  created_at timestamptz default now()
);
alter table public.messages enable row level security;
drop policy if exists "msg read" on public.messages;
create policy "msg read" on public.messages for select using (true);
drop policy if exists "msg insert" on public.messages;
create policy "msg insert" on public.messages for insert with check (true);

-- Tempo real
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;

-- Bucket público para áudios e arquivos
insert into storage.buckets (id, name, public) values ('chat-media','chat-media', true)
on conflict (id) do nothing;
drop policy if exists "chat read" on storage.objects;
create policy "chat read" on storage.objects for select using (bucket_id = 'chat-media');
drop policy if exists "chat upload" on storage.objects;
create policy "chat upload" on storage.objects for insert with check (bucket_id = 'chat-media');