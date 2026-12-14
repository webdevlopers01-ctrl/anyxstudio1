-- Store managers can publish a product cover using the same protected media bucket.
drop policy if exists "Studio members upload work media" on storage.objects;

create policy "Studio members upload work media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'work-media'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
      and active = true
      and role in ('owner', 'admin', 'manager', 'store_manager', 'artist', 'designer', 'vfx_artist')
  )
);
