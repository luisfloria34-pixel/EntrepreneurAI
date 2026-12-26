-- 3 days of Plus, once per account. Somebody with a running subscription does not use it up.
create table if not exists public.trials (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ends_at timestamptz not null default now() + interval '3 days'
);
alter table public.trials enable row level security;
create policy "own trial" on public.trials for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.start_trial() returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare ends timestamptz;
begin
  if auth.uid() is null then return null; end if;
  if not exists (select 1 from public.subscriptions where user_id = auth.uid() and expires_at > now()) then
    insert into public.trials (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  end if;
  select ends_at into ends from public.trials where user_id = auth.uid();
  return ends;
end $$;
revoke execute on function public.start_trial() from public, anon;
grant execute on function public.start_trial() to authenticated;

create or replace function public.use_coach(p_user uuid) returns integer
language plpgsql security definer set search_path to '' as $$
declare lim int; used int;
begin
  select case plan when 'pro' then 100 else 30 end into lim from public.subscriptions where user_id = p_user and expires_at > now();
  if lim is null and exists (select 1 from public.trials where user_id = p_user and ends_at > now()) then lim := 30; end if;
  lim := coalesce(lim, 3);
  insert into public.coach_usage (user_id, day, count) values (p_user, current_date, 1)
    on conflict (user_id, day) do update set count = public.coach_usage.count + 1 where public.coach_usage.count < lim
    returning count into used;
  if used is null then return -1; end if;
  return lim - used;
end $$;
