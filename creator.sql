alter table public.lobby add column if not exists is_creator boolean default false;
alter table public.lobby add column if not exists user_id text;
update public.lobby l set is_creator = true
from (select room, min(created_at) mc from public.lobby group by room) x
where l.room = x.room and l.created_at = x.mc;