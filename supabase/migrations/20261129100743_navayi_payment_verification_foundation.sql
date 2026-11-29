alter table public.payment_orders
  add column if not exists crypto_expected_amount numeric(36,18),
  add column if not exists crypto_price_usd numeric(30,12),
  add column if not exists crypto_quote_source text,
  add column if not exists crypto_quoted_at timestamptz,
  add column if not exists crypto_quote_expires_at timestamptz,
  add column if not exists verification_state text not null default 'not_started'
    check (verification_state in ('not_started','pending','verified','failed','manual_review')),
  add column if not exists verification_provider text,
  add column if not exists verification_error_code text,
  add column if not exists verification_confirmations integer,
  add column if not exists verification_checked_at timestamptz,
  add column if not exists verification_finalized_at timestamptz;

create table if not exists private.payment_verification_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.payment_orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tx_hash text not null,
  provider text not null,
  result text not null check (result in ('verified','pending','failed','manual_review')),
  error_code text,
  confirmations integer,
  verified_amount numeric(36,18),
  destination_match boolean,
  asset_match boolean,
  network_match boolean,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists payment_verification_attempts_order_created_idx
  on private.payment_verification_attempts(order_id, created_at desc);
revoke all on private.payment_verification_attempts from public, anon, authenticated;
grant select, insert on private.payment_verification_attempts to service_role;
grant usage on schema private to service_role;

create or replace function private.confirm_verified_payment(
  p_order_id uuid, p_tx_hash text, p_provider text, p_confirmations integer,
  p_verified_amount numeric, p_destination text, p_asset text, p_network text
) returns void
language plpgsql security definer set search_path = ''
as $$
declare v_order public.payment_orders%rowtype;
begin
  if current_user <> 'service_role' then raise exception 'SERVICE_ROLE_REQUIRED'; end if;
  select * into v_order from public.payment_orders where id = p_order_id for update;
  if not found or v_order.status <> 'submitted' then raise exception 'ORDER_NOT_SUBMITTED'; end if;
  if v_order.tx_hash is distinct from p_tx_hash then raise exception 'TX_HASH_MISMATCH'; end if;
  if v_order.crypto_expected_amount is null
     or p_verified_amount is distinct from v_order.crypto_expected_amount then
    raise exception 'AMOUNT_MISMATCH';
  end if;
  if v_order.wallet_address is distinct from p_destination then raise exception 'DESTINATION_MISMATCH'; end if;
  if v_order.asset_code is distinct from p_asset or v_order.network is distinct from p_network then
    raise exception 'ASSET_OR_NETWORK_MISMATCH';
  end if;
  if coalesce(p_confirmations, 0) < 1 then raise exception 'INSUFFICIENT_CONFIRMATIONS'; end if;
  update public.payment_orders
  set verification_state = 'verified', verification_provider = p_provider,
      verification_confirmations = p_confirmations, verification_checked_at = now(),
      verification_finalized_at = now(), verification_error_code = null,
      status = 'confirmed', verified_at = now()
  where id = p_order_id;
end;
$$;
revoke all on function private.confirm_verified_payment(uuid,text,text,integer,numeric,text,text,text)
  from public, anon, authenticated;
grant execute on function private.confirm_verified_payment(uuid,text,text,integer,numeric,text,text,text)
  to service_role;

create or replace function private.activate_subscription_on_confirmation()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_days integer; v_start timestamptz;
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    if new.verification_state is distinct from 'verified'
       or new.crypto_expected_amount is null or new.tx_hash is null then
      raise exception 'PAYMENT_NOT_VERIFIED';
    end if;
    select duration_days into v_days from public.vip_plans
      where code = new.plan_code and is_active = true;
    if v_days is null then raise exception 'PLAN_NOT_AVAILABLE'; end if;
    select greatest(now(), coalesce(max(expires_at), now())) into v_start
      from public.vip_subscriptions where user_id = new.user_id and status = 'active';
    insert into public.vip_subscriptions
      (user_id, plan_code, payment_order_id, starts_at, expires_at, status)
    values (new.user_id, new.plan_code, new.id, v_start,
      v_start + make_interval(days => v_days), 'active');
  end if;
  return new;
end;
$$;
revoke all on function private.activate_subscription_on_confirmation()
  from public, anon, authenticated;