create table if not exists private.ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default (timezone('utc', now())::date),
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, usage_date)
);
create index if not exists ai_usage_daily_usage_date_idx
  on private.ai_usage_daily(usage_date);
revoke all on private.ai_usage_daily from public, anon, authenticated;
grant select, insert, update on private.ai_usage_daily to service_role;

create or replace function public.reserve_navayi_ai_usage(
  p_user_id uuid,
  p_daily_limit integer
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare v_count integer;
begin
  if p_user_id is null or p_daily_limit < 1 or p_daily_limit > 500 then
    raise exception 'INVALID_AI_QUOTA';
  end if;
  insert into private.ai_usage_daily(user_id, usage_date, request_count)
  values (p_user_id, timezone('utc', now())::date, 1)
  on conflict (user_id, usage_date) do update
    set request_count = private.ai_usage_daily.request_count + 1
    where private.ai_usage_daily.request_count < p_daily_limit
  returning request_count into v_count;
  if v_count is null then raise exception 'AI_DAILY_LIMIT_REACHED'; end if;
  return v_count;
end;
$$;
revoke all on function public.reserve_navayi_ai_usage(uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_navayi_ai_usage(uuid,integer) to service_role;