-- Abandoned checkout + light nurture email sequence for join.mortgagefreemovement.com.
-- Capture happens server-side in create-course-checkout (the checkout form collects
-- first name + email before the Stripe redirect), expiry and purchase come from
-- stripe-webhook, and process-abandoned-cart sends the 5-email sequence on a
-- 15-minute pg_cron schedule. sending_enabled = false keeps every send paused
-- until Larry approves the email drafts; flipping it to true goes live with no redeploy.

create table if not exists public.abandoned_checkouts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  first_name text,
  full_name text,
  ad text,
  utm_source text,
  utm_campaign text,
  visitor_id text,
  stripe_session_id text,
  checkout_url text,
  status text not null default 'started' check (status in ('started', 'expired', 'purchased', 'unsubscribed')),
  last_email_step integer not null default 0 check (last_email_step between 0 and 5),
  next_email_at timestamptz,
  last_email_sent_at timestamptz,
  purchased_at timestamptz,
  unsubscribed_at timestamptz,
  brevo_synced_at timestamptz,
  unsubscribe_token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  started_count integer not null default 1,
  is_test boolean not null default false,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists abandoned_checkouts_due_idx on public.abandoned_checkouts (status, next_email_at);
create index if not exists abandoned_checkouts_ad_idx on public.abandoned_checkouts (ad);
create index if not exists abandoned_checkouts_session_idx on public.abandoned_checkouts (stripe_session_id);

alter table public.abandoned_checkouts enable row level security;
-- No policies on purpose: only the service role (edge functions) reads or writes.
revoke all on public.abandoned_checkouts from anon, authenticated;

create table if not exists public.abandoned_cart_settings (
  id smallint primary key default 1 check (id = 1),
  sending_enabled boolean not null default false,
  brevo_list_id integer not null default 8,
  updated_at timestamptz not null default now()
);
insert into public.abandoned_cart_settings (id, sending_enabled, brevo_list_id)
values (1, false, 8) on conflict (id) do nothing;

alter table public.abandoned_cart_settings enable row level security;
revoke all on public.abandoned_cart_settings from anon, authenticated;

-- Recovery report: overall ('all') plus one row per ad.
create or replace view public.abandoned_cart_summary
with (security_invoker = true) as
select 'all'::text as ad,
       count(*) as checkouts_started,
       count(*) filter (where status = 'started') as still_open,
       count(*) filter (where status = 'expired') as expired,
       count(*) filter (where status = 'purchased') as purchased,
       count(*) filter (where status = 'purchased' and last_email_step > 0) as recovered_after_email,
       count(*) filter (where status = 'unsubscribed') as unsubscribed,
       coalesce(sum(last_email_step), 0) as emails_sent,
       max(created_at) as last_checkout_started_at
from public.abandoned_checkouts
where is_test = false
union all
select coalesce(ad, '(no ad tag)') as ad,
       count(*) as checkouts_started,
       count(*) filter (where status = 'started') as still_open,
       count(*) filter (where status = 'expired') as expired,
       count(*) filter (where status = 'purchased') as purchased,
       count(*) filter (where status = 'purchased' and last_email_step > 0) as recovered_after_email,
       count(*) filter (where status = 'unsubscribed') as unsubscribed,
       coalesce(sum(last_email_step), 0) as emails_sent,
       max(created_at) as last_checkout_started_at
from public.abandoned_checkouts
where is_test = false
group by coalesce(ad, '(no ad tag)');

revoke all on public.abandoned_cart_summary from anon, authenticated, public;

-- Private shared secret for the cron caller and the signed unsubscribe links.
-- Generated inside the database so it never appears in the repo.
insert into public.app_config (key, value)
values ('ABANDONED_CART_CRON_SECRET', encode(gen_random_bytes(32), 'hex'))
on conflict (key) do nothing;

-- Every 15 minutes, ask process-abandoned-cart to send whatever is due.
-- The function exits immediately while abandoned_cart_settings.sending_enabled is false.
select cron.schedule('abandoned-cart-every-15-min', '*/15 * * * *', $cron$
  select net.http_post(
    url := 'https://myanlehtftniumeemlhr.supabase.co/functions/v1/process-abandoned-cart',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select value from public.app_config where key = 'ABANDONED_CART_CRON_SECRET')
    ),
    body := '{}'::jsonb
  );
$cron$);
