-- Independent Dazabeth Hotels database; apply only to its designated Supabase project.
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null,full_name text,role text not null default 'pending' check(role in('pending','staff','admin')),
 is_active boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.enquiries(
 id uuid primary key default gen_random_uuid(),reference_code text not null unique,
 full_name text not null check(char_length(full_name) between 2 and 120),
 email text not null check(char_length(email) between 5 and 254),
 phone text not null check(char_length(phone) between 7 and 30),
 enquiry_type text not null check(enquiry_type in('room','event','dining','general')),
 check_in date,check_out date,guests smallint not null default 1 check(guests between 1 and 50),
 room_preference text,message text,status text not null default 'new' check(status in('new','contacted','in_progress','closed','spam')),
 source text not null default 'website',consent_to_contact boolean not null default false,consent_recorded_at timestamptz,
 assigned_to uuid references public.profiles(id),created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 constraint valid_enquiry_dates check(check_out is null or check_in is null or check_out>=check_in)
);
create table if not exists public.conversations(
 id uuid primary key default gen_random_uuid(),session_token_hash text not null,consent_to_store boolean not null default false,
 status text not null default 'open' check(status in('open','reviewed','closed')),last_message_at timestamptz not null default now(),created_at timestamptz not null default now()
);
create table if not exists public.messages(
 id uuid primary key default gen_random_uuid(),conversation_id uuid not null references public.conversations(id) on delete cascade,
 role text not null check(role in('user','assistant')),content text not null check(char_length(content) between 1 and 2200),created_at timestamptz not null default now()
);
create table if not exists public.follow_ups(
 id uuid primary key default gen_random_uuid(),enquiry_id uuid references public.enquiries(id) on delete set null,
 assigned_to uuid references public.profiles(id),title text not null,notes text,
 priority text not null default 'normal' check(priority in('low','normal','high','urgent')),
 status text not null default 'open' check(status in('open','in_progress','completed','cancelled')),
 due_at timestamptz,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.knowledge_base(
 id uuid primary key default gen_random_uuid(),title text not null,
 category text not null check(category in('rooms','dining','events','contact','policies','general')),
 content text not null,approval_status text not null default 'pending' check(approval_status in('pending','approved','rejected')),
 is_published boolean not null default false,created_by uuid references public.profiles(id),approved_by uuid references public.profiles(id),
 approved_at timestamptz,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.hotel_settings(
 singleton boolean primary key default true check(singleton),business_name text not null default 'Dazabeth Hotels',
 phone text not null default '+234 909 000 1001',
 address text not null default 'R35H+8P9, Okeola, Iya, Kabba 261101, Kogi State, Nigeria',
 notification_email text,timezone text not null default 'Africa/Lagos',updated_by uuid references public.profiles(id),updated_at timestamptz not null default now()
);
create table if not exists public.activity_logs(
 id uuid primary key default gen_random_uuid(),actor_id uuid references public.profiles(id),
 actor_type text not null check(actor_type in('staff','admin','system')),action text not null,entity_type text,entity_id uuid,
 metadata jsonb not null default '{}'::jsonb,created_at timestamptz not null default now()
);
create table if not exists public.notification_events(
 id uuid primary key default gen_random_uuid(),enquiry_id uuid not null references public.enquiries(id) on delete cascade,
 event_type text not null check(event_type in('team_notification')),recipient text not null,
 status text not null default 'pending' check(status in('pending','sent','failed','skipped')),provider text not null default 'resend',
 provider_message_id text,error_message text,attempts integer not null default 0 check(attempts>=0),created_at timestamptz not null default now(),sent_at timestamptz
);
insert into public.hotel_settings(singleton) values(true) on conflict(singleton) do nothing;

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,email,full_name,role,is_active)
 values(new.id,coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'full_name',''),'pending',false)
 on conflict(id) do update set email=excluded.email;
 return new;
end;
$$;
revoke all on function private.handle_new_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created_dazabeth on auth.users;
create trigger on_auth_user_created_dazabeth after insert on auth.users for each row execute function private.handle_new_user();

alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.follow_ups enable row level security;
alter table public.knowledge_base enable row level security;
alter table public.hotel_settings enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notification_events enable row level security;

revoke all on public.profiles,public.enquiries,public.conversations,public.messages,public.follow_ups,public.knowledge_base,public.hotel_settings,public.activity_logs,public.notification_events from anon,authenticated;
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
create policy "Staff can read own profile" on public.profiles for select to authenticated using((select auth.uid())=id);

