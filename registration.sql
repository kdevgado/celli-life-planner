-- Add self-service accounts to a configured Our Life planner. The original
-- members, planner rows, photos, policies and Auth identities stay in place.
begin;

create table if not exists public.planner_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  personal_space text not null unique references public.planners(space),
  first_name text not null,
  last_name text not null,
  theme text not null check (theme in ('blush','cyan')),
  shared_space text references public.planners(space),
  seat smallint not null default 1 check (seat in (1,2)),
  unique (shared_space, seat),
  check (personal_space = 'person-' || user_id::text),
  check (shared_space is null or shared_space like 'pair-%')
);
create table if not exists public.planner_invitations (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null unique references public.planner_accounts(user_id) on delete cascade,
  recipient text not null,
  expires_at timestamptz not null default now() + interval '7 days'
);
create index if not exists planner_invite_mail on public.planner_invitations(recipient);
alter table public.planner_accounts enable row level security;
alter table public.planner_invitations enable row level security;
revoke all on public.planner_accounts, public.planner_invitations from public, anon, authenticated;
grant select on public.planner_accounts to authenticated;
drop policy if exists own_planner_account on public.planner_accounts;
create policy own_planner_account on public.planner_accounts for select to authenticated
  using (user_id = (select auth.uid()));

-- RLS only exposes the caller's account row. The two legacy users still use
-- their original, separate public.members policies.
drop policy if exists member_read on public.planners;
create policy member_read on public.planners for select to authenticated
  using (exists(select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and space in (a.personal_space,a.shared_space)));
drop policy if exists member_write on public.planners;
create policy member_write on public.planners for update to authenticated
  using (exists(select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and space in (a.personal_space,a.shared_space)))
  with check (exists(select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and space in (a.personal_space,a.shared_space)));

drop policy if exists member_photo_read on storage.objects;
create policy member_photo_read on storage.objects for select to authenticated
  using (bucket_id='albums' and exists (select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and (storage.foldername(name))[1] in (a.personal_space,a.shared_space)));
drop policy if exists member_photo_add on storage.objects;
create policy member_photo_add on storage.objects for insert to authenticated
  with check (bucket_id='albums' and exists (select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and (storage.foldername(name))[1] in (a.personal_space,a.shared_space)));
drop policy if exists member_photo_delete on storage.objects;
create policy member_photo_delete on storage.objects for delete to authenticated
  using (bucket_id='albums' and exists (select from public.planner_accounts a
    where a.user_id=(select auth.uid()) and (storage.foldername(name))[1] in (a.personal_space,a.shared_space)));

-- Only verified users can open a profile. User-editable metadata supplies
-- display fields only. Membership, ownership and email come from the server.
create or replace function public.open_planner() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := auth.uid();
  email_address text;
  metadata jsonb;
  me public.planner_accounts%rowtype;
  people jsonb;
  requests jsonb;
  outgoing jsonb;
begin
  select lower(u.email), u.raw_user_meta_data into email_address, metadata
    from auth.users u where u.id=who and u.email_confirmed_at is not null;
  if nullif(email_address,'') is null or exists(select from public.members where id=who) then
    raise exception 'This account cannot open a new planner.' using errcode='42501';
  end if;
  select * into me from public.planner_accounts where user_id=who;
  if not found then
    insert into public.planners(space) values ('person-' || who::text) on conflict do nothing;
    insert into public.planner_accounts(user_id,personal_space,first_name,last_name,theme)
    values (
      who,'person-' || who::text,
      coalesce(nullif(left(btrim(metadata->>'first_name'),32),''),'Friend'),
      coalesce(left(btrim(metadata->>'last_name'),40),''),
      case when metadata->>'theme'='cyan' then 'cyan' else 'blush' end
    ) on conflict (user_id) do nothing;
    select * into strict me from public.planner_accounts where user_id=who;
  end if;
  select jsonb_agg(jsonb_build_object('first',a.first_name,'last',a.last_name) order by a.seat)
    into people from public.planner_accounts a
    where a.user_id=who or a.shared_space=me.shared_space;
  if me.shared_space is null then
    select jsonb_build_object('email',i.recipient,'expires',i.expires_at,'id',i.id) into outgoing
      from public.planner_invitations i where i.sender=who and i.expires_at>now();
    select jsonb_agg(jsonb_build_object('id',i.id,'name',a.first_name,'email',u.email) order by i.expires_at desc)
      into requests from public.planner_invitations i
      join public.planner_accounts a on a.user_id=i.sender
      join auth.users u on u.id=a.user_id
      where i.recipient=email_address and i.expires_at>now() and a.shared_space is null;
  end if;
  return jsonb_build_object('personal',me.personal_space,'shared',me.shared_space,
    'seat',me.seat,'theme',me.theme,'people',people,
    'outgoing',outgoing,'incoming',coalesce(requests,'[]'::jsonb));
