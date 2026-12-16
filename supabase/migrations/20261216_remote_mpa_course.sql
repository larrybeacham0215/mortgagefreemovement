create table if not exists public.course_access (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  user_id uuid,
  course text not null default 'remote-mpa-certification',
  status text not null default 'active' check (status in ('active','revoked','test')),
  source text not null default 'stripe',
  stripe_session_id text,
  granted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.course_progress (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  user_id uuid,
  module_id text not null,
  completed_at timestamptz not null default now(),
  unique(email, module_id)
);
alter table public.course_access enable row level security;
alter table public.course_progress enable row level security;
drop policy if exists "own course access read" on public.course_access;
create policy "own course access read" on public.course_access for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt()->>'email','')) or user_id = auth.uid());
drop policy if exists "own course progress read" on public.course_progress;
create policy "own course progress read" on public.course_progress for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt()->>'email','')) or user_id = auth.uid());
select 'ok' as result;
