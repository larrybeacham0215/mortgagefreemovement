-- Agency completion notification: live site URL + ready-email audit trail.
alter table public.agency_orders
  add column if not exists delivered_site_url text,
  add column if not exists completion_email_sent_at timestamptz,
  add column if not exists completion_email_message_id text;
