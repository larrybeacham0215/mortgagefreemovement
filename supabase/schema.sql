-- Mortgage Free Movement
-- Run once in the Supabase SQL editor, or with the Supabase CLI:
--   supabase db push
-- Safe to re-run.

create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text,
  last_name text,
  phone text,
  consent boolean not null default false,
  source text not null,
  page text,
  utm jsonb not null default '{}'::jsonb,
  tags text[] not null default '{}',
  sequence_key text,
  sequence_stage integer not null default 0,
  sequence_started_at timestamptz,
  last_email_at timestamptz,
  booked_at timestamptz,
  unsubscribed_at timestamptz,
  unsubscribe_token uuid not null default gen_random_uuid(),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists leads_email_key on public.leads (lower(email));
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_sequence_idx
  on public.leads (sequence_stage, sequence_started_at)
  where booked_at is null and unsubscribed_at is null and sequence_key is not null;

create table if not exists public.email_sends (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  template text not null,
  sent_at timestamptz not null default now()
);

create unique index if not exists email_sends_once on public.email_sends (lead_id, template);

create table if not exists public.lead_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists lead_attempts_ip_idx on public.lead_attempts (ip_hash, created_at desc);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text,
  stripe_session_id text,
  stripe_payment_intent text,
  stripe_customer_id text,
  payment_method_id text,
  items text[] not null default '{}',
  amount_cents integer,
  status text not null default 'pending',
  delivery_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists orders_session_key
  on public.orders (stripe_session_id)
  where stripe_session_id is not null;

-- The browser never touches these tables. The anon key is in the website
-- source and Row Level Security, plus the revokes below, keep it from
-- reading or writing. Edge Functions use the service role key.
alter table public.leads enable row level security;
alter table public.email_sends enable row level security;
alter table public.lead_attempts enable row level security;
alter table public.orders enable row level security;

revoke all on public.leads from anon, authenticated;
revoke all on public.email_sends from anon, authenticated;
revoke all on public.lead_attempts from anon, authenticated;
revoke all on public.orders from anon, authenticated;

grant all on public.leads to service_role;
grant all on public.email_sends to service_role;
grant all on public.lead_attempts to service_role;
grant all on public.orders to service_role;

create or replace view public.active_leads
with (security_invoker = true) as
  select email, first_name, last_name, source, tags, sequence_key,
         sequence_stage, booked_at, unsubscribed_at, created_at
  from public.leads
  order by created_at desc;

revoke all on public.active_leads from anon, authenticated;
grant select on public.active_leads to service_role;
