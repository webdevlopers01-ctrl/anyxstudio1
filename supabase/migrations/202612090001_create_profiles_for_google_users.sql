-- Every Google-authenticated user needs a profile record for role routing.
-- Without this trigger, the client can only fall back to the generic customer UI.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.email),
    'customer'::public.user_role,
    true
  )
  on conflict (id) do update
    set full_name = coalesce(public.profiles.full_name, excluded.full_name),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Repair accounts that authenticated before the trigger was present.
insert into public.profiles (id, full_name, role, active)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', u.email),
  'customer'::public.user_role,
  true
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;
