-- Let all roles that can enter the admin workspace read incoming custom requests.
-- Quotation and rejection remain restricted to owner/admin through their RPC functions.
drop policy if exists "owner and admins view project requests" on public.project_requests;
create policy "owner and admins view project requests"
on public.project_requests for select to authenticated
using (
  exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and active = true
      and role::text in ('owner', 'admin', 'manager', 'store_manager', 'support')
  )
);
