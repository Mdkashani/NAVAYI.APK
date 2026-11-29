create or replace function private.confirm_verified_payment(
  p_order_id uuid, p_tx_hash text, p_provider text, p_confirmations integer,
  p_verified_amount numeric, p_destination text, p_asset text, p_network text
) returns void
language plpgsql security definer set search_path = ''
as $$
declare v_order public.payment_orders%rowtype;
begin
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