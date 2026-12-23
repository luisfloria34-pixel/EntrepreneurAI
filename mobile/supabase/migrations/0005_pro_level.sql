-- shared pro level: missions 11..16
alter table public.completions drop constraint completions_mission_check;
alter table public.completions add constraint completions_mission_check
  check (mission between 1 and 7 or mission between 11 and 16 or (mission between 101 and 1006 and mission % 100 between 1 and 6));
