
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists private.agent_config (
  singleton boolean primary key default true check (singleton),
  secret_hash text not null,
  updated_at timestamptz not null default now()
);
revoke all on table private.agent_config from public, anon, authenticated;
insert into private.agent_config(singleton, secret_hash)
values (true, '48f44293c6731651094fb6d0e512945939d2778742e448f412b5a59aad66ec03')
on conflict (singleton) do update set secret_hash = excluded.secret_hash, updated_at = now();

create or replace function private.agent_secret_valid(p_secret text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from private.agent_config c
    where c.singleton = true
      and c.secret_hash = encode(extensions.digest(convert_to(coalesce(p_secret,''),'UTF8'),'sha256'),'hex')
  );
$$;
revoke all on function private.agent_secret_valid(text) from public, anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null default 'staff' check (role in ('staff','admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.has_role(p_role text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active = true and p.role = p_role
  );
$$;
revoke all on function private.has_role(text) from public, anon;
grant execute on function private.has_role(text) to authenticated;

create or replace function private.is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.has_role('staff') or private.has_role('admin');
$$;
revoke all on function private.is_staff() from public, anon;
grant execute on function private.is_staff() to authenticated;

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end; $$;
revoke all on function private.touch_updated_at() from public, anon, authenticated;

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  public_token_hash text not null,
  channel text not null default 'website' check (channel in ('website','staff')),
  status text not null default 'active' check (status in ('active','escalated','resolved','archived')),
  lead_id uuid,
  context_state jsonb not null default '[]'::jsonb,
  context_summary text,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  enquiry_type text not null check (enquiry_type in ('flight','holiday','general')),
  full_name text not null check (char_length(full_name) between 2 and 160),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null check (char_length(phone) between 7 and 30),
  origin text,
  destination text,
  departure_date date,
  return_date date,
  journey_type text check (journey_type in ('return','one_way')),
  adults smallint check (adults between 1 and 9),
  children smallint check (children between 0 and 8),
  infants smallint check (infants between 0 and 8),
  travel_class text,
  holiday_destination text,
  travel_window text,
  preferences text,
  message text,
  qualification_score smallint not null default 0 check (qualification_score between 0 and 100),
  qualification_notes text,
  status text not null default 'new' check (status in ('new','qualified','contacted','in_progress','escalated','closed','spam')),
  source text not null default 'website',
  conversation_id uuid references public.conversations(id) on delete set null,
  assigned_to uuid references public.profiles(id) on delete set null,
  consent_to_contact boolean not null default false,
  consent_recorded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_return_after_departure check (return_date is null or departure_date is null or return_date >= departure_date),
  constraint leads_one_way_without_return check (journey_type is distinct from 'one_way' or return_date is null),
  constraint leads_infant_adult_ratio check (infants is null or adults is null or infants <= adults)
);

alter table public.conversations drop constraint if exists conversations_lead_id_fkey;
alter table public.conversations add constraint conversations_lead_id_fkey
foreign key (lead_id) references public.leads(id) on delete set null;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','tool','system')),
  content text not null default '',
  tool_name text,
  tool_payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  region text,
  summary text not null,
  experiences jsonb not null default '[]'::jsonb,
  content_origin text not null default 'editorial_reference',
  is_company_offer boolean not null default false,
  is_verified boolean not null default false,
  is_published boolean not null default false,
  source_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('flight','holiday','general')),
  description text not null,
  availability_note text,
  is_verified boolean not null default false,
  is_published boolean not null default false,
  source_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete set null,
  assigned_to uuid references public.profiles(id) on delete set null,
  title text not null,
  notes text,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  status text not null default 'open' check (status in ('open','in_progress','completed','cancelled')),
  due_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_type text not null check (actor_type in ('staff','admin','agent','system')),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads(created_at desc);
