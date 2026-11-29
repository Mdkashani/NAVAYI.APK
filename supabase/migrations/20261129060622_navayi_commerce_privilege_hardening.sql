revoke all on table
  public.vip_plans,
  public.wallet_addresses,
  public.payment_orders,
  public.vip_subscriptions
from anon, authenticated;

grant select on public.vip_plans, public.wallet_addresses to anon, authenticated;
grant select on public.payment_orders, public.vip_subscriptions to authenticated;

drop policy if exists "users submit own pending payment order" on public.payment_orders;
