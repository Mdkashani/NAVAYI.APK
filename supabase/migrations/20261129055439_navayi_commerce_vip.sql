create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists public.vip_plans (
  code text primary key,
  title text not null,
  duration_days integer not null check (duration_days > 0),
  price_usd numeric(12,2) not null check (price_usd > 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.wallet_addresses (
  asset_code text not null,
  network text not null,
  address text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (asset_code, network)
);

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null references public.vip_plans(code),
  asset_code text not null,
  network text not null,
  expected_usd numeric(12,2) not null check (expected_usd > 0),
  wallet_address text not null,
  tx_hash text,
  status text not null default 'pending'
    check (status in ('pending','submitted','confirmed','rejected','expired')),
  admin_note text,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  verified_at timestamptz
);

create index if not exists payment_orders_user_created_idx
  on public.payment_orders(user_id, created_at desc);
create index if not exists payment_orders_status_created_idx
  on public.payment_orders(status, created_at desc);

create table if not exists public.vip_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null references public.vip_plans(code),
  payment_order_id uuid not null unique references public.payment_orders(id),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'active'
    check (status in ('active','expired','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists vip_subscriptions_user_expiry_idx
  on public.vip_subscriptions(user_id, expires_at desc);

alter table public.vip_plans enable row level security;
alter table public.wallet_addresses enable row level security;
alter table public.payment_orders enable row level security;
alter table public.vip_subscriptions enable row level security;

drop policy if exists "active plans are readable" on public.vip_plans;
create policy "active plans are readable" on public.vip_plans
  for select to anon, authenticated using (is_active = true);
drop policy if exists "admins manage plans" on public.vip_plans;
create policy "admins manage plans" on public.vip_plans
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "active wallets are readable" on public.wallet_addresses;
create policy "active wallets are readable" on public.wallet_addresses
  for select to anon, authenticated using (is_active = true);
drop policy if exists "admins manage wallets" on public.wallet_addresses;
create policy "admins manage wallets" on public.wallet_addresses
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "users read own payment orders" on public.payment_orders;
create policy "users read own payment orders" on public.payment_orders
  for select to authenticated
  using (user_id = (select auth.uid())
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "users submit own pending payment order" on public.payment_orders;
create policy "users submit own pending payment order" on public.payment_orders
  for update to authenticated
  using (user_id = (select auth.uid()) and status = 'pending')
  with check (user_id = (select auth.uid()) and status = 'submitted'
    and tx_hash is not null and length(trim(tx_hash)) >= 8);

drop policy if exists "users read own subscriptions" on public.vip_subscriptions;
create policy "users read own subscriptions" on public.vip_subscriptions
  for select to authenticated
  using (user_id = (select auth.uid())
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.vip_plans, public.wallet_addresses to anon, authenticated;
grant select on public.payment_orders, public.vip_subscriptions to authenticated;
grant update (tx_hash, status, submitted_at) on public.payment_orders to authenticated;

create or replace function private.create_payment_order(
  p_plan_code text, p_asset_code text, p_network text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_plan public.vip_plans%rowtype;
  v_wallet public.wallet_addresses%rowtype;
  v_order_id uuid;
begin
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_plan from public.vip_plans
    where code = p_plan_code and is_active = true;
  if not found then raise exception 'PLAN_NOT_AVAILABLE'; end if;
  select * into v_wallet from public.wallet_addresses
    where asset_code = upper(p_asset_code)
      and network = p_network and is_active = true;
  if not found then raise exception 'WALLET_NOT_AVAILABLE'; end if;
  insert into public.payment_orders (
    user_id, plan_code, asset_code, network, expected_usd, wallet_address, status
  ) values (
    v_user_id, v_plan.code, upper(p_asset_code), v_wallet.network,
    v_plan.price_usd, v_wallet.address, 'pending'
  ) returning id into v_order_id;
  return v_order_id;
end;
$$;

revoke all on function private.create_payment_order(text,text,text) from public, anon;
grant execute on function private.create_payment_order(text,text,text) to authenticated;

create or replace function private.review_payment_order(
  p_order_id uuid, p_decision text, p_admin_note text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null
    or (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'admin' then
    raise exception 'ADMIN_REQUIRED';
  end if;
  if p_decision not in ('confirmed','rejected') then
    raise exception 'INVALID_DECISION';
  end if;
  update public.payment_orders
  set status = p_decision,
      admin_note = nullif(trim(p_admin_note), ''),
      verified_at = now()
  where id = p_order_id and status = 'submitted';
  if not found then raise exception 'ORDER_NOT_REVIEWABLE'; end if;
end;
$$;

revoke all on function private.review_payment_order(uuid,text,text) from public, anon;
grant execute on function private.review_payment_order(uuid,text,text) to authenticated;

create or replace function private.activate_subscription_on_confirmation()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_days integer;
  v_start timestamptz;
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    select duration_days into v_days from public.vip_plans
      where code = new.plan_code and is_active = true;
    if v_days is null then raise exception 'PLAN_NOT_AVAILABLE'; end if;
    select greatest(now(), coalesce(max(expires_at), now()))
      into v_start from public.vip_subscriptions
      where user_id = new.user_id and status = 'active';
    insert into public.vip_subscriptions (
      user_id, plan_code, payment_order_id, starts_at, expires_at, status
    ) values (
      new.user_id, new.plan_code, new.id, v_start,
      v_start + make_interval(days => v_days), 'active'
    );
  end if;
  return new;
end;
$$;

revoke all on function private.activate_subscription_on_confirmation() from public, anon, authenticated;
drop trigger if exists payment_order_confirmed_activate_vip on public.payment_orders;
create trigger payment_order_confirmed_activate_vip
after update of status on public.payment_orders
for each row execute function private.activate_subscription_on_confirmation();

insert into public.wallet_addresses(asset_code, network, address, is_active)
values
 ('BTC','Bitcoin','bc1qmzh3mzrq06dva6lw0gfnhkqy3fr7f77kc7xrp7',true),
 ('SOL','Solana','xTzEWFu4kd7GptMtAJa9ybF4yC696LejtvDZjheaEJY',true),
 ('TRX','TRON (TRC20)','TSt72mBbMeywdakgHWDpBNcmEB3qRXijrG',true),
 ('BNB','BNB Smart Chain (BEP20)','0xbc942Eb5FCFD557e86BA8205Fc99f9db9c6f1111',true),
 ('XRP','XRP Ledger','rpdvKhNUrrfQXjdBfpLqHnhqQSov9vbrvE',true),
 ('USDT','TRON (TRC20)','TSt72mBbMeywdakgHWDpBNcmEB3qRXijrG',true)
on conflict (asset_code, network) do update
set address = excluded.address, is_active = excluded.is_active;