create index if not exists leads_status_idx on public.leads(status);
create index if not exists leads_email_idx on public.leads(email);
create index if not exists leads_assigned_to_idx on public.leads(assigned_to);
create index if not exists conversations_status_idx on public.conversations(status);
create index if not exists conversations_last_message_idx on public.conversations(last_message_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id,created_at);
create index if not exists follow_ups_status_due_idx on public.follow_ups(status,due_at);
create index if not exists activity_logs_created_idx on public.activity_logs(created_at desc);
create index if not exists destinations_published_idx on public.destinations(is_published,slug);
create index if not exists services_published_idx on public.services(is_published,category);

alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.destinations enable row level security;
alter table public.services enable row level security;
alter table public.follow_ups enable row level security;
alter table public.activity_logs enable row level security;

revoke all on table public.profiles,public.leads,public.conversations,public.messages,
  public.destinations,public.services,public.follow_ups,public.activity_logs
from public,anon,authenticated;
grant select on public.profiles to authenticated;
grant select,update,delete on public.leads to authenticated;
grant select,update on public.conversations to authenticated;
grant select on public.messages to authenticated;
grant select on public.destinations,public.services to anon,authenticated;
grant insert,update,delete on public.destinations,public.services to authenticated;
grant select,insert,update,delete on public.follow_ups to authenticated;
grant select,insert on public.activity_logs to authenticated;

drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
using (id=(select auth.uid()) or (select private.has_role('admin')));
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update to authenticated
using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));

drop policy if exists leads_staff_read on public.leads;
create policy leads_staff_read on public.leads for select to authenticated using ((select private.is_staff()));
drop policy if exists leads_staff_update on public.leads;
create policy leads_staff_update on public.leads for update to authenticated
using ((select private.is_staff())) with check ((select private.is_staff()));
drop policy if exists leads_admin_delete on public.leads;
create policy leads_admin_delete on public.leads for delete to authenticated using ((select private.has_role('admin')));

drop policy if exists conversations_staff_read on public.conversations;
create policy conversations_staff_read on public.conversations for select to authenticated using ((select private.is_staff()));
drop policy if exists conversations_staff_update on public.conversations;
create policy conversations_staff_update on public.conversations for update to authenticated
using ((select private.is_staff())) with check ((select private.is_staff()));

drop policy if exists messages_staff_read on public.messages;
create policy messages_staff_read on public.messages for select to authenticated using ((select private.is_staff()));

drop policy if exists destinations_public_read on public.destinations;
create policy destinations_public_read on public.destinations for select to anon,authenticated
using (is_published=true or (select private.is_staff()));
drop policy if exists destinations_admin_insert on public.destinations;
create policy destinations_admin_insert on public.destinations for insert to authenticated
with check ((select private.has_role('admin')));
drop policy if exists destinations_admin_update on public.destinations;
create policy destinations_admin_update on public.destinations for update to authenticated
using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
drop policy if exists destinations_admin_delete on public.destinations;
create policy destinations_admin_delete on public.destinations for delete to authenticated
using ((select private.has_role('admin')));

drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services for select to anon,authenticated
using (is_published=true or (select private.is_staff()));
drop policy if exists services_admin_insert on public.services;
create policy services_admin_insert on public.services for insert to authenticated
with check ((select private.has_role('admin')));
drop policy if exists services_admin_update on public.services;
create policy services_admin_update on public.services for update to authenticated
using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
drop policy if exists services_admin_delete on public.services;
create policy services_admin_delete on public.services for delete to authenticated
using ((select private.has_role('admin')));

drop policy if exists followups_staff_read on public.follow_ups;
create policy followups_staff_read on public.follow_ups for select to authenticated using ((select private.is_staff()));
drop policy if exists followups_staff_insert on public.follow_ups;
create policy followups_staff_insert on public.follow_ups for insert to authenticated
with check ((select private.is_staff()));
drop policy if exists followups_staff_update on public.follow_ups;
create policy followups_staff_update on public.follow_ups for update to authenticated
using ((select private.is_staff())) with check ((select private.is_staff()));
drop policy if exists followups_admin_delete on public.follow_ups;
create policy followups_admin_delete on public.follow_ups for delete to authenticated
using ((select private.has_role('admin')));

