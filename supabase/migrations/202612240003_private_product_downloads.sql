-- Private paid-download storage for ANYX shop products.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-downloads', 'product-downloads', false, 104857600,
  array['application/zip','application/x-zip-compressed','application/pdf','application/octet-stream','image/png','image/jpeg','video/mp4'])
on conflict (id) do update set public = false, file_size_limit = 104857600,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "ANYX managers upload product downloads" on storage.objects;
create policy "ANYX managers upload product downloads" on storage.objects
for insert to authenticated
with check (bucket_id = 'product-downloads' and public.is_admin());

drop policy if exists "Customers download purchased ANYX products" on storage.objects;
create policy "Customers download purchased ANYX products" on storage.objects
for select to authenticated
using (
  bucket_id = 'product-downloads'
  and exists (
    select 1 from public.product_items pi
    where pi.file_path = storage.objects.name
      and (
        exists (select 1 from public.anyx_customer_inventory inv
          where inv.product_id = pi.product_id and inv.customer_id = (select auth.uid()))
        or exists (select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
          where oi.product_id = pi.product_id and o.customer_id = (select auth.uid())
            and o.status in ('paid','delivered'))
      )
  )
);

drop policy if exists "ANYX managers manage product item records" on public.product_items;
create policy "ANYX managers manage product item records" on public.product_items
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ANYX customers read purchased product items" on public.product_items;
create policy "ANYX customers read purchased product items" on public.product_items
for select to authenticated
using (
  exists (select 1 from public.anyx_customer_inventory inv
    where inv.product_id = product_items.product_id and inv.customer_id = (select auth.uid()))
  or exists (select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
    where oi.product_id = product_items.product_id and o.customer_id = (select auth.uid())
      and o.status in ('paid','delivered'))
);
