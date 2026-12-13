-- Functions and triggers. "private" is not exposed through the Supabase API.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Security definer: reads profiles as the table owner, which bypasses RLS,
-- so policies on profiles can call it without recursing.
create function private.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'manager'
  );
$$;

revoke all on function private.is_manager() from public;
grant execute on function private.is_manager() to authenticated;

-- Creates the profile on sign-up. Sign-up metadata is user-controlled:
-- the role is never read from it, and an unknown department becomes null.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, department_id, role)
  values (
    new.id,
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    (select d.id from public.departments d
      where d.id::text = lower(new.raw_user_meta_data ->> 'department_id')),
    'employee'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

-- Profiles for users that signed up before this migration.
insert into public.profiles (id, full_name, department_id)
select
  u.id,
  nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
  d.id
from auth.users u
left join public.departments d
  on d.id::text = lower(u.raw_user_meta_data ->> 'department_id')
on conflict (id) do nothing;

-- Rules RLS cannot express, because they depend on which columns change.
-- Must stay security invoker: current_user tells API requests apart from
-- manual edits in the SQL Editor or Table Editor, which are not restricted.
create function private.guard_use_case()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  review_columns constant text[] := array['status', 'manager_comment', 'updated_at'];
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'Idea';
    new.manager_comment := null;
    new.created_at := now();
    new.updated_at := now();
    return new;
  end if;

  if new.id is distinct from old.id
    or new.user_id is distinct from old.user_id
    or new.created_at is distinct from old.created_at then
    raise exception 'id, user_id and created_at cannot be changed'
      using errcode = 'insufficient_privilege';
  end if;

  if (new.status is distinct from old.status
      or new.manager_comment is distinct from old.manager_comment)
    and not private.is_manager() then
    raise exception 'Only a manager can change status or manager_comment'
      using errcode = 'insufficient_privilege';
  end if;

  -- RLS lets only managers reach another user's row.
  if old.user_id is distinct from auth.uid()
    and (to_jsonb(new) - review_columns) is distinct from (to_jsonb(old) - review_columns) then
    raise exception 'On another user''s use case only status and manager_comment can be changed'
      using errcode = 'insufficient_privilege';
  end if;

  return new;
end;
$$;

create trigger use_cases_guard
before insert or update on public.use_cases
for each row execute function private.guard_use_case();

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger use_cases_set_updated_at
before update on public.use_cases
for each row execute function private.set_updated_at();
