drop policy if exists "Studio members can post work" on public.work_posts;
create policy "Studio members can post work" on public.work_posts for insert with check (
  author_id = auth.uid() and exists (
    select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin')
  )
);

drop policy if exists "Studio members can manage work" on public.work_posts;
create policy "Studio members can manage work" on public.work_posts for update using (
  exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
) with check (
  exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
);

drop policy if exists "Studio members can delete work" on public.work_posts;
create policy "Studio members can delete work" on public.work_posts for delete using (
  exists (select 1 from public.profiles where id = auth.uid() and active = true and role in ('owner', 'admin'))
);
