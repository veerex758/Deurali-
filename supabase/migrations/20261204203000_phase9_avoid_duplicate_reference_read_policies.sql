-- Avoid duplicate permissive SELECT policies for authenticated users.
drop policy if exists services_public_read on public.services;
create policy services_public_read
  on public.services
  for select
  to anon
  using (is_published = true);

drop policy if exists destinations_public_read on public.destinations;
create policy destinations_public_read
  on public.destinations
  for select
  to anon
  using (is_published = true);
