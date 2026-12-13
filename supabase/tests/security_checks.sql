-- Security checks. Run the whole file in the Supabase SQL Editor after the
-- migrations. Everything is rolled back, so no test data is kept.
-- "Success. No rows returned" means every check passed.
-- An error starting with FAIL names the rule that is broken.

begin;

do $$
declare
  alice constant uuid := '00000000-0000-4000-8000-00000000000a';
  bob constant uuid := '00000000-0000-4000-8000-00000000000b';
  boss constant uuid := '00000000-0000-4000-8000-00000000000c';
  dept uuid;
  alice_case uuid;
  bob_case uuid;
  n integer;
  r record;
begin
  insert into public.departments (name) values ('Security check department') returning id into dept;

  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data) values
    (alice, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'alice@check.invalid',
      jsonb_build_object('full_name', 'Alice', 'department_id', dept, 'role', 'manager')),
    (bob, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bob@check.invalid',
      jsonb_build_object('full_name', 'Bob', 'department_id', 'not-a-uuid')),
    (boss, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'boss@check.invalid', '{}');

  -- Sign-up
  select * into r from public.profiles where id = alice;
  if r.role is distinct from 'employee' or r.full_name is distinct from 'Alice' or r.department_id is distinct from dept then
    raise exception 'FAIL: sign-up must create an employee profile from the metadata';
  end if;
  if not exists (select 1 from public.profiles where id = bob and department_id is null) then
    raise exception 'FAIL: a bad department_id must not block sign-up';
  end if;

  update public.profiles set role = 'manager' where id = boss;

  -- Bob (employee) creates a use case
  perform set_config('request.jwt.claims', json_build_object('sub', bob, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
  insert into public.use_cases (title, problem) values ('Bob case', 'Problem') returning id into bob_case;

  -- Alice (employee)
  perform set_config('request.jwt.claims', json_build_object('sub', alice, 'role', 'authenticated')::text, true);

  insert into public.use_cases (title, problem, status, manager_comment)
  values ('Alice case', 'Problem', 'In use', 'Approved by me') returning id into alice_case;
  select * into r from public.use_cases where id = alice_case;
  if r.status <> 'Idea' or r.manager_comment is not null or r.user_id <> alice then
    raise exception 'FAIL: a new row must be own, Idea, without comment';
  end if;

  select count(*) into n from public.use_cases where user_id <> alice;
  if n <> 0 then raise exception 'FAIL: employee can read other rows'; end if;

  select count(*) into n from public.profiles where id <> alice;
  if n <> 0 then raise exception 'FAIL: employee can read other profiles'; end if;

  update public.use_cases set title = 'Hijacked' where id = bob_case;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: employee can update another row'; end if;

  delete from public.use_cases where id = bob_case;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: employee can delete another row'; end if;

  begin
    insert into public.use_cases (user_id, title, problem) values (bob, 'Forged', 'Problem');
    raise exception 'FAIL: employee can insert as another user';
  exception when insufficient_privilege then null;
  end;

  update public.use_cases set title = 'Alice case v2' where id = alice_case;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: employee cannot update own row'; end if;

  begin
    update public.use_cases set status = 'In use' where id = alice_case;
    raise exception 'FAIL: employee can change status';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.use_cases set manager_comment = 'Great' where id = alice_case;
    raise exception 'FAIL: employee can change manager_comment';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.profiles set role = 'manager' where id = alice;
    raise exception 'FAIL: user can change own role';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.use_cases (title, problem, hours_saved_per_week) values ('Bad', 'Problem', -1);
    raise exception 'FAIL: negative hours accepted';
  exception when check_violation then null;
  end;

  update public.profiles set full_name = 'Alice A.' where id = alice;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: user cannot update own name'; end if;

  -- Manager
  perform set_config('request.jwt.claims', json_build_object('sub', boss, 'role', 'authenticated')::text, true);

  select count(*) into n from public.use_cases where id in (alice_case, bob_case);
  if n <> 2 then raise exception 'FAIL: manager cannot read all use cases'; end if;

  select count(*) into n from public.profiles where id in (alice, bob, boss);
  if n <> 3 then raise exception 'FAIL: manager cannot read all profiles'; end if;

  update public.use_cases set status = 'Testing', manager_comment = 'Try it' where id = alice_case;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: manager cannot review'; end if;

  begin
    update public.use_cases set title = 'Edited by manager' where id = alice_case;
    raise exception 'FAIL: manager can edit another user''s title';
  exception when insufficient_privilege then null;
  end;

  delete from public.use_cases where id = alice_case;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: manager can delete another row'; end if;

  -- Alice can still edit a reviewed row and then delete it
  perform set_config('request.jwt.claims', json_build_object('sub', alice, 'role', 'authenticated')::text, true);
  update public.use_cases set problem = 'Clearer problem' where id = alice_case;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: owner cannot edit a reviewed row'; end if;
  delete from public.use_cases where id = alice_case;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL: owner cannot delete own row'; end if;

  -- Not logged in
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'anon', true);

  if not exists (select 1 from public.departments where id = dept) then
    raise exception 'FAIL: anon cannot read departments';
  end if;

  begin
    perform 1 from public.profiles;
    raise exception 'FAIL: anon can read profiles';
  exception when insufficient_privilege then null;
  end;

  begin
    perform 1 from public.use_cases;
    raise exception 'FAIL: anon can read use_cases';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.departments (name) values ('Intruder');
    raise exception 'FAIL: anon can insert departments';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;
