-- English in Action — shared database for the GitHub version.
-- Run once in Supabase → SQL Editor.

create table if not exists public.students (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.config (
  key text primary key,
  value jsonb not null
);

alter table public.students enable row level security;
alter table public.config enable row level security;

-- students: the site (anon key) can read and save student progress
drop policy if exists "students read" on public.students;
drop policy if exists "students insert" on public.students;
drop policy if exists "students update" on public.students;
create policy "students read" on public.students for select to anon using (true);
create policy "students insert" on public.students for insert to anon with check (true);
create policy "students update" on public.students for update to anon using (true) with check (true);

-- config: everyone may read the class password hash and the open modules,
-- but NOT the teacher password; nobody may write directly.
drop policy if exists "config read" on public.config;
create policy "config read" on public.config for select to anon using (key <> 'teacher');

-- defaults: teacher password "action10", class password "english10",
-- Starter and Module 1 open for students
insert into public.config (key, value) values
  ('teacher', '{"h":"6d320d5d96568bf0d81d933c42b95a5f"}'),
  ('student', '{"h":"2294b62f8948d24c3a803bc825bfa1d3"}'),
  ('access',  '{"m":{"0":[1,2,3],"1":[1,2,3,4,5]}}')
on conflict (key) do nothing;

-- teacher login check (the hash never leaves the database)
create or replace function public.teacher_ok(p_auth text)
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from config where key = 'teacher' and value->>'h' = p_auth);
$$;

-- teacher-only settings: class password, open modules, teacher password
create or replace function public.set_config(p_key text, p_value jsonb, p_auth text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_key not in ('teacher', 'student', 'access') then return false; end if;
  if not exists (select 1 from config where key = 'teacher' and value->>'h' = p_auth) then return false; end if;
  insert into config (key, value) values (p_key, p_value)
    on conflict (key) do update set value = excluded.value;
  return true;
end $$;

revoke all on function public.teacher_ok(text) from public;
revoke all on function public.set_config(text, jsonb, text) from public;
grant execute on function public.teacher_ok(text) to anon;
grant execute on function public.set_config(text, jsonb, text) to anon;
