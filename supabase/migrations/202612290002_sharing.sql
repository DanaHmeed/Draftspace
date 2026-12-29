begin;

create function public.list_writers(target uuid)
returns table(user_id uuid, email text)
language sql stable security definer set search_path = '' as $$
  select s.user_id, u.email::text
  from public.document_shares s join auth.users u on u.id = s.user_id
  where s.document_id = target and draftspace_private.owns_document(target)
  order by s.created_at
$$;

create function public.grant_writer(target uuid, recipient text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  writer uuid;
begin
  if not draftspace_private.owns_document(target) then
    raise insufficient_privilege using message = 'Owner required';
  end if;
  select id into writer from auth.users
    where lower(email) = lower(btrim(recipient)) and email_confirmed_at is not null
    and deleted_at is null and not is_sso_user;
  if writer is null then return 'missing'; end if;
  if writer = auth.uid() then return 'owner'; end if;
  insert into public.document_shares(document_id,user_id) values(target,writer)
    on conflict do nothing;
  return 'granted';
end;
$$;

revoke all on function public.list_writers(uuid), public.grant_writer(uuid,text) from public, anon;
grant execute on function public.list_writers(uuid), public.grant_writer(uuid,text) to authenticated;
notify pgrst, 'reload schema';
commit;
