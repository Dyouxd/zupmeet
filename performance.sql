alter table public.summaries add column if not exists owner_id text;
alter table public.summaries add column if not exists owner_email text;
alter table public.scheduled_meetings add column if not exists host_id text;
alter table public.scheduled_meetings add column if not exists host_email text;

create index if not exists idx_messages_room on public.messages(room);
create index if not exists idx_lobby_room on public.lobby(room);
create index if not exists idx_summaries_owner on public.summaries(owner_id);
create index if not exists idx_sched_host on public.scheduled_meetings(host_id);