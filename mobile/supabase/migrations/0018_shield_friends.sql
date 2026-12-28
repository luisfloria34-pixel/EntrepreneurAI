-- 1. Shields: a missed day costs a shield instead of the flame. Everybody starts with one, every 7 days bring another, two at most.
alter table public.profiles add column if not exists shields int not null default 1 check (shields between 0 and 2);

-- the only place that moves a flame; called by the functions below, never by a client
create or replace function public.move_flame(p_id uuid, p_day date, p_xp int) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.profiles; missed int; s int; k int;
begin
  select * into p from public.profiles where id = p_id for update;
  if p.id is null then return; end if;
  s := p.streak; k := p.shields;
  if p.last_day is null then s := 1;
  elsif p_day > p.last_day then
    missed := p_day - p.last_day - 1;
    if missed <= k then
      s := s + 1; k := k - missed;
      if s % 7 = 0 then k := least(2, k + 1); end if;
    else s := 1; end if;
  end if;
  update public.profiles set xp = xp + p_xp, streak = s, shields = k, last_day = greatest(coalesce(last_day, p_day), p_day) where id = p_id;
end $$;
revoke execute on function public.move_flame(uuid, date, int) from public, anon, authenticated;

create or replace function public.complete_mission(p_mission integer, p_day date, p_proof text default null, p_note text default null)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare p public.profiles; added int;
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad_day'; end if;
  if p_proof is not null and split_part(p_proof, '/', 1) <> auth.uid()::text then raise exception 'bad_path'; end if;
  perform 1 from public.profiles where id = auth.uid() for update;
  insert into public.completions (user_id, mission, day, proof_path, note) values (auth.uid(), p_mission, p_day, p_proof, left(p_note, 500))
    on conflict do nothing;
  get diagnostics added = row_count;
  if added = 1 then perform public.move_flame(auth.uid(), p_day, 50); end if;
  select * into p from public.profiles where id = auth.uid();
  return p;
end $$;

create or replace function public.keep_streak(p_day date, p_start int default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if p_day is null or p_day not between current_date - 1 and current_date + 1 then raise exception 'bad_day'; end if;
  if p_start is not null then
    update public.profiles set streak = greatest(streak, least(p_start, 60)), last_day = greatest(coalesce(last_day, p_day), p_day)
      where id = auth.uid() and streak <= 1 and created_at > now() - interval '1 day';
    return;
  end if;
  perform public.move_flame(auth.uid(), p_day, 0);
end $$;

-- 2. Friends: connected by a code. They see the first name and the flame, nothing else. No messages, no search.
create table public.friends (
  a uuid not null references public.profiles on delete cascade,
  b uuid not null references public.profiles on delete cascade,
  streak int not null default 0, -- days on which both were active, in a row
  last_day date,
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index friends_b on public.friends (b);
create table public.friend_codes (user_id uuid primary key references public.profiles on delete cascade, code text not null unique);
create table public.friend_tries (user_id uuid not null references public.profiles on delete cascade, day date not null, count int not null default 1, primary key (user_id, day));
alter table public.friends enable row level security;
alter table public.friend_codes enable row level security;
alter table public.friend_tries enable row level security;
revoke all on public.friends, public.friend_codes, public.friend_tries from public, anon, authenticated;

-- the same rule as for the community: 16 or older, or a parent agreed
create or replace function public.may_meet(p_id uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = p_id and (age_band = '16plus' or (age_band = 'under16' and parent_consent_at is not null))) $$;
revoke execute on function public.may_meet(uuid) from public, anon, authenticated;

create or replace function public.friend_code() returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if not public.may_meet(auth.uid()) then raise exception 'parent_required'; end if;
  select code into c from public.friend_codes where user_id = auth.uid();
  while c is null loop
    -- 8 signs without look-alikes, from a random uuid
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 32, 1), '') into c from generate_series(1, 8);
    insert into public.friend_codes (user_id, code) values (auth.uid(), c) on conflict do nothing;
    select code into c from public.friend_codes where user_id = auth.uid();
  end loop;
  return c;
end $$;

create or replace function public.add_friend(p_code text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); you uuid; n int;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not public.may_meet(me) then raise exception 'parent_required'; end if;
  insert into public.friend_tries (user_id, day) values (me, current_date)
    on conflict (user_id, day) do update set count = public.friend_tries.count + 1 returning count into n;
  if n > 20 then return 'slow'; end if;
  select user_id into you from public.friend_codes where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if you = me then return 'self'; end if;
  if you is null or not public.may_meet(you)
    or exists (select 1 from public.blocks where (user_id = me and blocked_id = you) or (user_id = you and blocked_id = me)) then return 'unknown'; end if;
  perform pg_advisory_xact_lock(hashtext('friends'));
  if exists (select 1 from public.friends where a = least(me, you) and b = greatest(me, you)) then return 'ok'; end if;
  if (select count(*) from public.friends where me in (a, b)) >= 5 or (select count(*) from public.friends where you in (a, b)) >= 5 then return 'full'; end if;
  insert into public.friends (a, b) values (least(me, you), greatest(me, you));
  return 'ok';
end $$;

create or replace function public.my_friends() returns table (id uuid, name text, flame int, active date, together int) language sql stable security definer set search_path = '' as $$
  select p.id, p.display_name, case when p.last_day >= current_date - 1 - p.shields then p.streak else 0 end, p.last_day,
    case when f.last_day >= current_date - 1 then f.streak else 0 end
  from public.friends f join public.profiles p on p.id = case when f.a = auth.uid() then f.b else f.a end
  where auth.uid() in (f.a, f.b) order by f.created_at
$$;

-- the old code stops working, so the other side cannot simply come back
create or replace function public.remove_friend(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  delete from public.friends where a = least(auth.uid(), p_id) and b = greatest(auth.uid(), p_id);
  if found then delete from public.friend_codes where user_id = auth.uid(); end if;
end $$;

-- the second one of the two to be active on a day moves the shared flame
create or replace function public.friend_day() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.friends f set streak = case when f.last_day = new.last_day - 1 then f.streak + 1 else 1 end, last_day = new.last_day
    where new.id in (f.a, f.b) and (f.last_day is null or f.last_day < new.last_day)
      and exists (select 1 from public.profiles o where o.id = case when f.a = new.id then f.b else f.a end and o.last_day = new.last_day);
  return null;
end $$;
create trigger friend_day after update of last_day on public.profiles for each row
  when (new.last_day is not null and new.last_day is distinct from old.last_day) execute function public.friend_day();
revoke execute on function public.friend_day() from public, anon, authenticated;

revoke execute on function public.friend_code(), public.add_friend(text), public.my_friends(), public.remove_friend(uuid) from public, anon;
grant execute on function public.friend_code(), public.add_friend(text), public.my_friends(), public.remove_friend(uuid) to authenticated;
