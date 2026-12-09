create table if not exists public.nepal_knowledge (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  knowledge_kind text not null check (knowledge_kind in ('company','contact','service','destination')),
  title text not null,
  content text not null,
  verification_status text not null default 'directory_listed' check (verification_status in ('directory_listed','company_confirmed','editorial_reference')),
  source_label text not null,
  source_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nepal_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  enquiry_type text not null check (enquiry_type in ('trekking','adventure','wildlife','culture','holiday','accommodation','general')),
  full_name text not null check (char_length(full_name) between 2 and 160),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null check (char_length(phone) between 7 and 30),
  destination text,
  travel_window text,
  travel_start_date date,
  travel_end_date date,
  party_size smallint check (party_size between 1 and 50),
  interests text,
  message text,
  contact_consent boolean not null default false,
  consent_recorded_at timestamptz,
  status text not null default 'new' check (status in ('new','reviewed','contacted','closed','spam')),
  source text not null default 'nepal_website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nepal_enquiry_dates_order check (travel_end_date is null or travel_start_date is null or travel_end_date >= travel_start_date)
);

create index if not exists nepal_knowledge_published_idx on public.nepal_knowledge(is_published,knowledge_kind);
create index if not exists nepal_enquiries_created_idx on public.nepal_enquiries(created_at desc);
create index if not exists nepal_enquiries_status_idx on public.nepal_enquiries(status);

alter table public.nepal_knowledge enable row level security;
alter table public.nepal_enquiries enable row level security;

revoke all on table public.nepal_knowledge from public,anon,authenticated;
grant select on table public.nepal_knowledge to anon,authenticated;
grant insert,update,delete on table public.nepal_knowledge to authenticated;
create policy nepal_knowledge_public_read on public.nepal_knowledge
  for select to anon,authenticated using (is_published = true);
create policy nepal_knowledge_admin_manage on public.nepal_knowledge
  for all to authenticated using ((select private.has_role('admin')))
  with check ((select private.has_role('admin')));

revoke all on table public.nepal_enquiries from public,anon,authenticated;
grant select,update on table public.nepal_enquiries to authenticated;
create policy nepal_enquiries_staff_read on public.nepal_enquiries
  for select to authenticated using ((select private.is_staff()));
create policy nepal_enquiries_staff_update on public.nepal_enquiries
  for update to authenticated using ((select private.is_staff()))
  with check ((select private.is_staff()));

create or replace function private.submit_nepal_website_enquiry(p_agent_secret text,p_enquiry jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(trim(coalesce(p_enquiry->>'full_name','')),160);
  v_email text := lower(left(trim(coalesce(p_enquiry->>'email','')),254));
  v_phone text := left(trim(coalesce(p_enquiry->>'phone','')),30);
  v_type text := coalesce(p_enquiry->>'enquiry_type','general');
  v_destination text := left(trim(coalesce(p_enquiry->>'destination','')),140);
  v_window text := left(trim(coalesce(p_enquiry->>'travel_window','')),160);
  v_start date;
  v_end date;
  v_party smallint;
  v_ref text;
  v_id uuid;
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode='42501';
  end if;
  if coalesce((p_enquiry->>'contact_consent')::boolean,false) is not true then
    return jsonb_build_object('ok',false,'error','Explicit contact consent is required.');
  end if;
  if char_length(v_name)<2
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or v_phone !~ '^[+()0-9 .-]{7,30}$' then
    return jsonb_build_object('ok',false,'error','Please check your name, email and phone number.');
  end if;
  if v_type not in ('trekking','adventure','wildlife','culture','holiday','accommodation','general') then
    return jsonb_build_object('ok',false,'error','Invalid Nepal travel enquiry type.');
  end if;
  if coalesce(p_enquiry->>'travel_start_date','') <> '' then
    if coalesce(p_enquiry->>'travel_start_date','') !~ '^\d{4}-\d{2}-\d{2}$' then
      return jsonb_build_object('ok',false,'error','Please provide a valid travel start date.');
    end if;
    v_start := (p_enquiry->>'travel_start_date')::date;
    if v_start < current_date then
      return jsonb_build_object('ok',false,'error','Travel start date cannot be in the past.');
    end if;
  end if;
  if coalesce(p_enquiry->>'travel_end_date','') <> '' then
    if coalesce(p_enquiry->>'travel_end_date','') !~ '^\d{4}-\d{2}-\d{2}$' then
      return jsonb_build_object('ok',false,'error','Please provide a valid travel end date.');
    end if;
    v_end := (p_enquiry->>'travel_end_date')::date;
  end if;
  if v_end is not null and v_start is not null and v_end < v_start then
    return jsonb_build_object('ok',false,'error','Travel end date must be on or after the start date.');
  end if;
  if coalesce(p_enquiry->>'party_size','') <> '' then
    if coalesce(p_enquiry->>'party_size','') !~ '^\d+$' then
      return jsonb_build_object('ok',false,'error','Party size must be a whole number.');
    end if;
    v_party := (p_enquiry->>'party_size')::smallint;
    if v_party < 1 or v_party > 50 then
      return jsonb_build_object('ok',false,'error','Party size must be between 1 and 50.');
    end if;
  end if;

  v_ref := 'NPL-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into public.nepal_enquiries(
    reference_code,enquiry_type,full_name,email,phone,destination,travel_window,
    travel_start_date,travel_end_date,party_size,interests,message,
    contact_consent,consent_recorded_at,status,source
  )
  values(
    v_ref,v_type,v_name,v_email,v_phone,nullif(v_destination,''),nullif(v_window,''),
    v_start,v_end,v_party,left(coalesce(p_enquiry->>'interests',''),500),
    left(coalesce(p_enquiry->>'message',''),2500),true,now(),'new','nepal_website'
  )
  returning id into v_id;
  return jsonb_build_object('ok',true,'enquiry_id',v_id,'reference_code',v_ref);
