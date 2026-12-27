-- A training, a review or a passed exam also keeps the streak. Without this nobody could reach 30 days with the free chapter.
-- p_start: a brand new account takes over the streak that was built as a guest, once and at most 60 days.
create function public.keep_streak(p_day date, p_start int default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  if p_day is null or p_day not between current_date - 1 and current_date + 1 then raise exception 'bad_day'; end if;
  if p_start is not null then
    update public.profiles set streak = greatest(streak, least(p_start, 60)), last_day = greatest(coalesce(last_day, p_day), p_day)
      where id = auth.uid() and streak <= 1 and created_at > now() - interval '1 day';
    return;
  end if;
  update public.profiles set
    streak = case when last_day >= p_day then streak when last_day = p_day - 1 then streak + 1 else 1 end,
    last_day = greatest(coalesce(last_day, p_day), p_day)
    where id = auth.uid();
end $$;
revoke execute on function public.keep_streak(date, int) from public, anon;
grant execute on function public.keep_streak(date, int) to authenticated;