create index if not exists enquiries_created_at_idx on public.enquiries(created_at desc);
create index if not exists enquiries_status_idx on public.enquiries(status);
create index if not exists follow_ups_status_due_idx on public.follow_ups(status,due_at);
create index if not exists conversations_created_at_idx on public.conversations(created_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id,created_at);
create index if not exists knowledge_approved_published_idx on public.knowledge_base(approval_status,is_published);
create index if not exists activity_logs_created_idx on public.activity_logs(created_at desc);


-- Least-privilege guest workflows and staff dashboard access.
create or replace function public.create_guest_enquiry(
 p_full_name text,p_email text,p_phone text,p_enquiry_type text,p_check_in date,p_check_out date,
 p_guests smallint,p_room_preference text,p_message text,p_consent_to_contact boolean
)
returns table(enquiry_id uuid,reference_code text)
language plpgsql security definer set search_path=''
as $$
declare
 v_id uuid;
 v_code text := 'DZ-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 v_type text := coalesce(p_enquiry_type,'general');
begin
 if p_consent_to_contact is distinct from true then raise exception 'Guest contact consent is required.'; end if;
 if length(trim(coalesce(p_full_name,''))) not between 2 and 120
    or length(trim(coalesce(p_email,''))) not between 5 and 254
    or length(trim(coalesce(p_phone,''))) not between 7 and 30
    or v_type not in ('room','event','dining','general')
    or coalesce(p_guests,1) not between 1 and 50
    or (p_check_in is not null and p_check_out is not null and p_check_out < p_check_in) then
   raise exception 'Enquiry details are invalid.';
 end if;
 insert into public.enquiries(reference_code,full_name,email,phone,enquiry_type,check_in,check_out,guests,
   room_preference,message,status,source,consent_to_contact,consent_recorded_at)
 values(v_code,trim(p_full_name),lower(trim(p_email)),trim(p_phone),v_type,p_check_in,p_check_out,
   coalesce(p_guests,1),nullif(trim(coalesce(p_room_preference,'')),''),nullif(trim(coalesce(p_message,'')),''),
   'new','website',true,now()) returning id into v_id;
 insert into public.follow_ups(enquiry_id,title,notes,priority,status)
 values(v_id,
   case v_type when 'room' then 'Respond to accommodation enquiry'
     when 'event' then 'Respond to event / conference enquiry'
     when 'dining' then 'Respond to dining enquiry' else 'Respond to guest enquiry' end,
   'Reference '||v_code||'. Contact '||trim(p_full_name)||' at '||trim(p_phone)||'.',
   case when v_type='event' then 'high' else 'normal' end,'open');
 insert into public.activity_logs(actor_type,action,entity_type,entity_id,metadata)
 values('system','enquiry_received','enquiry',v_id,
   jsonb_build_object('reference_code',v_code,'enquiry_type',v_type,'source','website'));
 return query select v_id,v_code;
end;
$$;
revoke all on function public.create_guest_enquiry(text,text,text,text,date,date,smallint,text,text,boolean) from public,anon,authenticated;
grant execute on function public.create_guest_enquiry(text,text,text,text,date,date,smallint,text,text,boolean) to anon;

create or replace function public.get_published_guest_knowledge()
returns table(title text,content text,category text)
language sql stable security definer set search_path=''
as $$
 select kb.title,kb.content,kb.category from public.knowledge_base kb
 where kb.approval_status='approved' and kb.is_published=true order by kb.created_at desc limit 30;
$$;
revoke all on function public.get_published_guest_knowledge() from public,anon,authenticated;
grant execute on function public.get_published_guest_knowledge() to anon,authenticated;

create or replace function public.save_guest_chat(
 p_conversation_id uuid,p_conversation_token text,p_consent_to_store boolean,
 p_user_message text,p_assistant_message text
)
returns table(conversation_id uuid,conversation_token text)
language plpgsql security definer set search_path=''
as $$
declare v_id uuid; v_token text;
begin
 if p_consent_to_store is distinct from true then return; end if;
 if length(trim(coalesce(p_user_message,''))) not between 1 and 1000
    or length(trim(coalesce(p_assistant_message,''))) not between 1 and 2200 then
   raise exception 'Conversation message is invalid.';
 end if;
 if p_conversation_id is not null and coalesce(p_conversation_token,'') <> '' then
   select c.id into v_id from public.conversations c
   where c.id=p_conversation_id
     and c.session_token_hash=encode(extensions.digest(p_conversation_token,'sha256'),'hex')
     and c.consent_to_store=true;
 end if;
 if v_id is null then
   v_id:=gen_random_uuid(); v_token:=gen_random_uuid()::text;
   insert into public.conversations(id,session_token_hash,consent_to_store,status)
   values(v_id,encode(extensions.digest(v_token,'sha256'),'hex'),true,'open');
 else v_token:=p_conversation_token;
 end if;
 insert into public.messages(conversation_id,role,content)
 values(v_id,'user',trim(p_user_message)),(v_id,'assistant',trim(p_assistant_message));
 update public.conversations set last_message_at=now() where id=v_id;
 return query select v_id,v_token;
