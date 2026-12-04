
grant usage on schema private to anon, authenticated;

alter function public.start_public_conversation() set schema private;
alter function public.agent_get_conversation(text,uuid,uuid) set schema private;
alter function public.agent_save_turn(text,uuid,uuid,text,text,jsonb) set schema private;
alter function public.agent_create_lead(text,uuid,uuid,jsonb,boolean) set schema private;
alter function public.agent_escalate_to_staff(text,uuid,uuid,text,text) set schema private;
alter function public.submit_website_enquiry(text,jsonb) set schema private;

grant execute on function private.start_public_conversation() to anon, authenticated;
grant execute on function private.agent_get_conversation(text,uuid,uuid) to anon, authenticated;
grant execute on function private.agent_save_turn(text,uuid,uuid,text,text,jsonb) to anon, authenticated;
grant execute on function private.agent_create_lead(text,uuid,uuid,jsonb,boolean) to anon, authenticated;
grant execute on function private.agent_escalate_to_staff(text,uuid,uuid,text,text) to anon, authenticated;
grant execute on function private.submit_website_enquiry(text,jsonb) to anon, authenticated;

create or replace function public.start_public_conversation()
returns jsonb language sql security invoker set search_path = ''
as $$ select private.start_public_conversation(); $$;
revoke all on function public.start_public_conversation() from public;
grant execute on function public.start_public_conversation() to anon, authenticated;

create or replace function public.agent_get_conversation(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.agent_get_conversation(p_agent_secret,p_conversation_id,p_conversation_token); $$;
revoke all on function public.agent_get_conversation(text,uuid,uuid) from public;
grant execute on function public.agent_get_conversation(text,uuid,uuid) to anon, authenticated;

create or replace function public.agent_save_turn(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_user_message text,p_assistant_message text,p_context_state jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.agent_save_turn(p_agent_secret,p_conversation_id,p_conversation_token,p_user_message,p_assistant_message,p_context_state); $$;
revoke all on function public.agent_save_turn(text,uuid,uuid,text,text,jsonb) from public;
grant execute on function public.agent_save_turn(text,uuid,uuid,text,text,jsonb) to anon, authenticated;

create or replace function public.agent_create_lead(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_enquiry jsonb,p_contact_consent boolean)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.agent_create_lead(p_agent_secret,p_conversation_id,p_conversation_token,p_enquiry,p_contact_consent); $$;
revoke all on function public.agent_create_lead(text,uuid,uuid,jsonb,boolean) from public;
grant execute on function public.agent_create_lead(text,uuid,uuid,jsonb,boolean) to anon, authenticated;

create or replace function public.agent_escalate_to_staff(p_agent_secret text,p_conversation_id uuid,p_conversation_token uuid,p_reason text,p_priority text default 'normal')
returns jsonb language sql security invoker set search_path = ''
as $$ select private.agent_escalate_to_staff(p_agent_secret,p_conversation_id,p_conversation_token,p_reason,p_priority); $$;
revoke all on function public.agent_escalate_to_staff(text,uuid,uuid,text,text) from public;
grant execute on function public.agent_escalate_to_staff(text,uuid,uuid,text,text) to anon, authenticated;

create or replace function public.submit_website_enquiry(p_agent_secret text,p_enquiry jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.submit_website_enquiry(p_agent_secret,p_enquiry); $$;
revoke all on function public.submit_website_enquiry(text,jsonb) from public;
grant execute on function public.submit_website_enquiry(text,jsonb) to anon, authenticated;
