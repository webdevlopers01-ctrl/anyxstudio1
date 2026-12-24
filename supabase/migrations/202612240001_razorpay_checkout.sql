-- Secure ANYX storefront checkout using Razorpay Orders API.
create table if not exists public.anyx_checkout_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'created' check (status in ('created','paid','failed')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.anyx_checkout_items (
  id uuid primary key default gen_random_uuid(),
  checkout_order_id uuid not null references public.anyx_checkout_orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  product_name text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null default 1 check (quantity = 1),
  unique(checkout_order_id, product_id)
);
create table if not exists public.anyx_customer_inventory (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id),
  checkout_order_id uuid not null references public.anyx_checkout_orders(id) on delete cascade,
  granted_at timestamptz not null default now(),
  unique(customer_id, product_id, checkout_order_id)
);
create index if not exists anyx_checkout_orders_customer_created_idx on public.anyx_checkout_orders(customer_id, created_at desc);
create index if not exists anyx_checkout_items_order_idx on public.anyx_checkout_items(checkout_order_id);
create index if not exists anyx_customer_inventory_customer_idx on public.anyx_customer_inventory(customer_id, granted_at desc);

alter table public.anyx_checkout_orders enable row level security;
alter table public.anyx_checkout_items enable row level security;
alter table public.anyx_customer_inventory enable row level security;
drop policy if exists "Customers read their checkout orders" on public.anyx_checkout_orders;
create policy "Customers read their checkout orders" on public.anyx_checkout_orders for select to authenticated using (customer_id = (select auth.uid()));
drop policy if exists "Customers read their checkout items" on public.anyx_checkout_items;
create policy "Customers read their checkout items" on public.anyx_checkout_items for select to authenticated using (exists(select 1 from public.anyx_checkout_orders o where o.id = checkout_order_id and o.customer_id = (select auth.uid())));
drop policy if exists "Customers read their inventory" on public.anyx_customer_inventory;
create policy "Customers read their inventory" on public.anyx_customer_inventory for select to authenticated using (customer_id = (select auth.uid()));

create or replace function public.create_anyx_checkout_order(product_ids uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_customer uuid := auth.uid();
  v_order_id uuid;
  v_total numeric(12,2);
  v_count integer;
begin
  if v_customer is null then raise exception 'Sign in before checkout'; end if;
  if product_ids is null or cardinality(product_ids) = 0 or cardinality(product_ids) > 30 then raise exception 'Cart is empty or contains too many products'; end if;
  if (select count(distinct x) from unnest(product_ids) x) <> cardinality(product_ids) then raise exception 'Duplicate cart products are not allowed'; end if;
  select count(*), coalesce(sum(p.price),0) into v_count, v_total
  from public.products p
  where p.id = any(product_ids) and p.status = 'published' and p.price is not null and p.price > 0;
  if v_count <> cardinality(product_ids) then raise exception 'One or more products are unavailable'; end if;
  insert into public.anyx_checkout_orders(customer_id, amount_paise, currency, status)
  values(v_customer, round(v_total * 100)::bigint, 'INR', 'created')
  returning id into v_order_id;
  insert into public.anyx_checkout_items(checkout_order_id, product_id, product_name, unit_price)
  select v_order_id, p.id, p.name, p.price from public.products p
  where p.id = any(product_ids) and p.status = 'published';
  return jsonb_build_object('id', v_order_id, 'amount_paise', round(v_total * 100)::bigint, 'currency', 'INR');
end;
$$;
revoke all on function public.create_anyx_checkout_order(uuid[]) from public, anon;
grant execute on function public.create_anyx_checkout_order(uuid[]) to authenticated;

create or replace function public.mark_anyx_checkout_paid(target_checkout_order_id uuid, target_razorpay_order_id text, target_payment_id text)
returns void language plpgsql security definer set search_path = public as $$
declare v_order public.anyx_checkout_orders%rowtype;
begin
  select * into v_order from public.anyx_checkout_orders where id = target_checkout_order_id for update;
  if not found then raise exception 'Checkout order not found'; end if;
  if v_order.razorpay_order_id is distinct from target_razorpay_order_id then raise exception 'Razorpay order does not match'; end if;
  if v_order.status = 'paid' then
    if v_order.razorpay_payment_id = target_payment_id then return; end if;
    raise exception 'Checkout order already paid with another payment';
  end if;
  update public.anyx_checkout_orders set status = 'paid', razorpay_payment_id = target_payment_id, paid_at = now()
  where id = target_checkout_order_id;
  insert into public.anyx_customer_inventory(customer_id, product_id, checkout_order_id)
  select v_order.customer_id, i.product_id, v_order.id
  from public.anyx_checkout_items i where i.checkout_order_id = v_order.id
  on conflict (customer_id, product_id, checkout_order_id) do nothing;
end;
$$;
revoke all on function public.mark_anyx_checkout_paid(uuid, text, text) from public, anon, authenticated;
grant execute on function public.mark_anyx_checkout_paid(uuid, text, text) to service_role;
