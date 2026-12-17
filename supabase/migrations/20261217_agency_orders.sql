-- Done-For-You agency setup ($67) orders + intake. Service-role only (RLS on, no policies).
create table if not exists public.agency_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  email text not null,
  user_id uuid,
  first_name text,
  stripe_session_id text unique,
  stripe_payment_intent text,
  amount_cents integer,
  status text not null default 'paid_awaiting_intake',
  intake jsonb,
  intake_submitted_at timestamptz,
  admin_notes text,
  paid_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists agency_orders_email_idx on public.agency_orders(email);
create index if not exists agency_orders_status_idx on public.agency_orders(status, created_at);
alter table public.agency_orders enable row level security;
