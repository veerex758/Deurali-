-- Deurali enquiry inbox schema.
-- Review with the business owner before applying to the approved Supabase project.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  enquiry_type text not null check (enquiry_type in ('flight', 'general', 'holiday')),
  full_name text not null check (char_length(full_name) between 2 and 160),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 30),
  origin text,
  destination text,
  departure_date date,
  return_date date,
  journey_type text check (journey_type in ('return', 'one_way')),
  adults smallint check (adults between 1 and 9),
  children smallint check (children between 0 and 8),
  infants smallint check (infants between 0 and 8),
  travel_class text,
  interest text,
  message text check (char_length(message) <= 4000),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'qualified', 'in_progress', 'closed', 'spam')),
  consent_to_contact boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_return_after_departure
    check (return_date is null or departure_date is null or return_date >= departure_date),
  constraint leads_one_way_no_return
    check (journey_type is distinct from 'one_way' or return_date is null),
  constraint leads_infant_adult_ratio
    check (infants is null or adults is null or infants <= adults)
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_email_idx on public.leads (email);

alter table public.leads enable row level security;

-- Public browser roles must not read or write lead records directly.
revoke all on table public.leads from anon, authenticated;
grant insert on table public.leads to service_role;

-- Staff dashboard policies and roles are intentionally deferred to the admin phase.
-- Keep SUPABASE_SERVICE_ROLE_KEY in server-side Vercel environment variables only.
