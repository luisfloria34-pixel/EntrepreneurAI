-- Income entries get their own table: profiles.extra is limited to 40 kB, which about 450 entries would have filled.
create table public.earnings (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id bigint not null,
  day date not null,
  amount numeric(12,2) not null check (amount > 0 and amount <= 1000000),
  note text not null default '' check (char_length(note) <= 60),
  primary key (user_id, id)
);
alter table public.earnings enable row level security;
revoke all on public.earnings from anon, authenticated;
grant select, insert, update, delete on public.earnings to authenticated;
create policy own_read on public.earnings for select to authenticated using (user_id = (select auth.uid()));
create policy own_add on public.earnings for insert to authenticated with check (user_id = (select auth.uid()));
create policy own_change on public.earnings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_remove on public.earnings for delete to authenticated using (user_id = (select auth.uid()));
