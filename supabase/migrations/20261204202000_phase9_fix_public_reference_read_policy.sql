-- Keep public reference reads independent of private staff helpers.
-- Anonymous visitors can read published rows; active staff can also read drafts.
drop policy if exists services_public_read on public.services;
create policy services_public_read
  on public.services
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists services_staff_read on public.services;
create policy services_staff_read
  on public.services
  for select
  to authenticated
  using ((select private.is_staff()));

drop policy if exists destinations_public_read on public.destinations;
create policy destinations_public_read
  on public.destinations
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists destinations_staff_read on public.destinations;
create policy destinations_staff_read
  on public.destinations
  for select
  to authenticated
  using ((select private.is_staff()));
