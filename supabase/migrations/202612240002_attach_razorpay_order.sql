create or replace function public.attach_anyx_razorpay_order(target_checkout_order_id uuid, target_razorpay_order_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if (select auth.uid()) is null then raise exception 'Sign in before attaching a payment order'; end if;
  if target_razorpay_order_id is null or length(target_razorpay_order_id) > 100 then raise exception 'Invalid Razorpay order id'; end if;
  update public.anyx_checkout_orders
    set razorpay_order_id = target_razorpay_order_id
    where id = target_checkout_order_id
      and customer_id = (select auth.uid())
      and status = 'created'
      and razorpay_order_id is null;
  if not found then raise exception 'Checkout order could not be linked'; end if;
end;
$$;
revoke all on function public.attach_anyx_razorpay_order(uuid, text) from public, anon;
grant execute on function public.attach_anyx_razorpay_order(uuid, text) to authenticated;
