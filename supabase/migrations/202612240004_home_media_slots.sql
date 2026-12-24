-- Fixed owner-managed homepage image slots: 18 cards + 8 logos.
create table if not exists public.home_media_slots (
  id uuid primary key default gen_random_uuid(),
  section_key text not null check (section_key in ('card','logo')),
  slot_number integer not null,
  image_url text not null,
  storage_path text not null,
  updated_at timestamptz not null default now(),
  constraint home_media_slots_slot_range check (
    (section_key = 'card' and slot_number between 1 and 18)
    or (section_key = 'logo' and slot_number between 1 and 8)
  ),
  constraint home_media_slots_section_slot_unique unique (section_key, slot_number)
);

alter table public.home_media_slots enable row level security;
drop policy if exists "Anyone can view homepage media slots" on public.home_media_slots;
create policy "Anyone can view homepage media slots" on public.home_media_slots
for select to anon, authenticated using (true);
drop policy if exists "ANYX owners manage homepage media slots" on public.home_media_slots;
create policy "ANYX owners manage homepage media slots" on public.home_media_slots
for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work-media', 'work-media', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

drop policy if exists "ANYX managers upload homepage media" on storage.objects;
create policy "ANYX managers upload homepage media" on storage.objects
for insert to authenticated
with check (bucket_id = 'work-media' and public.is_admin());
drop policy if exists "ANYX managers delete homepage media" on storage.objects;
create policy "ANYX managers delete homepage media" on storage.objects
for delete to authenticated
using (bucket_id = 'work-media' and public.is_admin());
