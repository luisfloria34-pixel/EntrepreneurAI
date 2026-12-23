create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default 'Gründer' check (char_length(display_name) between 1 and 30),
  coach_name text not null default 'Max' check (char_length(coach_name) between 1 and 20),
  locale text not null default 'de' check (locale in ('de','en','fr','es','pt')),
  age_band text check (age_band in ('under16','16plus')),
  parent_consent_at timestamptz,
  ai_consent_at timestamptz,
  rules_accepted_at timestamptz,
  business_model text check (business_model in ('L','O','D','R','C')),
  xp int not null default 0,
  streak int not null default 0,
  last_day date,
  created_at timestamptz not null default now()
);
create table public.completions (
  user_id uuid not null references public.profiles on delete cascade,
  mission int not null check (mission between 1 and 7),
  day date not null,
  proof_path text,
  created_at timestamptz not null default now(),
  primary key (user_id, mission)
);
create table public.subscriptions (
  user_id uuid primary key references public.profiles on delete cascade,
  plan text not null check (plan in ('plus','pro')),
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);
create table public.coach_usage (
  user_id uuid not null references public.profiles on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);
create table public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  author text not null default '',
  body text not null check (char_length(body) between 3 and 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.reports (
  post_id bigint not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table public.blocks (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  blocked_id uuid not null references public.profiles on delete cascade,
  primary key (user_id, blocked_id)
);
create table public.blocked_words (word text primary key);

alter table public.profiles enable row level security;
alter table public.completions enable row level security;
alter table public.subscriptions enable row level security;
alter table public.coach_usage enable row level security;
alter table public.posts enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.blocked_words enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.completions, public.subscriptions, public.coach_usage, public.posts, public.blocks to authenticated;
-- xp, streak, parent consent are server-only
grant update (display_name, coach_name, locale, age_band, ai_consent_at, rules_accepted_at, business_model) on public.profiles to authenticated;
grant insert (body) on public.posts to authenticated;
grant delete on public.posts to authenticated;
grant insert (post_id) on public.reports to authenticated;
grant insert (blocked_id), delete on public.blocks to authenticated;

create policy own on public.profiles for select to authenticated using (id = auth.uid());
create policy own_upd on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own on public.completions for select to authenticated using (user_id = auth.uid());
create policy own on public.subscriptions for select to authenticated using (user_id = auth.uid());
create policy own on public.coach_usage for select to authenticated using (user_id = auth.uid());
create policy own_sel on public.blocks for select to authenticated using (user_id = auth.uid());
create policy own_ins on public.blocks for insert to authenticated with check (user_id = auth.uid() and blocked_id <> auth.uid());
create policy own_del on public.blocks for delete to authenticated using (user_id = auth.uid());
create policy read on public.posts for select to authenticated using (
  user_id = auth.uid() or (not hidden and not exists (select 1 from public.blocks b where b.user_id = auth.uid() and b.blocked_id = posts.user_id)));
create policy write on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy remove on public.posts for delete to authenticated using (user_id = auth.uid());
create policy report on public.reports for insert to authenticated with check (user_id = auth.uid());

-- age band can be set once; no self-upgrade from under16
create function public.lock_age() returns trigger language plpgsql as $$
begin
  if old.age_band is not null and new.age_band is distinct from old.age_band then
    raise exception 'age_locked';
  end if;
  return new;
end $$;
create trigger lock_age before update on public.profiles for each row execute function public.lock_age();

create function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger new_user after insert on auth.users for each row execute function public.new_user();

create function public.check_post() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = new.user_id;
  if p.rules_accepted_at is null then raise exception 'rules_required'; end if;
  if p.age_band is null or (p.age_band = 'under16' and p.parent_consent_at is null) then raise exception 'parent_required'; end if;
  -- contact data, links, blocked words
  if new.body ~* '([[:alnum:]._%+-]+@[[:alnum:].-]+\.[a-z]{2,}|https?://|www\.|\+?[0-9][0-9 /().-]{6,}[0-9])' then raise exception 'contact_data'; end if;
  if exists (select 1 from public.blocked_words w where position(w.word in lower(new.body)) > 0) then raise exception 'blocked_word'; end if;
  if (select count(*) from public.posts where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then raise exception 'too_many'; end if;
  new.author := p.display_name;
  return new;
end $$;
create trigger check_post before insert on public.posts for each row execute function public.check_post();

create function public.auto_hide() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.posts set hidden = true where id = new.post_id and (select count(*) from public.reports where post_id = new.post_id) >= 3;
  return new;
end $$;
create trigger auto_hide after insert on public.reports for each row execute function public.auto_hide();

create function public.complete_mission(p_mission int, p_day date, p_proof text default null)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare p public.profiles; added int;
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad_day'; end if;
  if p_proof is not null and split_part(p_proof, '/', 1) <> auth.uid()::text then raise exception 'bad_path'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  insert into public.completions (user_id, mission, day, proof_path) values (p.id, p_mission, p_day, p_proof)
    on conflict do nothing;
  get diagnostics added = row_count;
  if added = 1 then
    update public.profiles set xp = xp + 50,
      streak = case when last_day >= p_day then streak when last_day = p_day - 1 then streak + 1 else 1 end,
      last_day = greatest(coalesce(last_day, p_day), p_day)
      where id = p.id returning * into p;
  end if;
  return p;
end $$;

-- called by the coach function (service role) only
create function public.use_coach(p_user uuid) returns int language plpgsql security definer set search_path = '' as $$
declare lim int; used int;
begin
  select case plan when 'pro' then 100 else 30 end into lim from public.subscriptions where user_id = p_user and expires_at > now();
  lim := coalesce(lim, 3);
  insert into public.coach_usage (user_id, day, count) values (p_user, current_date, 1)
    on conflict (user_id, day) do update set count = public.coach_usage.count + 1 where public.coach_usage.count < lim
    returning count into used;
  if used is null then return -1; end if;
  return lim - used;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.complete_mission(int, date, text) to authenticated;
grant execute on function public.use_coach(uuid) to service_role;
