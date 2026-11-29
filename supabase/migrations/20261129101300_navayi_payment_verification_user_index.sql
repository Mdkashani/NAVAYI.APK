create index if not exists payment_verification_attempts_user_created_idx
  on private.payment_verification_attempts(user_id, created_at desc);