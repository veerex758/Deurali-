
drop function if exists public.start_public_conversation();
drop function if exists private.start_public_conversation();

create or replace function private.start_public_conversation(p_agent_secret text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid := gen_random_uuid();
  v_token uuid := gen_random_uuid();
begin
  if not private.agent_secret_valid(p_agent_secret) then
    raise exception 'Agent authentication failed' using errcode = '42501';
  end if;
  insert into public.conversations(id,public_token_hash,channel,status)
  values(v_id,encode(extensions.digest(convert_to(v_token::text,'UTF8'),'sha256'),'hex'),'website','active');
  return jsonb_build_object('conversation_id',v_id,'conversation_token',v_token);
end;
$$;
revoke all on function private.start_public_conversation(text) from public;
grant execute on function private.start_public_conversation(text) to anon,authenticated;

create or replace function public.start_public_conversation(p_agent_secret text)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.start_public_conversation(p_agent_secret); $$;
revoke all on function public.start_public_conversation(text) from public;
grant execute on function public.start_public_conversation(text) to anon,authenticated;
