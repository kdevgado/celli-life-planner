-- Run once in a fresh Supabase project after replacing both UUIDs.
create table public.members (
 id uuid primary key references auth.users on delete cascade,
 name text unique not null check(name in ('Eliana','Elias Valor'))
);
insert into public.members values ('ELIANA_UUID','Eliana'),('ELIAS_VALOR_UUID','Elias Valor');
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;
create policy own_profile on public.members for select to authenticated using (id = auth.uid());

create table public.planners (
 space text primary key,
 body jsonb not null default '{"tasks":[],"events":[],"goals":[],"photos":[],"notes":{},"days":{},"plan":{},"timer":null}',
 version bigint not null default 0
);
insert into public.planners(space) values ('Eliana'),('Elias Valor'),('Us');
alter table public.planners enable row level security;
revoke all on public.planners from anon, authenticated;
grant select, update(body,version) on public.planners to authenticated;
create policy visible_planners on public.planners for select to authenticated
 using (exists(select from public.members m where m.id=auth.uid() and (space=m.name or space='Us')));
create policy edit_planners on public.planners for update to authenticated
 using (exists(select from public.members m where m.id=auth.uid() and (space=m.name or space='Us')))
 with check (exists(select from public.members m where m.id=auth.uid() and (space=m.name or space='Us')));

-- The planners SELECT policy determines which changes each subscriber receives.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planners'
  ) then
    alter publication supabase_realtime add table public.planners;
  end if;
end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('albums','albums',false,5242880,array['image/jpeg']);
create policy read_album on storage.objects for select to authenticated using
(bucket_id='albums' and exists(select from public.members m where m.id=auth.uid() and (storage.foldername(storage.objects.name))[1] in (m.name,'Us')));
create policy add_photo on storage.objects for insert to authenticated with check
(bucket_id='albums' and exists(select from public.members m where m.id=auth.uid() and (storage.foldername(storage.objects.name))[1] in (m.name,'Us')));
create policy delete_photo on storage.objects for delete to authenticated using
(bucket_id='albums' and exists(select from public.members m where m.id=auth.uid() and (storage.foldername(storage.objects.name))[1] in (m.name,'Us')));
