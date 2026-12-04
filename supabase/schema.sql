create extension if not exists pgcrypto;
create table if not exists public.leads(id uuid primary key default gen_random_uuid(),enquiry_type text not null default 'general' check(enquiry_type in('flight','general','holiday')),full_name text not null,email text not null,phone text not null,origin text,destination text,departure_date date,return_date date,journey_type text,passengers text,travel_class text,interest text,message text,status text not null default 'new' check(status in('new','contacted','qualified','in_progress','closed','spam')),consent_to_contact boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index if not exists leads_created_at_idx on public.leads(created_at desc);
create index if not exists leads_status_idx on public.leads(status);
create index if not exists leads_email_idx on public.leads(email);
alter table public.leads enable row level security;
-- Browser roles receive no direct access. Next.js server writes with SUPABASE_SERVICE_ROLE_KEY only.
-- Keep the service role key server-side. Add explicit staff policies in the admin phase.
