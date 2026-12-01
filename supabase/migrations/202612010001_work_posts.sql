create table if not exists public.work_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 100),
  category text not null default 'Creative work' check (char_length(category) between 2 and 60),
  description text not null default '' check (char_length(description) <= 700),
  media_url text check (media_url is null or char_length(media_url) <= 1200),
  created_at timestamptz not null default now()
);

create index if not exists work_posts_created_at_idx on public.work_posts(created_at desc);
alter table public.work_posts enable row level security;

drop policy if exists "Anyone can read published work" on public.work_posts;
create policy "Anyone can read published work" on public.work_posts for select using (true);

drop policy if exists "Studio members can post work" on public.work_posts;
create policy "Studio members can post work" on public.work_posts for insert with check (
  author_id = auth.uid() and exists (
    select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin', 'artist')
  )
);

drop policy if exists "Studio members can manage work" on public.work_posts;
create policy "Studio members can manage work" on public.work_posts for update using (
  author_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
) with check (
  author_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
);

drop policy if exists "Studio members can delete work" on public.work_posts;
create policy "Studio members can delete work" on public.work_posts for delete using (
  author_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
);
