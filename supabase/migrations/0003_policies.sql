-- Row level security policies. (select ...) makes Postgres evaluate the
-- function once per statement instead of once per row.

-- Public read: the sign-up form needs the list before the user is logged in.
create policy "Anyone can read departments"
on public.departments for select
to anon, authenticated
using (true);

create policy "Read own profile, managers read all"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or (select private.is_manager()));

create policy "Update own profile"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Read own use cases, managers read all"
on public.use_cases for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_manager()));

create policy "Insert own use cases"
on public.use_cases for insert
to authenticated
with check (user_id = (select auth.uid()));

-- Which columns a manager may change on others' rows is enforced by the trigger.
create policy "Update own use cases, managers update all"
on public.use_cases for update
to authenticated
using (user_id = (select auth.uid()) or (select private.is_manager()))
with check (user_id = (select auth.uid()) or (select private.is_manager()));

create policy "Delete own use cases"
on public.use_cases for delete
to authenticated
using (user_id = (select auth.uid()));
