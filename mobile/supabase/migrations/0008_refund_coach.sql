-- a coach answer that failed does not count
create function public.refund_coach(p_user uuid) returns void language sql security definer set search_path = '' as $$
  update public.coach_usage set count = count - 1 where user_id = p_user and day = current_date and count > 0;
$$;
revoke execute on function public.refund_coach(uuid) from public, anon, authenticated;
grant execute on function public.refund_coach(uuid) to service_role;
