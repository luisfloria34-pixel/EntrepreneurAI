-- Public settings the app reads at the start (operator details, beta end, phone login). Values are set in the database only.
create table public.app_info (key text primary key, value text not null);
alter table public.app_info enable row level security;
revoke all on public.app_info from anon, authenticated;
grant select on public.app_info to anon, authenticated;
create policy read_all on public.app_info for select to anon, authenticated using (true);

-- During the beta every account may take Pro without a payment: at most 100 accounts, ends by itself at beta_until.
create or replace function public.can_test_pro() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    exists (select 1 from public.testers where user_id = auth.uid())
    or (coalesce((select value::timestamptz from public.app_info where key = 'beta_until'), '-infinity') > now()
        and (exists (select 1 from public.subscriptions where user_id = auth.uid()) or (select count(*) from public.subscriptions) < 100)));
$$;
create or replace function public.claim_test_pro() returns boolean language plpgsql security definer set search_path = '' as $$
declare ends timestamptz;
begin
  if not public.can_test_pro() then return false; end if;
  ends := case when exists (select 1 from public.testers where user_id = auth.uid()) then now() + interval '1 year'
          else (select value::timestamptz from public.app_info where key = 'beta_until') end;
  insert into public.subscriptions (user_id, plan, expires_at, updated_at) values (auth.uid(), 'pro', ends, now())
    on conflict (user_id) do update set plan = 'pro', expires_at = greatest(public.subscriptions.expires_at, excluded.expires_at), updated_at = now();
  return true;
end $$;
