begin;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null default 'Untitled document'
    check (length(btrim(title)) between 1 and 120 and length(title) <= 120),
  content jsonb not null default '{"type":"doc","content":[{"type":"paragraph"}]}'
    check ((content @> '{"type":"doc"}' and jsonb_typeof(content->'content') = 'array'
            and jsonb_array_length(content->'content') > 0) is true
           and octet_length(content::text) <= 4194304),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index documents_by_owner on public.documents(owner_id, updated_at desc);

create table public.document_shares (
  document_id uuid references public.documents on delete cascade,
  user_id uuid references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key(document_id, user_id)
);
create index shares_by_recipient on public.document_shares(user_id, document_id);

alter table public.documents enable row level security;
alter table public.document_shares enable row level security;
revoke all on public.documents, public.document_shares from public, anon, authenticated;
grant select, insert(title, content), update(title, content) on public.documents to authenticated;
grant select, insert(document_id, user_id), delete on public.document_shares to authenticated;

-- Avoid a documents -> shares -> documents policy cycle.
create schema if not exists draftspace_private;
revoke all on schema draftspace_private from public;
grant usage on schema draftspace_private to authenticated;
create function draftspace_private.owns_document(target uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select from public.documents where id = target and owner_id = auth.uid())
$$;
revoke all on function draftspace_private.owns_document(uuid) from public, anon;
grant execute on function draftspace_private.owns_document(uuid) to authenticated;

create policy read_shares on public.document_shares for select to authenticated
  using (user_id = auth.uid() or draftspace_private.owns_document(document_id));
create policy grant_share on public.document_shares for insert to authenticated
  with check (user_id <> auth.uid() and draftspace_private.owns_document(document_id));
create policy revoke_share on public.document_shares for delete to authenticated
  using (draftspace_private.owns_document(document_id));

create policy create_document on public.documents for insert to authenticated
  with check (owner_id = auth.uid());
create policy read_document on public.documents for select to authenticated
  using (owner_id = auth.uid() or exists (
    select from public.document_shares where document_id = documents.id and user_id = auth.uid()
  ));
create policy edit_document on public.documents for update to authenticated
  using (owner_id = auth.uid() or exists (
    select from public.document_shares where document_id = documents.id and user_id = auth.uid()
  ));

create function draftspace_private.before_edit()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.title is distinct from old.title and old.owner_id is distinct from auth.uid() then
    raise insufficient_privilege using message = 'Only the owner may rename a document';
  end if;
  new.revision := old.revision + 1;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
create trigger edit_document before update on public.documents
  for each row execute function draftspace_private.before_edit();

commit;
