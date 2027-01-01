-- KrishiVerse | Per-account daily AI usage quota
-- Paste and run this once in your Supabase Dashboard -> SQL Editor.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null default current_date,
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

alter table public.ai_usage enable row level security;

-- Users can only read their own quota row (never mutate directly from client)
drop policy if exists "ai_usage_select_own" on public.ai_usage;
create policy "ai_usage_select_own"
  on public.ai_usage
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Atomic quota check + increment executed server-side via user session
create or replace function public.consume_ai_quota(p_limit integer default 10)
returns table (
  allowed boolean,
  used integer,
  limit_count integer,
  remaining integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := current_date;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.ai_usage (user_id, usage_date, count, updated_at)
  values (v_uid, v_today, 0, now())
  on conflict (user_id, usage_date) do nothing;

  update public.ai_usage
  set count = count + 1,
      updated_at = now()
  where user_id = v_uid
    and usage_date = v_today
    and count < p_limit
  returning count into v_count;

  if found then
    return query select true, v_count, p_limit, greatest(0, p_limit - v_count);
  else
    select count into v_count
    from public.ai_usage
    where user_id = v_uid
      and usage_date = v_today;
    return query select false, coalesce(v_count, p_limit), p_limit, 0;
  end if;
end;
$$;

revoke execute on function public.consume_ai_quota(integer) from public, anon;
grant execute on function public.consume_ai_quota(integer) to authenticated;
