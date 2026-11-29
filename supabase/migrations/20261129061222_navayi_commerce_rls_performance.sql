drop policy if exists "admins manage plans" on public.vip_plans;
drop policy if exists "admins manage wallets" on public.wallet_addresses;

drop policy if exists "users read own payment orders" on public.payment_orders;
create policy "users read own payment orders" on public.payment_orders
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "users read own subscriptions" on public.vip_subscriptions;
create policy "users read own subscriptions" on public.vip_subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()));

create index if not exists payment_orders_plan_code_idx
  on public.payment_orders(plan_code);
create index if not exists vip_subscriptions_plan_code_idx
  on public.vip_subscriptions(plan_code);
