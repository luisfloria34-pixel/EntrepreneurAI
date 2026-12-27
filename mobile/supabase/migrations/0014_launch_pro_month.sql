-- Whoever signed up while the website still promised 1 month of Pro gets exactly that with a spot. Everybody else: 1 week of Plus.
alter table public.beta_signups add column if not exists spot_plan text not null default 'plus' check (spot_plan in ('plus', 'pro'));
update public.beta_signups set spot_plan = 'pro' where created_at >= '2026-12-26 16:30+00' and created_at < '2026-12-27 14:04+00';

create or replace function public.start_trial() returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare ends timestamptz; spot text;
begin
  if auth.uid() is null then return null; end if;
  if not exists (select 1 from public.subscriptions where user_id = auth.uid() and expires_at > now()) then
    insert into public.trials (user_id) values (auth.uid()) on conflict (user_id) do nothing;
    -- only a confirmed address counts, and the update takes the spot exactly once
    update public.beta_signups set spot_used_at = now()
      where spot_at is not null and spot_used_at is null and launch_sent_at is not null
        and email = (select lower(u.email) from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null)
      returning spot_plan into spot;
    if spot = 'plus' then
      update public.trials set ends_at = greatest(ends_at, now() + interval '7 days') where user_id = auth.uid();
    elsif spot = 'pro' then
      insert into public.subscriptions (user_id, plan, expires_at, updated_at) values (auth.uid(), 'pro', now() + interval '1 month', now())
        on conflict (user_id) do update set plan = 'pro', expires_at = excluded.expires_at, updated_at = now();
    end if;
  end if;
  select ends_at into ends from public.trials where user_id = auth.uid();
  return ends;
end $$;
