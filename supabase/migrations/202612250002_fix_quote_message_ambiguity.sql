-- Fix PostgreSQL PL/pgSQL ambiguity between the quote_message column and
-- the owner_quote_project_request input parameter.
drop function if exists public.owner_quote_project_request(uuid, numeric, text);

create function public.owner_quote_project_request(
  target_request_id uuid,
  quote_amount numeric,
  p_quote_message text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  select role::text
    into caller_role
  from public.profiles
  where id = (select auth.uid())
    and active = true;

  if caller_role not in ('owner', 'admin') then
    raise exception 'Only the owner or an admin can send a quotation';
  end if;

  if quote_amount is null or quote_amount <= 0 then
    raise exception 'Enter a quotation amount greater than zero';
  end if;

  update public.project_requests as request_row
  set quoted_price = round(quote_amount, 2),
      quote_message = nullif(btrim(p_quote_message), ''),
      quoted_at = now(),
      responded_at = null,
      status = 'quoted'
  where request_row.id = target_request_id
    and request_row.status in ('requested', 'reviewing', 'quoted');

  if not found then
    raise exception 'Request not found or it can no longer be quoted';
  end if;
end;
$$;

revoke all on function public.owner_quote_project_request(uuid, numeric, text) from public, anon;
grant execute on function public.owner_quote_project_request(uuid, numeric, text) to authenticated;
