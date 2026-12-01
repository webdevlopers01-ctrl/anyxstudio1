alter table public.project_requests
  add column if not exists reference_files jsonb not null default '[]'::jsonb;

drop policy if exists "Customers update their reference files" on public.project_requests;
create policy "Customers update their reference files"
on public.project_requests for update to authenticated
using (customer_id = (select auth.uid()))
with check (customer_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'anyx-uploads',
  'anyx-uploads',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload their ANYX files" on storage.objects;
create policy "Users upload their ANYX files"
on storage.objects for insert to authenticated
with check (bucket_id = 'anyx-uploads' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Users read their ANYX files" on storage.objects;
create policy "Users read their ANYX files"
on storage.objects for select to authenticated
using (
  bucket_id = 'anyx-uploads' and (
    (storage.foldername(name))[1] = (select auth.uid()::text)
    or exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin', 'artist'))
  )
);

drop policy if exists "Studio members upload work media" on storage.objects;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'work-media',
  'work-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Studio members upload work media" on storage.objects;
create policy "Studio members upload work media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'work-media'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin', 'artist'))
);
