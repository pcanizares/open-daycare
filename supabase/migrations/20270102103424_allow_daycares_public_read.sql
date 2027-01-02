grant select on table public.daycares to anon, authenticated;

create policy "daycares_public_read"
  on public.daycares
  for select
  to anon, authenticated
  using (true);
