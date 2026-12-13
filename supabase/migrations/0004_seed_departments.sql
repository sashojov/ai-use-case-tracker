insert into public.departments (name)
values ('Engineering'), ('Sales'), ('Marketing'), ('HR'), ('Finance'), ('Operations')
on conflict (name) do nothing;
