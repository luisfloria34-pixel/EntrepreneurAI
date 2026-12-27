-- Everybody with a spot gets 1 week of Plus. No month of Pro for early sign-ups (undoes 0014).
create or replace function public.start_trial() returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare ends timestamptz; spot uuid;
begin
  if auth.uid() is null then return null; end if;
  if not exists (select 1 from public.subscriptions where user_id = auth.uid() and expires_at > now()) then
    insert into public.trials (user_id) values (auth.uid()) on conflict (user_id) do nothing;
    -- only a confirmed address counts, and the update takes the spot exactly once
    update public.beta_signups set spot_used_at = now()
      where spot_at is not null and spot_used_at is null and launch_sent_at is not null
        and email = (select lower(u.email) from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null)
      returning id into spot;
    if spot is not null then
      update public.trials set ends_at = greatest(ends_at, now() + interval '7 days') where user_id = auth.uid();
    end if;
  end if;
  select ends_at into ends from public.trials where user_id = auth.uid();
  return ends;
end $$;
alter table public.beta_signups drop column if exists spot_plan;
