alter table public.payment_orders
  add column if not exists currency_code text not null default 'USD',
  add column if not exists display_amount numeric(18,6),
  add column if not exists fx_rate numeric(24,12),
  add column if not exists fx_rate_date date,
  add column if not exists fx_source text;

alter table public.payment_orders
  add constraint payment_orders_currency_code_check
  check (currency_code ~ '^[A-Z]{3}$')
  not valid;

alter table public.payment_orders
  validate constraint payment_orders_currency_code_check;

comment on column public.payment_orders.expected_usd is 'Canonical plan price in USD; never replaced by display currency.';
comment on column public.payment_orders.display_amount is 'Display-currency snapshot calculated at order creation.';
comment on column public.payment_orders.fx_rate is 'USD to selected fiat currency reference rate snapshot.';
comment on column public.payment_orders.fx_rate_date is 'Effective date returned by the FX provider.';
comment on column public.payment_orders.fx_source is 'Attribution for the FX reference rate.';
