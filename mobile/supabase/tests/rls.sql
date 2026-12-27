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
-- launch week: only approved, confirmed and launched addresses, once, at most 100
reset role;
insert into auth.users values ('00000000-0000-0000-0000-00000000000c', 'Mia@x.de', now()), ('00000000-0000-0000-0000-00000000000d', 'tom@x.de', null), ('00000000-0000-0000-0000-00000000000e', 'eva@x.de', now());
insert into beta_signups (email, confirmed_at, launch_sent_at) values ('mia@x.de', now(), null), ('tom@x.de', now(), now()), ('eva@x.de', now(), now()), ('neu@x.de', null, null);
do $$ begin
  assert beta_spot((select id from beta_signups where email = 'neu@x.de'), true) = 'open';
  assert beta_spot((select id from beta_signups where email = 'mia@x.de'), true) = 'ok';
  assert beta_spot((select id from beta_signups where email = 'tom@x.de'), true) = 'ok';
  assert beta_spot(gen_random_uuid(), true) = 'gone';
end $$;
set role authenticated;
select must_fail($q$select beta_spot(gen_random_uuid(), true)$q$);
select must_fail($q$select * from beta_signups$q$);
set test.uid = '00000000-0000-0000-0000-00000000000c';
do $$ begin assert start_trial() between now() + interval '71 hours' and now() + interval '73 hours', 'before the launch 3 days'; end $$;
reset role; update beta_signups set launch_sent_at = now() where email = 'mia@x.de'; set role authenticated;
do $$ begin assert start_trial() between now() + interval '167 hours' and now() + interval '169 hours', '7 days'; end $$;
reset role; update trials set ends_at = now() + interval '1 day' where user_id = '00000000-0000-0000-0000-00000000000c'; set role authenticated;
do $$ begin assert start_trial() < now() + interval '25 hours', 'only once'; end $$;
set test.uid = '00000000-0000-0000-0000-00000000000d';
do $$ begin assert start_trial() < now() + interval '73 hours', 'address not confirmed'; end $$;
set test.uid = '00000000-0000-0000-0000-00000000000e';
do $$ begin assert start_trial() < now() + interval '73 hours', 'no spot'; end $$;
-- the promised month of Pro
reset role;
insert into auth.users values ('00000000-0000-0000-0000-00000000000f', 'pro@x.de', now());
insert into beta_signups (email, confirmed_at, launch_sent_at, spot_at, spot_plan) values ('pro@x.de', now(), now(), now(), 'pro');
set role authenticated; set test.uid = '00000000-0000-0000-0000-00000000000f';
do $$ begin perform start_trial(); perform start_trial();
  assert (select plan from subscriptions) = 'pro' and (select expires_at from subscriptions) between now() + interval '27 days' and now() + interval '32 days', 'month of Pro';
end $$;
reset role;
delete from beta_signups where email = 'pro@x.de';
do $$ begin
  assert beta_spot((select id from beta_signups where email = 'mia@x.de'), false) = 'used';
  insert into beta_signups (email, confirmed_at) select 'p' || i || '@x.de', now() from generate_series(1, 99) i;
  assert (select count(*) from (select beta_spot(id, true) r from beta_signups where email like 'p%') x where r = 'ok') = 98;
  assert beta_spot((select id from beta_signups where email = 'eva@x.de'), true) = 'full';
end $$;
\echo ALL_RLS_TESTS_PASSED
