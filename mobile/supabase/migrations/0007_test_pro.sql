-- Team accounts may switch themselves to Pro without a purchase (testing).
-- Who is on the list is set in the database only, never in this repository.
create table public.testers (user_id uuid primary key references auth.users on delete cascade);
alter table public.testers enable row level security;
revoke all on public.testers from anon, authenticated;

create function public.can_test_pro() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.testers where user_id = auth.uid());
$$;

create function public.claim_test_pro() returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_test_pro() then return false; end if;
  insert into public.subscriptions (user_id, plan, expires_at, updated_at)
    values (auth.uid(), 'pro', now() + interval '1 year', now())
    on conflict (user_id) do update set plan = 'pro', expires_at = excluded.expires_at, updated_at = now();
  return true;
end $$;

revoke execute on function public.can_test_pro(), public.claim_test_pro() from public, anon;
grant execute on function public.can_test_pro(), public.claim_test_pro() to authenticated;
