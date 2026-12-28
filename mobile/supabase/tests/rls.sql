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
reset role;
do $$ begin
  assert (select count(*) from offer_uses where code = 'spot') = 1, 'use is kept';
  -- a launch mail older than 30 days no longer counts
  insert into auth.users values ('00000000-0000-0000-0000-00000000000f', 'alt@x.de', now());
  insert into beta_signups (email, confirmed_at, launch_sent_at, spot_at) values ('alt@x.de', now(), now() - interval '31 days', now());
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000f', true);
  assert start_trial() < now() + interval '73 hours', 'too late';
  delete from beta_signups where email = 'alt@x.de';
  insert into beta_signups (email, confirmed_at) select 'p' || i || '@x.de', now() from generate_series(1, 99) i;
  assert (select count(*) from (select beta_spot(id, true) r from beta_signups where email like 'p%') x where r = 'ok') = 98;
  assert beta_spot((select id from beta_signups where email = 'eva@x.de'), true) = 'full';
end $$;
-- shields: one missed day costs a shield, two are too many, day 7 brings a new one
insert into auth.users values ('00000000-0000-0000-0000-0000000000f1', 'f1@x.de', now()), ('00000000-0000-0000-0000-0000000000f2', 'f2@x.de', now()), ('00000000-0000-0000-0000-0000000000f3', 'f3@x.de', now());
update profiles set age_band = '16plus', display_name = 'Ana' where id = '00000000-0000-0000-0000-0000000000f1';
update profiles set age_band = '16plus', display_name = 'Bo' where id = '00000000-0000-0000-0000-0000000000f2';
update profiles set age_band = 'under16' where id = '00000000-0000-0000-0000-0000000000f3';
do $$ declare u uuid := '00000000-0000-0000-0000-0000000000f1'; p profiles;
begin
  perform move_flame(u, '2026-01-01', 0); perform move_flame(u, '2026-01-02', 0); perform move_flame(u, '2026-01-02', 0);
  select * into p from profiles where id = u; assert p.streak = 2 and p.shields = 1;
  perform move_flame(u, '2026-01-04', 0); select * into p from profiles where id = u; assert p.streak = 3 and p.shields = 0, 'shield used';
  perform move_flame(u, '2026-01-06', 0); select * into p from profiles where id = u; assert p.streak = 1 and p.shields = 0, 'no shield left';
  for i in 7..12 loop perform move_flame(u, ('2026-01-' || lpad(i::text, 2, '0'))::date, 0); end loop;
  select * into p from profiles where id = u; assert p.streak = 7 and p.shields = 1, 'a week brings a shield';
end $$;
set role authenticated;
select must_fail($q$select move_flame(auth.uid(), current_date, 0)$q$);
select must_fail($q$select * from friends$q$);
select must_fail($q$select * from friend_codes$q$);
select must_fail($q$update profiles set shields = 2$q$);
select set_config('test.uid', '00000000-0000-0000-0000-0000000000f3', false);
select must_fail($q$select friend_code()$q$);
select set_config('test.uid', '00000000-0000-0000-0000-0000000000f1', false);
select set_config('test.code', friend_code(), false);
do $$ begin
  assert friend_code() = current_setting('test.code') and length(friend_code()) = 8;
  assert add_friend(friend_code()) = 'self'; assert add_friend('ZZZZZZZZ') = 'unknown'; assert add_friend(null) = 'unknown';
  perform keep_streak(current_date);
end $$;
select set_config('test.uid', '00000000-0000-0000-0000-0000000000f2', false);
do $$ begin
  assert add_friend(lower(current_setting('test.code'))) = 'ok'; assert add_friend(current_setting('test.code')) = 'ok';
  assert (select count(*) = 1 and max(name) = 'Ana' and max(together) = 0 from my_friends());
  perform keep_streak(current_date);
  assert (select together = 1 and active = current_date from my_friends()), 'both were active';
end $$;
select set_config('test.uid', '00000000-0000-0000-0000-0000000000f3', false);
select must_fail($q$select add_friend('AAAAAAAA')$q$);
do $$ begin assert (select count(*) from my_friends()) = 0, 'others see nothing'; perform remove_friend('00000000-0000-0000-0000-0000000000f1'); end $$;
select set_config('test.uid', '00000000-0000-0000-0000-0000000000f1', false);
do $$ begin
  assert (select name = 'Bo' and flame = 1 and together = 1 from my_friends());
  perform remove_friend('00000000-0000-0000-0000-0000000000f2');
  assert (select count(*) from my_friends()) = 0 and friend_code() <> current_setting('test.code'), 'old code is dead';
end $$;
reset role;
\echo ALL_RLS_TESTS_PASSED
