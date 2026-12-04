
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
  v_due_at timestamptz;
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
    v_due_at := now() + make_interval(hours => coalesce(v_settings.follow_up_delay_hours, 24));
    insert into public.follow_ups(lead_id, assigned_to, title, notes, priority, status, due_at)
    values (
      p_lead_id,
      v_assignee,
      'Automated holiday enquiry follow-up',
      'Review the customer’s holiday preferences and contact them using the consented details. This is an enquiry, not a confirmed package or booking.',
      case when v_lead.qualification_score >= 75 then 'high' else 'normal' end,
      'open',
      v_due_at
    )
    on conflict (lead_id) where lead_id is not null and title = 'Automated holiday enquiry follow-up'
    do nothing
    returning id into v_follow_up;

    if v_follow_up is not null then
      insert into public.activity_logs(actor_type, action, entity_type, entity_id, metadata)
      values ('system', 'follow_up.automatically_scheduled', 'follow_up', v_follow_up,
        jsonb_build_object('lead_id', p_lead_id, 'assigned_to', v_assignee, 'due_at', v_due_at));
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
    'follow_up_scheduled', v_follow_up is not null,
    'follow_up_assigned_to', case when v_follow_up is not null then v_assignee else null end
  );
end;
$function$;
