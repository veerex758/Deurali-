
create table if not exists public.business_settings (
  singleton boolean primary key default true check (singleton = true),
  business_name text not null default 'Deurali Travel',
  team_notification_email text,
  timezone text not null default 'Europe/London',
  auto_acknowledgement_enabled boolean not null default true,
  auto_follow_up_enabled boolean not null default true,
  follow_up_delay_hours integer not null default 24 check (follow_up_delay_hours between 1 and 720),
  flight_assignee_id uuid references public.profiles(id) on delete set null,
  holiday_assignee_id uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_settings_notification_email_check
    check (team_notification_email is null or team_notification_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')
);

insert into public.business_settings(singleton, business_name, timezone)
values (true, 'Deurali Travel', 'Europe/London')
on conflict (singleton) do nothing;

create table if not exists public.notification_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  event_type text not null check (event_type in ('team_notification', 'customer_acknowledgement')),
  recipient text not null,
  channel text not null default 'email' check (channel = 'email'),
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  attempts integer not null default 0 check (attempts >= 0),
  provider text not null default 'resend',
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz
);

create unique index if not exists notification_events_lead_type_uidx
  on public.notification_events(lead_id, event_type);
create index if not exists notification_events_created_at_idx
  on public.notification_events(created_at desc);
create unique index if not exists automated_holiday_followup_lead_uidx
  on public.follow_ups(lead_id)
  where lead_id is not null and title = 'Automated holiday enquiry follow-up';

alter table public.business_settings enable row level security;
alter table public.notification_events enable row level security;

revoke all on public.business_settings from public, anon, authenticated;
grant select, insert, update on public.business_settings to authenticated;
drop policy if exists business_settings_staff_read on public.business_settings;
create policy business_settings_staff_read on public.business_settings
  for select to authenticated using ((select private.is_staff()));
drop policy if exists business_settings_admin_insert on public.business_settings;
create policy business_settings_admin_insert on public.business_settings
  for insert to authenticated with check ((select private.has_role('admin')));
drop policy if exists business_settings_admin_update on public.business_settings;
create policy business_settings_admin_update on public.business_settings
  for update to authenticated
  using ((select private.has_role('admin')))
  with check ((select private.has_role('admin')));

revoke all on public.notification_events from public, anon, authenticated;
grant select on public.notification_events to authenticated;
drop policy if exists notification_events_staff_read on public.notification_events;
create policy notification_events_staff_read on public.notification_events
  for select to authenticated using ((select private.is_staff()));

create or replace function private.agent_get_business_settings(p_agent_secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v jsonb;
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'business_name', business_name,
    'team_notification_email', team_notification_email,
    'timezone', timezone,
    'auto_acknowledgement_enabled', auto_acknowledgement_enabled,
    'auto_follow_up_enabled', auto_follow_up_enabled,
    'follow_up_delay_hours', follow_up_delay_hours,
    'flight_assignee_id', flight_assignee_id,
    'holiday_assignee_id', holiday_assignee_id
  ) into v
  from public.business_settings
  where singleton = true;
  return coalesce(v, '{}'::jsonb);
end;
$function$;

