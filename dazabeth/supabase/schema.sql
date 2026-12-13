-- Dazabeth's independent database. Never run this in the Deurali project.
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

-- New Auth users are disabled pending approval by the actual property administrator.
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
