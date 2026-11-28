update storage.buckets set public = true where id = 'chat-media';
drop policy if exists "chat read" on storage.objects;
create policy "chat read" on storage.objects for select using (bucket_id = 'chat-media');
drop policy if exists "chat upload" on storage.objects;
create policy "chat upload" on storage.objects for insert with check (bucket_id = 'chat-media');