create or replace function private.agent_prepare_lead(p_agent_secret text, p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_lead public.leads%rowtype;
  v_settings public.business_settings%rowtype;
  v_assignee uuid;
  v_follow_up uuid;
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode = '42501';
  end if;
  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found then raise exception 'Lead not found' using errcode = 'P0002'; end if;
  select * into v_settings from public.business_settings where singleton = true;
  if v_lead.enquiry_type = 'flight' then
    v_assignee := v_settings.flight_assignee_id;
  elsif v_lead.enquiry_type = 'holiday' then
    v_assignee := v_settings.holiday_assignee_id;
  end if;
  if v_assignee is not null then
    update public.leads set assigned_to = v_assignee where id = p_lead_id;
    insert into public.activity_logs(actor_type, action, entity_type, entity_id, metadata)
    values ('system', 'lead.routed', 'lead', p_lead_id,
      jsonb_build_object('assigned_to', v_assignee, 'enquiry_type', v_lead.enquiry_type));
  end if;
  if v_lead.enquiry_type = 'holiday'
     and v_lead.consent_to_contact
     and coalesce(v_settings.auto_follow_up_enabled, true) then
    insert into public.follow_ups(lead_id, title, notes, priority, status, due_at)
    values (
      p_lead_id,
      'Automated holiday enquiry follow-up',
      'Review the customer’s holiday preferences and contact them using the consented details. This is an enquiry, not a confirmed package or booking.',
      case when v_lead.qualification_score >= 75 then 'high' else 'normal' end,
      'open',
      now() + make_interval(hours => coalesce(v_settings.follow_up_delay_hours, 24))
    )
    on conflict (lead_id) where lead_id is not null and title = 'Automated holiday enquiry follow-up'
    do nothing
    returning id into v_follow_up;
    if v_follow_up is not null then
      insert into public.activity_logs(actor_type, action, entity_type, entity_id, metadata)
      values ('system', 'follow_up.automatically_scheduled', 'follow_up', v_follow_up,
        jsonb_build_object('lead_id', p_lead_id, 'due_at', now() + make_interval(hours => coalesce(v_settings.follow_up_delay_hours, 24))));
    else
      select id into v_follow_up from public.follow_ups
      where lead_id = p_lead_id and title = 'Automated holiday enquiry follow-up'
      limit 1;
    end if;
  end if;
  return jsonb_build_object(
    'ok', true,
    'assigned_to', v_assignee,
    'follow_up_id', v_follow_up,
    'follow_up_scheduled', v_follow_up is not null
  );
end;
$function$;

create or replace function private.agent_begin_notification(
  p_agent_secret text,
  p_lead_id uuid,
  p_event_type text,
  p_recipient text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_id uuid;
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode = '42501';
  end if;
  if p_event_type not in ('team_notification', 'customer_acknowledgement')
     or nullif(trim(coalesce(p_recipient, '')), '') is null
     or not exists (select 1 from public.leads where id = p_lead_id) then
    raise exception 'Notification request is invalid' using errcode = '22023';
  end if;
  insert into public.notification_events(lead_id, event_type, recipient, status, attempts)
  values (p_lead_id, p_event_type, left(trim(p_recipient), 254), 'pending', 1)
  on conflict (lead_id, event_type) do update
    set recipient = excluded.recipient,
        status = 'pending',
        attempts = public.notification_events.attempts + 1,
        error_message = null,
        provider_message_id = null,
        updated_at = now(),
        sent_at = null
    where public.notification_events.status in ('failed', 'skipped')
  returning id into v_id;
  return jsonb_build_object('ok', true, 'send_allowed', v_id is not null, 'event_id', v_id);
end;
$function$;

create or replace function private.agent_log_notification(
  p_agent_secret text,
  p_lead_id uuid,
  p_event_type text,
  p_recipient text,
  p_status text,
  p_provider_message_id text default null,
  p_error_message text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_id uuid;
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode = '42501';
  end if;
  if p_event_type not in ('team_notification', 'customer_acknowledgement')
     or p_status not in ('sent', 'failed', 'skipped')
     or not exists (select 1 from public.leads where id = p_lead_id) then
    raise exception 'Notification result is invalid' using errcode = '22023';
  end if;
  insert into public.notification_events(lead_id, event_type, recipient, status, attempts, provider_message_id, error_message, sent_at)
  values (
    p_lead_id, p_event_type, left(trim(coalesce(p_recipient, 'not configured')), 254),
    p_status, 0, left(p_provider_message_id, 200),
    left(p_error_message, 1000), case when p_status = 'sent' then now() else null end
  )
  on conflict (lead_id, event_type) do update set
    recipient = excluded.recipient,
    status = excluded.status,
    provider_message_id = excluded.provider_message_id,
    error_message = excluded.error_message,
    updated_at = now(),
    sent_at = excluded.sent_at
  returning id into v_id;
  insert into public.activity_logs(actor_type, action, entity_type, entity_id, metadata)
  values (
    'system',
    case when p_status = 'sent' then 'notification.sent'
         when p_status = 'failed' then 'notification.failed'
         else 'notification.skipped' end,
    'lead',
    p_lead_id,
    jsonb_build_object(
      'event_type', p_event_type,
      'recipient', left(coalesce(p_recipient, 'not configured'), 254),
      'status', p_status,
      'provider_message_id', left(coalesce(p_provider_message_id, ''), 200),
      'reason', left(coalesce(p_error_message, ''), 300)
    )
  );
  return jsonb_build_object('ok', true, 'event_id', v_id);
end;
$function$;

create or replace function public.agent_get_business_settings(p_agent_secret text)
returns jsonb language sql set search_path = ''
as $function$ select private.agent_get_business_settings(p_agent_secret); $function$;

create or replace function public.agent_prepare_lead(p_agent_secret text, p_lead_id uuid)
returns jsonb language sql set search_path = ''
as $function$ select private.agent_prepare_lead(p_agent_secret, p_lead_id); $function$;

create or replace function public.agent_begin_notification(
  p_agent_secret text, p_lead_id uuid, p_event_type text, p_recipient text
)
returns jsonb language sql set search_path = ''
as $function$ select private.agent_begin_notification(p_agent_secret, p_lead_id, p_event_type, p_recipient); $function$;

create or replace function public.agent_log_notification(
  p_agent_secret text, p_lead_id uuid, p_event_type text, p_recipient text,
  p_status text, p_provider_message_id text default null, p_error_message text default null
)
returns jsonb language sql set search_path = ''
as $function$ select private.agent_log_notification(
  p_agent_secret, p_lead_id, p_event_type, p_recipient, p_status,
  p_provider_message_id, p_error_message
); $function$;

revoke all on function public.agent_get_business_settings(text) from public;
revoke all on function public.agent_prepare_lead(text, uuid) from public;
revoke all on function public.agent_begin_notification(text, uuid, text, text) from public;
revoke all on function public.agent_log_notification(text, uuid, text, text, text, text, text) from public;
grant execute on function public.agent_get_business_settings(text) to anon, authenticated;
grant execute on function public.agent_prepare_lead(text, uuid) to anon, authenticated;
grant execute on function public.agent_begin_notification(text, uuid, text, text) to anon, authenticated;
grant execute on function public.agent_log_notification(text, uuid, text, text, text, text, text) to anon, authenticated;
