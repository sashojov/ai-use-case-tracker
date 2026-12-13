-- Tables, constraints, indexes and privileges.
-- RLS is enabled here, so the tables stay closed until 0003 adds policies.

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name ~ '\S')
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  department_id uuid references public.departments (id) on delete set null,
  role text not null default 'employee' check (role in ('employee', 'manager')),
  created_at timestamptz not null default now()
);

create table public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (title ~ '\S'),
  problem text not null check (problem ~ '\S'),
  ai_tool text check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id uuid references public.departments (id) on delete set null,
  -- The upper bound rejects 'NaN' and 'Infinity', which both pass ">= 0".
  hours_saved_per_week numeric check (hours_saved_per_week >= 0 and hours_saved_per_week < 'Infinity'),
  status text not null default 'Idea' check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_department_id_idx on public.profiles (department_id);
create index use_cases_user_id_idx on public.use_cases (user_id);
create index use_cases_department_id_idx on public.use_cases (department_id);

-- Start from nothing, then grant only what the app needs.
revoke all on public.departments, public.profiles, public.use_cases from anon, authenticated;

grant select on public.departments to anon, authenticated;
grant select on public.profiles to authenticated;
-- "role" is deliberately not listed: users cannot change it.
grant update (full_name, department_id) on public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;
