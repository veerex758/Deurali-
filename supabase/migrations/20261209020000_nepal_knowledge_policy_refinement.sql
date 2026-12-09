drop policy if exists nepal_knowledge_public_read on public.nepal_knowledge;
drop policy if exists nepal_knowledge_admin_manage on public.nepal_knowledge;
create policy nepal_knowledge_public_read on public.nepal_knowledge
  for select to anon using (is_published = true);
create policy nepal_knowledge_authenticated_read on public.nepal_knowledge
  for select to authenticated using (is_published = true or (select private.has_role('admin')));
create policy nepal_knowledge_admin_insert on public.nepal_knowledge
  for insert to authenticated with check ((select private.has_role('admin')));
create policy nepal_knowledge_admin_update on public.nepal_knowledge
  for update to authenticated using ((select private.has_role('admin')))
  with check ((select private.has_role('admin')));
create policy nepal_knowledge_admin_delete on public.nepal_knowledge
  for delete to authenticated using ((select private.has_role('admin')));