drop policy if exists activity_staff_read on public.activity_logs;
create policy activity_staff_read on public.activity_logs for select to authenticated using ((select private.is_staff()));
drop policy if exists activity_staff_insert on public.activity_logs;
create policy activity_staff_insert on public.activity_logs for insert to authenticated
with check (actor_id=(select auth.uid()) and (select private.is_staff()));

create or replace function private.create_profile_for_auth_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,email,full_name,role,is_active)
  values (new.id,new.email,coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''),''),'staff',true)
  on conflict(id) do update set email=excluded.email;
  return new;
end;
$$;
revoke all on function private.create_profile_for_auth_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created_deurali on auth.users;
create trigger on_auth_user_created_deurali after insert on auth.users
for each row execute function private.create_profile_for_auth_user();

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles for each row execute function private.touch_updated_at();
drop trigger if exists leads_touch_updated_at on public.leads;
create trigger leads_touch_updated_at before update on public.leads for each row execute function private.touch_updated_at();
drop trigger if exists conversations_touch_updated_at on public.conversations;
create trigger conversations_touch_updated_at before update on public.conversations for each row execute function private.touch_updated_at();
drop trigger if exists destinations_touch_updated_at on public.destinations;
create trigger destinations_touch_updated_at before update on public.destinations for each row execute function private.touch_updated_at();
drop trigger if exists services_touch_updated_at on public.services;
create trigger services_touch_updated_at before update on public.services for each row execute function private.touch_updated_at();
drop trigger if exists followups_touch_updated_at on public.follow_ups;
create trigger followups_touch_updated_at before update on public.follow_ups for each row execute function private.touch_updated_at();

create or replace function public.start_public_conversation()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_id uuid:=gen_random_uuid(); v_token uuid:=gen_random_uuid();
begin
  insert into public.conversations(id,public_token_hash,channel,status)
  values(v_id,encode(extensions.digest(convert_to(v_token::text,'UTF8'),'sha256'),'hex'),'website','active');
  return jsonb_build_object('conversation_id',v_id,'conversation_token',v_token);
end;
$$;
revoke all on function public.start_public_conversation() from public;
grant execute on function public.start_public_conversation() to anon,authenticated;

