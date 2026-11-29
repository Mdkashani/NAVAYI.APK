create unique index if not exists payment_orders_tx_hash_unique
  on public.payment_orders(tx_hash)
  where tx_hash is not null;
