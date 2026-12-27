-- The first 100 who sign up on the website and share the video get 1 week of Plus instead of 3 days.
-- The owner gives the spot in the dashboard. It counts from the first app start after the launch mail, once.
alter table public.beta_signups add column if not exists spot_at timestamptz, add column if not exists spot_used_at timestamptz;

create or replace function public.beta_spot(p_id uuid, p_on boolean) returns text
language plpgsql security definer set search_path to '' as $$
declare s public.beta_signups;
begin
  perform pg_advisory_xact_lock(hashtext('beta_spot'));
  select * into s from public.beta_signups where id = p_id for update;
  if s.id is null then return 'gone'; end if;
  if s.spot_used_at is not null then return 'used'; end if;
  if not p_on then update public.beta_signups set spot_at = null where id = p_id; return 'ok'; end if;
  if s.confirmed_at is null then return 'open'; end if;
  if s.spot_at is not null then return 'ok'; end if;
  if (select count(*) from public.beta_signups where spot_at is not null) >= 100 then return 'full'; end if;
  update public.beta_signups set spot_at = now() where id = p_id;
  return 'ok';
end $$;
revoke execute on function public.beta_spot(uuid, boolean) from public, anon, authenticated;
grant execute on function public.beta_spot(uuid, boolean) to service_role;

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