end;
$$;
revoke all on function public.save_guest_chat(uuid,text,boolean,text,text) from public,anon,authenticated;
grant execute on function public.save_guest_chat(uuid,text,boolean,text,text) to anon,authenticated;

drop policy if exists "Staff can read own profile" on public.profiles;
create policy "Staff can read own profile" on public.profiles for select to authenticated using((select auth.uid())=id);
drop policy if exists "Dazabeth staff select" on public.enquiries;
drop policy if exists "Dazabeth staff update" on public.enquiries;
create policy "Dazabeth staff select" on public.enquiries for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
create policy "Dazabeth staff update" on public.enquiries for update to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));

drop policy if exists "Dazabeth staff select" on public.follow_ups;
drop policy if exists "Dazabeth staff update" on public.follow_ups;
create policy "Dazabeth staff select" on public.follow_ups for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
create policy "Dazabeth staff update" on public.follow_ups for update to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));

drop policy if exists "Dazabeth staff select" on public.conversations;
drop policy if exists "Dazabeth staff select" on public.messages;
create policy "Dazabeth staff select" on public.conversations for select to authenticated
 using(consent_to_store and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
create policy "Dazabeth staff select" on public.messages for select to authenticated
 using(exists(select 1 from public.conversations c where c.id=conversation_id and c.consent_to_store)
   and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));

drop policy if exists "Dazabeth staff select" on public.knowledge_base;
drop policy if exists "Dazabeth admins insert" on public.knowledge_base;
drop policy if exists "Dazabeth admins update" on public.knowledge_base;
create policy "Dazabeth staff select" on public.knowledge_base for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
create policy "Dazabeth admins insert" on public.knowledge_base for insert to authenticated
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'));
create policy "Dazabeth admins update" on public.knowledge_base for update to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'));

drop policy if exists "Dazabeth staff select" on public.hotel_settings;
drop policy if exists "Dazabeth admins update" on public.hotel_settings;
create policy "Dazabeth staff select" on public.hotel_settings for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
create policy "Dazabeth admins update" on public.hotel_settings for update to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'));

drop policy if exists "Dazabeth admins select" on public.activity_logs;
drop policy if exists "Dazabeth staff insert" on public.activity_logs;
create policy "Dazabeth admins select" on public.activity_logs for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'));
create policy "Dazabeth staff insert" on public.activity_logs for insert to authenticated
 with check(actor_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role in('admin','staff')));
drop policy if exists "Dazabeth admins select" on public.notification_events;
create policy "Dazabeth admins select" on public.notification_events for select to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.is_active and p.role='admin'));

grant usage on schema public to anon,authenticated;
grant select on public.profiles to authenticated;
grant select,update on public.enquiries,public.follow_ups to authenticated;
grant select on public.conversations,public.messages to authenticated;
grant select,insert,update on public.knowledge_base to authenticated;
grant select,update on public.hotel_settings to authenticated;
grant select,insert on public.activity_logs to authenticated;
grant select on public.notification_events to authenticated;
create index if not exists activity_logs_actor_id_idx on public.activity_logs(actor_id);
create index if not exists enquiries_assigned_to_idx on public.enquiries(assigned_to);
create index if not exists follow_ups_assigned_to_idx on public.follow_ups(assigned_to);
create index if not exists follow_ups_enquiry_id_idx on public.follow_ups(enquiry_id);
create index if not exists hotel_settings_updated_by_idx on public.hotel_settings(updated_by);
create index if not exists knowledge_base_approved_by_idx on public.knowledge_base(approved_by);
create index if not exists knowledge_base_created_by_idx on public.knowledge_base(created_by);
create index if not exists notification_events_enquiry_id_idx on public.notification_events(enquiry_id);
notify pgrst,'reload schema';
