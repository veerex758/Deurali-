-- Phase 9 live RLS smoke test.
-- Run in Supabase SQL Editor as a database owner; all role simulation is rolled back.
begin;

do $$
declare
  v_public_tables integer;
  v_rls_tables integer;
begin
  select count(*) into v_public_tables from pg_tables where schemaname='public';
  select count(*) into v_rls_tables
  from pg_tables t
  join pg_class c on c.relname=t.tablename
  join pg_namespace n on n.nspname=t.schemaname and n.oid=c.relnamespace
  where t.schemaname='public' and c.relrowsecurity;

  if v_public_tables <> 10 or v_rls_tables <> v_public_tables then
    raise exception 'Expected RLS on all 10 public tables; found % of %',v_rls_tables,v_public_tables;
  end if;

  if has_table_privilege('anon','public.leads','SELECT')
     or has_table_privilege('anon','public.profiles','SELECT')
     or has_table_privilege('anon','public.messages','SELECT')
     or has_table_privilege('anon','public.follow_ups','SELECT')
     or has_table_privilege('anon','public.activity_logs','SELECT')
     or has_table_privilege('anon','public.business_settings','SELECT')
     or has_table_privilege('anon','public.notification_events','SELECT') then
    raise exception 'Anonymous role unexpectedly has direct read grants on private business records';
  end if;

  if not has_table_privilege('anon','public.services','SELECT')
     or not has_table_privilege('anon','public.destinations','SELECT') then
    raise exception 'Anonymous read access to public editorial reference data is missing';
  end if;
end
$$;

set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000001"}',
  true
);

do $$
begin
  if exists(select 1 from public.leads)
     or exists(select 1 from public.profiles)
     or exists(select 1 from public.messages)
     or exists(select 1 from public.follow_ups)
     or exists(select 1 from public.activity_logs)
     or exists(select 1 from public.business_settings)
     or exists(select 1 from public.notification_events) then
    raise exception 'An authenticated user without an approved staff profile can read private business records';
  end if;
end
$$;

reset role;
set local role anon;

do $$
begin
  if exists(select 1 from public.services where is_published is not true)
     or exists(select 1 from public.destinations where is_published is not true) then
    raise exception 'Anonymous role can read unpublished reference content';
  end if;
end
$$;

rollback;
