alter table public.completions add column note text check (char_length(note) <= 500);
drop function public.complete_mission(int, date, text);
create function public.complete_mission(p_mission int, p_day date, p_proof text default null, p_note text default null)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare p public.profiles; added int;
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad_day'; end if;
  if p_proof is not null and split_part(p_proof, '/', 1) <> auth.uid()::text then raise exception 'bad_path'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  insert into public.completions (user_id, mission, day, proof_path, note) values (p.id, p_mission, p_day, p_proof, left(p_note, 500))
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
revoke execute on function public.complete_mission(int, date, text, text) from public, anon;
grant execute on function public.complete_mission(int, date, text, text) to authenticated;
