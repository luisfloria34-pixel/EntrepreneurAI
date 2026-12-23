-- 10 business models, course missions, goal/avatars/earnings
alter table public.profiles drop constraint profiles_business_model_check;
alter table public.profiles add constraint profiles_business_model_check check (business_model in ('L','O','S','T','W','D','P','H','R','C'));
alter table public.completions drop constraint completions_mission_check;
-- 1..7 basics, 100*course+lesson for the ten courses
alter table public.completions add constraint completions_mission_check
  check (mission between 1 and 7 or (mission between 101 and 1006 and mission % 100 between 1 and 6));
alter table public.profiles add column extra jsonb not null default '{}'
  check (jsonb_typeof(extra) = 'object' and octet_length(extra::text) <= 40000);
grant update (extra) on public.profiles to authenticated;
