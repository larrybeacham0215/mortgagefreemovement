-- Mortgage Free Movement — lead capture schema for Supabase.
--
-- HOW TO RUN: Supabase dashboard > SQL Editor > New query > paste this
-- whole file > Run. It is idempotent: safe to run more than once.
--
-- SECURITY MODEL:
-- - Row Level Security is ON.
-- - Anonymous visitors (the public anon key in assets/config.js) may
--   INSERT a lead and nothing else: no reading, updating, or deleting.
-- - You read and manage leads in the Supabase dashboard (Table Editor),
--   which uses your logged-in account, or server-side with the
--   service-role key. The service-role key must NEVER go in browser code
--   or in this repo.

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  first_name  text,
  email       text not null,
  phone       text,
  source      text not null default 'mortgagefreemovement-landing',
  consent     boolean not null default false,
  status      text not null default 'new',
  notes       text,
  constraint leads_status_check
    check (status in ('new', 'contacted', 'qualified', 'enrolled', 'not_fit')),
  constraint leads_email_shape
    check (position('@' in email) > 1)
);

-- One lead row per email per source. Repeat signups return HTTP 409,
-- which assets/lead-capture.js handles as "already on the list".
create unique index if not exists leads_email_source_unique
  on public.leads (lower(email), source);

create index if not exists leads_created_at_idx
  on public.leads (created_at desc);

create index if not exists leads_status_idx
  on public.leads (status);

alter table public.leads enable row level security;

-- Anonymous INSERT only. No anon SELECT/UPDATE/DELETE policies exist,
-- so those operations are denied for the public key.
drop policy if exists "anon can insert leads" on public.leads;
create policy "anon can insert leads"
  on public.leads
  for insert
  to anon
  with check (true);

-- Simple pipeline view for the dashboard / future admin tooling.
-- (Views run with the owner's rights by default in Postgres; do not
-- grant anon access to this view.)
create or replace view public.leads_pipeline as
select
  id,
  created_at,
  first_name,
  email,
  phone,
  source,
  consent,
  status,
  notes
from public.leads
order by created_at desc;

comment on table public.leads is
  'Mortgage Free Movement landing-page leads. Anon insert-only via RLS; manage in dashboard.';