create or replace function public.agent_get_conversation(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.conversations%rowtype;
begin
  if not private.agent_secret_valid(p_agent_secret) then raise exception 'Agent authentication failed' using errcode='42501'; end if;
  select * into v from public.conversations c
  where c.id=p_conversation_id
  and c.public_token_hash=encode(extensions.digest(convert_to(p_conversation_token::text,'UTF8'),'sha256'),'hex');
  if not found then raise exception 'Conversation not found' using errcode='P0002'; end if;
  return jsonb_build_object('conversation_id',v.id,'status',v.status,'context_state',v.context_state,'context_summary',v.context_summary,'lead_id',v.lead_id);
end;
$$;
revoke all on function public.agent_get_conversation(text,uuid,uuid) from public;
grant execute on function public.agent_get_conversation(text,uuid,uuid) to anon,authenticated;

create or replace function public.agent_save_turn(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_user_message text,p_assistant_message text,p_context_state jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.conversations%rowtype;
begin
  if not private.agent_secret_valid(p_agent_secret) then raise exception 'Agent authentication failed' using errcode='42501'; end if;
  if char_length(coalesce(p_user_message,'')) not between 1 and 4000
     or char_length(coalesce(p_assistant_message,''))>12000
     or octet_length(coalesce(p_context_state,'[]'::jsonb)::text)>250000 then
    raise exception 'Conversation payload is outside allowed size' using errcode='22023';
  end if;
  select * into v from public.conversations c
  where c.id=p_conversation_id
  and c.public_token_hash=encode(extensions.digest(convert_to(p_conversation_token::text,'UTF8'),'sha256'),'hex')
  for update;
  if not found then raise exception 'Conversation not found' using errcode='P0002'; end if;
  if v.status in ('resolved','archived') then raise exception 'Conversation is closed' using errcode='55000'; end if;
  insert into public.messages(conversation_id,role,content) values(p_conversation_id,'user',left(p_user_message,4000));
  if nullif(trim(p_assistant_message),'') is not null then
    insert into public.messages(conversation_id,role,content) values(p_conversation_id,'assistant',left(p_assistant_message,12000));
  end if;
  update public.conversations set context_state=coalesce(p_context_state,'[]'::jsonb),last_message_at=now()
  where id=p_conversation_id;
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.agent_save_turn(text,uuid,uuid,text,text,jsonb) from public;
grant execute on function public.agent_save_turn(text,uuid,uuid,text,text,jsonb) to anon,authenticated;

create or replace function public.agent_create_lead(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_enquiry jsonb,p_contact_consent boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_name text:=left(trim(coalesce(p_enquiry->>'full_name','')),160);
  v_email text:=lower(left(trim(coalesce(p_enquiry->>'email','')),254));
  v_phone text:=left(trim(coalesce(p_enquiry->>'phone','')),30);
  v_type text:=coalesce(p_enquiry->>'enquiry_type','general');
  v_origin text:=left(trim(coalesce(p_enquiry->>'origin','')),120);
  v_destination text:=left(trim(coalesce(p_enquiry->>'destination','')),120);
  v_departure date; v_return date; v_journey text:=coalesce(p_enquiry->>'journey_type','return');
  v_adults smallint; v_children smallint; v_infants smallint;
  v_score smallint:=20; v_id uuid; v_ref text;
begin
  if not private.agent_secret_valid(p_agent_secret) then raise exception 'Agent authentication failed' using errcode='42501'; end if;
  if p_contact_consent is distinct from true then return jsonb_build_object('ok',false,'error','Explicit contact consent is required before saving.'); end if;
  if not exists(select 1 from public.conversations c where c.id=p_conversation_id and c.public_token_hash=encode(extensions.digest(convert_to(p_conversation_token::text,'UTF8'),'sha256'),'hex') and c.status not in ('resolved','archived')) then
    raise exception 'Conversation not found' using errcode='P0002';
  end if;
  if char_length(v_name)<2 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or v_phone !~ '^[+()0-9 .-]{7,30}$' then
    return jsonb_build_object('ok',false,'error','Please collect a valid name, email and phone number.');
  end if;
  if v_type not in ('flight','holiday','general') then return jsonb_build_object('ok',false,'error','Invalid enquiry type.'); end if;
  if v_email<>'' then v_score:=v_score+15; end if;
  if v_phone<>'' then v_score:=v_score+15; end if;
  if v_type='flight' then
    if v_origin='' or v_destination='' or coalesce(p_enquiry->>'departure_date','') !~ '^\d{4}-\d{2}-\d{2}$' then
      return jsonb_build_object('ok',false,'error','Flight enquiries require departure, destination and departure date.');
    end if;
    v_departure:=(p_enquiry->>'departure_date')::date;
    if v_departure<current_date then return jsonb_build_object('ok',false,'error','Departure date cannot be in the past.'); end if;
    if v_journey not in ('return','one_way') then return jsonb_build_object('ok',false,'error','Journey type must be return or one way.'); end if;
    if v_journey='return' then
      if coalesce(p_enquiry->>'return_date','') !~ '^\d{4}-\d{2}-\d{2}$' then return jsonb_build_object('ok',false,'error','Return date is required for return journeys.'); end if;
      v_return:=(p_enquiry->>'return_date')::date;
      if v_return<v_departure then return jsonb_build_object('ok',false,'error','Return date must be after departure.'); end if;
    end if;
    v_adults:=greatest(1,least(9,coalesce(nullif(p_enquiry->>'adults','')::smallint,1)));
    v_children:=greatest(0,least(8,coalesce(nullif(p_enquiry->>'children','')::smallint,0)));
    v_infants:=greatest(0,least(8,coalesce(nullif(p_enquiry->>'infants','')::smallint,0)));
    if v_infants>v_adults or v_adults+v_children+v_infants>9 then return jsonb_build_object('ok',false,'error','Please check passenger totals and infant-to-adult ratio.'); end if;
    v_score:=v_score+30;
  else
    if nullif(trim(coalesce(p_enquiry->>'holiday_destination','')),'') is not null then v_score:=v_score+15; end if;
    if nullif(trim(coalesce(p_enquiry->>'travel_window','')),'') is not null then v_score:=v_score+10; end if;
  end if;
  if nullif(trim(coalesce(p_enquiry->>'preferences',p_enquiry->>'message','')),'') is not null then v_score:=v_score+10; end if;
  v_score:=least(v_score,100);
  v_ref:='DT-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.leads(reference_code,enquiry_type,full_name,email,phone,origin,destination,departure_date,return_date,journey_type,adults,children,infants,travel_class,holiday_destination,travel_window,preferences,message,qualification_score,qualification_notes,status,source,conversation_id,consent_to_contact,consent_recorded_at)
  values(v_ref,v_type,v_name,v_email,v_phone,nullif(v_origin,''),nullif(v_destination,''),v_departure,v_return,v_journey,v_adults,v_children,v_infants,left(coalesce(p_enquiry->>'travel_class',''),40),left(coalesce(p_enquiry->>'holiday_destination',''),160),left(coalesce(p_enquiry->>'travel_window',''),160),left(coalesce(p_enquiry->>'preferences',''),2000),left(coalesce(p_enquiry->>'message',''),4000),v_score,left(coalesce(p_enquiry->>'qualification_notes',''),2000),case when v_score>=65 then 'qualified' else 'new' end,'ai_assistant',p_conversation_id,true,now())
  returning id into v_id;
  update public.conversations set lead_id=v_id where id=p_conversation_id;
  insert into public.activity_logs(actor_type,action,entity_type,entity_id,metadata)
  values('agent','lead.created','lead',v_id,jsonb_build_object('reference_code',v_ref,'qualification_score',v_score,'source','ai_assistant'));
  return jsonb_build_object('ok',true,'lead_id',v_id,'reference_code',v_ref,'qualification_score',v_score);
exception
  when invalid_text_representation or datetime_field_overflow then
    return jsonb_build_object('ok',false,'error','Please check the travel dates and passenger counts.');
end;
$$;
revoke all on function public.agent_create_lead(text,uuid,uuid,jsonb,boolean) from public;
grant execute on function public.agent_create_lead(text,uuid,uuid,jsonb,boolean) to anon,authenticated;

create or replace function public.agent_escalate_to_staff(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_reason text,p_priority text default 'normal')
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_follow uuid; v_lead uuid; v_priority text:=coalesce(p_priority,'normal');
begin
  if not private.agent_secret_valid(p_agent_secret) then raise exception 'Agent authentication failed' using errcode='42501'; end if;
  if v_priority not in ('low','normal','high','urgent') then v_priority:='normal'; end if;
  select c.lead_id into v_lead from public.conversations c where c.id=p_conversation_id and c.public_token_hash=encode(extensions.digest(convert_to(p_conversation_token::text,'UTF8'),'sha256'),'hex');
  if not found then raise exception 'Conversation not found' using errcode='P0002'; end if;
  insert into public.follow_ups(lead_id,conversation_id,title,notes,priority,status)
  values(v_lead,p_conversation_id,'Review AI assistant escalation',left(coalesce(p_reason,'Customer needs help from the Deurali team.'),2000),v_priority,'open')
  returning id into v_follow;
  update public.conversations set status='escalated' where id=p_conversation_id;
  insert into public.activity_logs(actor_type,action,entity_type,entity_id,metadata)
  values('agent','conversation.escalated','conversation',p_conversation_id,jsonb_build_object('follow_up_id',v_follow,'priority',v_priority));
  return jsonb_build_object('ok',true,'follow_up_id',v_follow);
end;
$$;
revoke all on function public.agent_escalate_to_staff(text,uuid,uuid,text,text) from public;
grant execute on function public.agent_escalate_to_staff(text,uuid,uuid,text,text) to anon,authenticated;

create or replace function public.submit_website_enquiry(p_agent_secret text,p_enquiry jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_name text:=left(trim(coalesce(p_enquiry->>'full_name','')),160);
  v_email text:=lower(left(trim(coalesce(p_enquiry->>'email','')),254));
  v_phone text:=left(trim(coalesce(p_enquiry->>'phone','')),30);
  v_type text:=coalesce(p_enquiry->>'enquiry_type','general');
  v_origin text:=left(trim(coalesce(p_enquiry->>'origin','')),120);
  v_destination text:=left(trim(coalesce(p_enquiry->>'destination','')),120);
  v_departure date; v_return date; v_ref text; v_id uuid;
begin
  if not private.agent_secret_valid(p_agent_secret) then raise exception 'Agent authentication failed' using errcode='42501'; end if;
  if coalesce((p_enquiry->>'contact_consent')::boolean,false) is not true and p_enquiry->>'contact_consent' is distinct from 'yes' then
    return jsonb_build_object('ok',false,'error','Please confirm contact consent.');
  end if;
  if char_length(v_name)<2 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or v_phone !~ '^[+()0-9 .-]{7,30}$' or v_type not in ('flight','holiday','general') then
    return jsonb_build_object('ok',false,'error','Please check your name, email, phone and enquiry type.');
  end if;
  if v_type='flight' then
    if v_origin='' or v_destination='' or coalesce(p_enquiry->>'departure_date','') !~ '^\d{4}-\d{2}-\d{2}$' then return jsonb_build_object('ok',false,'error','Flight route and departure date are required.'); end if;
    v_departure:=(p_enquiry->>'departure_date')::date;
    if v_departure<current_date then return jsonb_build_object('ok',false,'error','Departure date cannot be in the past.'); end if;
    if coalesce(p_enquiry->>'journey_type','return')='return' then
      if coalesce(p_enquiry->>'return_date','') !~ '^\d{4}-\d{2}-\d{2}$' then return jsonb_build_object('ok',false,'error','Please provide a valid return date.'); end if;
      v_return:=(p_enquiry->>'return_date')::date;
      if v_return<v_departure then return jsonb_build_object('ok',false,'error','Return date must be after departure.'); end if;
    end if;
  end if;
  v_ref:='DT-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.leads(reference_code,enquiry_type,full_name,email,phone,origin,destination,departure_date,return_date,journey_type,adults,children,infants,travel_class,holiday_destination,travel_window,preferences,message,status,source,consent_to_contact,consent_recorded_at)
  values(v_ref,v_type,v_name,v_email,v_phone,nullif(v_origin,''),nullif(v_destination,''),v_departure,v_return,nullif(p_enquiry->>'journey_type',''),nullif(p_enquiry->>'adults','')::smallint,nullif(p_enquiry->>'children','')::smallint,nullif(p_enquiry->>'infants','')::smallint,left(coalesce(p_enquiry->>'travel_class',''),40),left(coalesce(p_enquiry->>'interest',''),160),left(coalesce(p_enquiry->>'travel_window',''),160),left(coalesce(p_enquiry->>'preferences',''),2000),left(coalesce(p_enquiry->>'message',''),4000),'new','website_form',true,now())
  returning id into v_id;
  insert into public.activity_logs(actor_type,action,entity_type,entity_id,metadata) values('system','lead.created','lead',v_id,jsonb_build_object('reference_code',v_ref,'source','website_form'));
  return jsonb_build_object('ok',true,'lead_id',v_id,'reference_code',v_ref);
exception
  when invalid_text_representation or datetime_field_overflow then
    return jsonb_build_object('ok',false,'error','Please check the travel dates and passenger counts.');
end;
$$;
revoke all on function public.submit_website_enquiry(text,jsonb) from public;
grant execute on function public.submit_website_enquiry(text,jsonb) to anon,authenticated;

insert into public.services(slug,name,category,description,availability_note,is_verified,is_published,source_reference)
values
('nepal-flight-enquiries','Flights to Nepal','flight','Deurali Travel describes a specialist focus on air-ticket enquiries to Nepal.','Enquiry only. Fares, schedules and availability must be checked and confirmed by the Deurali team.',true,true,'https://www.deuralitravel.co.uk/about-us'),
('international-flight-enquiries','International flight enquiries','flight','Deurali Travel lists air-ticket enquiries for Hong Kong, India, Brunei and other worldwide destinations.','Enquiry only. Live fares and seat availability are not connected to this website.',true,true,'https://www.deuralitravel.co.uk/about-us'),
('uk-holiday-enquiries','UK holiday enquiries','holiday','The existing website lists UK holidays as a category. Specific packages and current availability are not confirmed on the public page.','Ask the Deurali team to confirm what can currently be arranged.',false,true,'https://www.deuralitravel.co.uk/'),
('europe-holiday-enquiries','Europe holiday enquiries','holiday','The existing website lists Europe holidays as a category. Specific packages and current availability are not confirmed on the public page.','Ask the Deurali team to confirm what can currently be arranged.',false,true,'https://www.deuralitravel.co.uk/'),
('cruise-holiday-enquiries','Cruise holiday enquiries','holiday','The existing website lists cruises as a category. Specific cruise packages and current availability are not confirmed on the public page.','Ask the Deurali team to confirm what can currently be arranged.',false,true,'https://www.deuralitravel.co.uk/')
on conflict(slug) do update set name=excluded.name,category=excluded.category,description=excluded.description,availability_note=excluded.availability_note,is_verified=excluded.is_verified,is_published=excluded.is_published,source_reference=excluded.source_reference,updated_at=now();

insert into public.destinations(slug,name,region,summary,experiences,content_origin,is_company_offer,is_verified,is_published,source_reference)
values
('kathmandu-valley','Kathmandu Valley','Central Nepal','A cultural and historical region with temple complexes, traditional courtyards and historic urban centres.','["Cultural heritage","Historic architecture","Local food and markets"]'::jsonb,'editorial_reference',false,false,true,'General destination reference; not a Deurali package or confirmed itinerary.'),
('pokhara','Pokhara','Western Nepal','A lakeside city known as a gateway to the Annapurna region and its mountain scenery.','["Lakeside time","Mountain viewpoints","Nature and soft adventure"]'::jsonb,'editorial_reference',false,false,true,'General destination reference; not a Deurali package or confirmed itinerary.'),
('chitwan','Chitwan','Southern Nepal','A region associated with lowland forests, river landscapes and wildlife experiences.','["Nature and wildlife","River landscapes","Community and cultural experiences"]'::jsonb,'editorial_reference',false,false,true,'General destination reference; not a Deurali package or confirmed itinerary.'),
('lumbini','Lumbini','Southern Nepal','A major Buddhist pilgrimage destination and a place of cultural and spiritual significance.','["Pilgrimage","Monasteries and sacred sites","Cultural heritage"]'::jsonb,'editorial_reference',false,false,true,'General destination reference; not a Deurali package or confirmed itinerary.')
on conflict(slug) do update set name=excluded.name,region=excluded.region,summary=excluded.summary,experiences=excluded.experiences,content_origin=excluded.content_origin,is_company_offer=excluded.is_company_offer,is_verified=excluded.is_verified,is_published=excluded.is_published,source_reference=excluded.source_reference,updated_at=now();
