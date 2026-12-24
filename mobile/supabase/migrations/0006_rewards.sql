-- Discount codes earned with streak or XP. The owner loads store offer codes into the table.
create table public.reward_codes (
  code text primary key check (char_length(code) between 3 and 64),
  reward text not null check (reward in ('s7','x500','s30')),
  user_id uuid references public.profiles on delete set null,
  claimed_at timestamptz
);
create unique index reward_codes_once on public.reward_codes (user_id, reward);
alter table public.reward_codes enable row level security; -- no policies: only the function below reads it
revoke all on public.reward_codes from anon, authenticated;

create function public.claim_reward(p_reward text) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); p public.profiles; c text;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where id = me for update; -- one claim at a time per user
  select code into c from public.reward_codes where user_id = me and reward = p_reward;
  if c is not null then return c; end if;
  if not coalesce(case p_reward
      when 's7' then p.streak >= 7 and p.last_day >= current_date - 2
      when 's30' then p.streak >= 30 and p.last_day >= current_date - 2
      when 'x500' then p.xp >= 500 end, false) then
    raise exception 'not earned';
  end if;
  update public.reward_codes set user_id = me, claimed_at = now()
    where code = (select code from public.reward_codes where reward = p_reward and claimed_at is null limit 1 for update skip locked)
    returning code into c;
  return c; -- null: no code loaded yet
end $$;
revoke all on function public.claim_reward(text) from public, anon;
grant execute on function public.claim_reward(text) to authenticated;