exception
  when invalid_text_representation or datetime_field_overflow or numeric_value_out_of_range then
    return jsonb_build_object('ok',false,'error','Please check your travel dates and party size.');
end;
$$;

revoke all on function private.submit_nepal_website_enquiry(text,jsonb) from public,anon,authenticated;
grant usage on schema private to anon,authenticated;
grant execute on function private.submit_nepal_website_enquiry(text,jsonb) to anon,authenticated;

create or replace function public.submit_nepal_website_enquiry(p_agent_secret text,p_enquiry jsonb)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.submit_nepal_website_enquiry(p_agent_secret,p_enquiry);
$$;
revoke all on function public.submit_nepal_website_enquiry(text,jsonb) from public;
grant execute on function public.submit_nepal_website_enquiry(text,jsonb) to anon,authenticated;

insert into public.nepal_knowledge(slug,knowledge_kind,title,content,verification_status,source_label,is_published)
values
('company-identity','company','Company identity','The target company is identified in public business-directory listings as Deurali Travel & Tours Pvt. Ltd. in Nepal. The exact registered legal name and branding should be reconfirmed directly with the company.','directory_listed','Public directory listing; company confirmation required',true),
('managing-director','company','Managing director listing','A public business-directory profile names Golman Gurung as managing director. Confirm the current role and spelling directly with the company before publication.','directory_listed','Public directory profile; company confirmation required',true),
('kathmandu-office','contact','Kathmandu office listing','Public listings give the Kathmandu office area as Sundhara / Bagdurbar, Kathmandu, Nepal, and list telephone +977 1-5353308. Exact address, current telephone routing and opening hours are not confirmed.','directory_listed','Public directory listing; current contact details require confirmation',true),
('pokhara-office','contact','Pokhara branch listing','Public listings give a Pokhara branch location as Prithvi Chowk, Pokhara, Nepal, and list telephone +977 61-573365. Exact address and current telephone routing are not confirmed.','directory_listed','Public directory listing; current contact details require confirmation',true),
('primary-email','contact','Primary email listing','Public listings show info@deuralitravel.com.np. Confirm that the inbox is active and controlled by the target company.','directory_listed','Public directory listing; current email ownership requires confirmation',true),
('alternative-email','contact','Alternative email listing','Public listings also show deuralitt@gmail.com. Confirm that the inbox is active and controlled by the target company.','directory_listed','Public directory listing; current email ownership requires confirmation',true),
('trekking-services','service','Trekking and mountain travel','An older public business profile describes trekking and mountain travel. Current routes, permits, guides, seasons, inclusions, prices and availability are not verified.','directory_listed','Public directory service description; current offerings require confirmation',true),
('adventure-services','service','Adventure activities','An older public business profile describes white-water rafting, rock climbing and mountain biking. Current operators, safety arrangements, dates, prices and availability are not verified.','directory_listed','Public directory service description; current offerings require confirmation',true),
('wildlife-services','service','Wildlife and nature','An older public business profile describes wildlife safaris, national park visits and bird watching. Current locations, permits, guides, prices and availability are not verified.','directory_listed','Public directory service description; current offerings require confirmation',true),
('culture-services','service','Cultural and heritage tours','An older public business profile describes cultural tours, village experiences, local culture and pilgrimage travel. Current itineraries and availability are not verified.','directory_listed','Public directory service description; current offerings require confirmation',true),
('holiday-services','service','Holiday and group travel','An older public business profile describes family holidays, school trips, group tours and tailor-made itineraries. Specific packages, inclusions, prices and availability are not verified.','directory_listed','Public directory service description; current offerings require confirmation',true),
('accommodation-services','service','Hotels and accommodation','An older public business profile describes hotel and lodge arrangements. No property inventory, rates or current room availability is verified.','directory_listed','Public directory service description; current offerings require confirmation',true)
on conflict(slug) do update set
  knowledge_kind=excluded.knowledge_kind,title=excluded.title,content=excluded.content,
  verification_status=excluded.verification_status,source_label=excluded.source_label,
  is_published=excluded.is_published,updated_at=now();