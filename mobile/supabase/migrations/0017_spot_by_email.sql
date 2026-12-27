-- A spot given in the dashboard counts by email address: 7 days of Plus from the first app start, within 30 days of the launch mail, once per account.
-- Works next to redeem_code (one code for everybody). Only reads beta_signups; what was used is kept in offer_uses.
create table if not exists public.offer_uses (user_id uuid primary key references auth.users(id) on delete cascade, code text not null, used_at timestamptz not null default now());
alter table public.offer_uses enable row level security;
revoke all on public.offer_uses from public, anon, authenticated;

create or replace function public.start_trial() returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare me uuid := auth.uid(); ends timestamptz;
begin
  if me is null then return null; end if;
  if not exists (select 1 from public.subscriptions where user_id = me and expires_at > now()) then
    insert into public.trials (user_id) values (me) on conflict (user_id) do nothing;
    -- only a confirmed address counts; the primary key of offer_uses lets it happen once
    insert into public.offer_uses (user_id, code)
      select me, 'spot' from public.beta_signups s join auth.users u on lower(u.email) = s.email
      where u.id = me and u.email_confirmed_at is not null and s.spot_at is not null and s.spot_used_at is null
        and s.launch_sent_at between now() - interval '30 days' and now()
      on conflict (user_id) do nothing;
    if found then
      update public.trials set ends_at = greatest(ends_at, now() + interval '7 days') where user_id = me;
    end if;
  end if;
  select ends_at into ends from public.trials where user_id = me;
  return ends;
end $$;
revoke execute on function public.start_trial() from public, anon;
grant execute on function public.start_trial() to authenticated;
