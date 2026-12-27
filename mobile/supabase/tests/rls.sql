\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
create function public.must_fail(q text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then return; end;
  raise exception 'should have failed: %', q;
end $$;
grant execute on function public.must_fail(text) to authenticated;
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
do $$ begin assert (select count(*) from profiles) = 1, 'sees only own'; end $$;
select must_fail($q$update profiles set xp = 999$q$);
select must_fail($q$update profiles set parent_consent_at = now()$q$);
select must_fail($q$insert into subscriptions values (auth.uid(), 'pro', now() + interval '1 year')$q$);
select must_fail($q$select use_coach(auth.uid())$q$);
select must_fail($q$insert into posts (body) values ('Hallo zusammen')$q$);
update profiles set age_band = '16plus', rules_accepted_at = now(), display_name = 'Mia';
select must_fail($q$update profiles set age_band = 'under16'$q$);
select must_fail($q$insert into posts (body) values ('ruf an 0151 23456789')$q$);
select must_fail($q$insert into posts (body) values ('mail a@b.de')$q$);
insert into posts (body) values ('Erster Auftrag geschafft!');
do $$ declare p profiles; begin
  p := complete_mission(1, current_date - 1); assert p.streak = 1 and p.xp = 50;
  p := complete_mission(2, current_date);     assert p.streak = 2 and p.xp = 100;
  p := complete_mission(2, current_date);     assert p.xp = 100, 'no double xp';
end $$;
select must_fail($q$select complete_mission(3, current_date - 30)$q$);
select must_fail($q$select complete_mission(8, current_date)$q$);
select must_fail($q$select complete_mission(1007, current_date)$q$);
do $$ declare p profiles; begin p := complete_mission(1006, current_date); assert p.xp = 150; p := complete_mission(16, current_date); assert p.xp = 200; end $$;
-- the flame: a training counts once a day, a guest streak moves over once and only to a fresh account
do $$ begin perform keep_streak(current_date); assert (select streak from profiles) = 2, 'same day counts once'; end $$;
do $$ begin perform keep_streak(current_date + 1); assert (select streak from profiles) = 3; end $$;
do $$ begin perform keep_streak(current_date, 25); assert (select streak from profiles) = 3, 'no jump with a running streak'; end $$;
select must_fail($q$select keep_streak(current_date - 5)$q$);
update profiles set business_model = 'H', extra = '{"goal":{"text":"Porsche 911"}}';
select must_fail($q$update profiles set business_model = 'Z'$q$);
select must_fail($q$update profiles set extra = '[1]'$q$);
select must_fail($q$update profiles set extra = jsonb_build_object('x', repeat('a', 50000))$q$);
select must_fail($q$select complete_mission(3, current_date, 'someone-else/x.jpg')$q$);
set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ begin assert (select count(*) from posts) = 1; end $$;
insert into blocks (blocked_id) values ('00000000-0000-0000-0000-00000000000a');
do $$ begin assert (select count(*) from posts) = 0, 'blocked hidden'; end $$;
reset role;
set role service_role;
do $$ begin
  assert use_coach('00000000-0000-0000-0000-00000000000a') = 2;
  assert use_coach('00000000-0000-0000-0000-00000000000a') = 1;
  assert use_coach('00000000-0000-0000-0000-00000000000a') = 0;
  assert use_coach('00000000-0000-0000-0000-00000000000a') = -1, 'free limit';
end $$;
\echo ALL_RLS_TESTS_PASSED
