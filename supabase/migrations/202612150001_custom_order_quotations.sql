-- Owner quotation workflow for customer-submitted custom project requests.
-- Apply this migration in the Supabase SQL Editor before using quote actions.
alter table public.project_requests
  add column if not exists quoted_price numeric(12,2),
  add column if not exists quote_message text,
  add column if not exists quoted_at timestamptz,
  add column if not exists responded_at timestamptz;
-- Link older guest requests to a matching existing customer account where the
-- submitted email exactly matches the account email.
update public.project_requests r
set customer_id = u.id
from auth.users u
join public.profiles p on p.id = u.id
where r.customer_id is null
  and r.email is not null
  and lower(btrim(r.email)) = lower(btrim(u.email))
  and p.active = true
  and p.role::text = 'customer';

alter table public.project_requests drop constraint if exists project_requests_status_check;
alter table public.project_requests add constraint project_requests_status_check
  check (status in ('requested', 'reviewing', 'quoted', 'accepted', 'declined', 'rejected', 'assigned', 'in_progress', 'review', 'revision', 'completed'));
drop policy if exists "owner and admins view project requests" on public.project_requests;
create policy "owner and admins view project requests" on public.project_requests for select to authenticated
using (exists (select 1 from public.profiles where id = (select auth.uid()) and active = true and role::text in ('owner', 'admin', 'manager', 'store_manager', 'support')));
drop policy if exists "owner and admins update project requests" on public.project_requests;
create policy "owner and admins update project requests" on public.project_requests for update to authenticated
using (exists (select 1 from public.profiles where id = (select auth.uid()) and active = true and role in ('owner', 'admin')))
with check (exists (select 1 from public.profiles where id = (select auth.uid()) and active = true and role in ('owner', 'admin')));

create or replace function public.guard_customer_project_request_updates()
returns trigger language plpgsql security definer set search_path = public as $$
declare caller_role text; allow_quote_response text;
begin
  select role::text into caller_role from public.profiles where id = (select auth.uid()) and active = true;
  if caller_role in ('owner', 'admin') then return new; end if;
  allow_quote_response := current_setting('anyx.allow_project_quote_response', true);
  if allow_quote_response = 'on' then
    if old.status <> 'quoted' or new.status not in ('accepted', 'declined')
       or new.id is distinct from old.id or new.customer_id is distinct from old.customer_id
       or new.customer_name is distinct from old.customer_name or new.email is distinct from old.email
       or new.service is distinct from old.service or new.game is distinct from old.game
       or new.deadline is distinct from old.deadline or new.requirements is distinct from old.requirements
       or new.reference_files is distinct from old.reference_files or new.quoted_price is distinct from old.quoted_price
       or new.quote_message is distinct from old.quote_message or new.quoted_at is distinct from old.quoted_at
       or new.created_at is distinct from old.created_at then raise exception 'Invalid customer quote response'; end if;
    return new;
  end if;
  if new.id is distinct from old.id or new.customer_id is distinct from old.customer_id
     or new.customer_name is distinct from old.customer_name or new.email is distinct from old.email
     or new.service is distinct from old.service or new.game is distinct from old.game
     or new.deadline is distinct from old.deadline or new.requirements is distinct from old.requirements
     or new.status is distinct from old.status or new.quoted_price is distinct from old.quoted_price
     or new.quote_message is distinct from old.quote_message or new.quoted_at is distinct from old.quoted_at
     or new.responded_at is distinct from old.responded_at or new.created_at is distinct from old.created_at then
    raise exception 'Customers can only update reference attachments on their request';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_customer_project_request_updates on public.project_requests;
create trigger guard_customer_project_request_updates before update on public.project_requests
for each row execute function public.guard_customer_project_request_updates();

create or replace function public.owner_quote_project_request(target_request_id uuid, quote_amount numeric, quote_message text default null)
returns void language plpgsql security definer set search_path = public as $$
declare caller_role text;
begin
  select role::text into caller_role from public.profiles where id = (select auth.uid()) and active = true;
  if caller_role not in ('owner', 'admin') then raise exception 'Only the owner or an admin can send a quotation'; end if;
  if quote_amount is null or quote_amount <= 0 then raise exception 'Enter a quotation amount greater than zero'; end if;
  update public.project_requests set quoted_price = round(quote_amount, 2),
    quote_message = nullif(btrim(quote_message), ''), quoted_at = now(), responded_at = null, status = 'quoted'
  where id = target_request_id and status in ('requested', 'reviewing', 'quoted');
  if not found then raise exception 'Request not found or it can no longer be quoted'; end if;
end;
$$;

create or replace function public.owner_reject_project_request(target_request_id uuid, rejection_message text default null)
returns void language plpgsql security definer set search_path = public as $$
declare caller_role text;
begin
  select role::text into caller_role from public.profiles where id = (select auth.uid()) and active = true;
  if caller_role not in ('owner', 'admin') then raise exception 'Only the owner or an admin can reject a request'; end if;
  update public.project_requests set status = 'rejected', quote_message = nullif(btrim(rejection_message), ''), responded_at = now()
  where id = target_request_id and status in ('requested', 'reviewing', 'quoted');
  if not found then raise exception 'Request not found or it can no longer be rejected'; end if;
end;
$$;

create or replace function public.respond_to_project_quote(target_request_id uuid, accept_quote boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if (select auth.uid()) is null then raise exception 'Sign in to respond to this quotation'; end if;
  perform set_config('anyx.allow_project_quote_response', 'on', true);
  update public.project_requests set status = case when accept_quote then 'accepted' else 'declined' end, responded_at = now()
  where id = target_request_id and customer_id = (select auth.uid()) and status = 'quoted' and quoted_price is not null;
  if not found then raise exception 'This quotation is no longer available'; end if;
end;
$$;
revoke all on function public.owner_quote_project_request(uuid, numeric, text) from public, anon;
revoke all on function public.owner_reject_project_request(uuid, text) from public, anon;
revoke all on function public.respond_to_project_quote(uuid, boolean) from public, anon;
grant execute on function public.owner_quote_project_request(uuid, numeric, text) to authenticated;
grant execute on function public.owner_reject_project_request(uuid, text) to authenticated;
grant execute on function public.respond_to_project_quote(uuid, boolean) to authenticated;