end;
$$;

-- One pending invitation per sender. Keep the same response whether or not
-- the recipient already has an account. No email address directory is exposed.
create or replace function public.invite_partner(address text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := auth.uid();
  target text := lower(btrim(address));
  mine text;
begin
  select lower(u.email) into mine from auth.users u
    join public.planner_accounts a on a.user_id=u.id
    where u.id=who and u.email_confirmed_at is not null and a.shared_space is null
    for update of a;
  if mine is null then raise exception 'Pairing unavailable' using errcode='42501'; end if;
  if target is null or length(target)>254 or target=mine or target !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then
    raise exception 'Use a different valid email address' using errcode='22023';
  end if;
  insert into public.planner_invitations(sender,recipient) values (who,target)
    on conflict (sender) do update set id=gen_random_uuid(), recipient=excluded.recipient, expires_at=excluded.expires_at;
  return public.open_planner();
end;
$$;

create or replace function public.respond_to_invite(invitation uuid, decision text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := auth.uid();
  mine text;
  owner_id uuid;
  space_id text;
begin
  select lower(email) into mine from auth.users where id=who and email_confirmed_at is not null;
  if mine is null then raise exception 'Verified account required' using errcode='42501'; end if;
  if decision='cancel' then
    delete from public.planner_invitations where id=invitation and sender=who;
  elsif decision='decline' then
    delete from public.planner_invitations where id=invitation and recipient=mine;
  elsif decision='accept' then
    select sender into owner_id from public.planner_invitations
      where id=invitation and recipient=mine and expires_at>now() and sender<>who;
    -- Lock both profiles in a stable order, then recheck the invitation.
    perform user_id from public.planner_accounts where user_id in (who,owner_id)
      order by user_id for update;
    if owner_id is null or (select count(*) from public.planner_accounts
        where user_id in (who,owner_id) and shared_space is null)<>2 then
      raise exception 'Invitation unavailable' using errcode='42501';
    end if;
    delete from public.planner_invitations where id=invitation and sender=owner_id
      and recipient=mine and expires_at>now();
    if not found then raise exception 'Invitation unavailable' using errcode='42501'; end if;
    space_id := 'pair-' || gen_random_uuid()::text;
    insert into public.planners(space) values (space_id);
    update public.planner_accounts set shared_space=space_id,
      seat=case when user_id=owner_id then 1 else 2 end where user_id in (who,owner_id);
    delete from public.planner_invitations where sender in (who,owner_id)
      or recipient in (select lower(email) from auth.users where id in (who,owner_id));
    return public.open_planner();
  else
    raise exception 'Unknown response' using errcode='22023';
  end if;
  if not found then raise exception 'Invitation unavailable' using errcode='42501'; end if;
  return public.open_planner();
end;
$$;

revoke all on function public.open_planner(), public.invite_partner(text), public.respond_to_invite(uuid,text) from public,anon;
grant execute on function public.open_planner(), public.invite_partner(text), public.respond_to_invite(uuid,text) to authenticated;
commit;
