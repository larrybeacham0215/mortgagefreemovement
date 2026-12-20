-- Per-ad click and sales tracking for join.mortgagefreemovement.com (Craigslist and other ads).

create table if not exists public.ad_visits (
  id uuid primary key default gen_random_uuid(),
  ad text not null,
  utm_source text,
  utm_campaign text,
  path text,
  referrer text,
  visitor_id text,
  created_at timestamptz not null default now()
);
create index if not exists ad_visits_ad_created_idx on public.ad_visits (ad, created_at desc);
create index if not exists ad_visits_ad_visitor_idx on public.ad_visits (ad, visitor_id);

alter table public.ad_visits enable row level security;
-- No policies on purpose: only the service role (track-visit function) writes or reads.
revoke all on public.ad_visits from anon, authenticated;

alter table public.orders add column if not exists ad text;
create index if not exists orders_ad_idx on public.orders (ad);

create or replace view public.ad_attribution_summary
with (security_invoker = true) as
with ads as (
  select ad from public.ad_visits
  union
  select ad from public.orders where ad is not null
  union
  select lower(utm->>'ad') from public.leads where coalesce(utm->>'ad', '') <> ''
),
visits as (
  select ad, count(*) as visits, count(distinct visitor_id) as unique_visitors,
         min(created_at) as first_visit_at, max(created_at) as last_visit_at
  from public.ad_visits group by ad
),
lead_counts as (
  select lower(utm->>'ad') as ad, count(*) as leads
  from public.leads where coalesce(utm->>'ad', '') <> '' group by 1
),
order_counts as (
  select ad,
         count(*) filter (where status = 'paid') as paid_orders,
         coalesce(sum(greatest(coalesce(amount_cents, 0) - coalesce(refunded_amount_cents, 0), 0))
                  filter (where status in ('paid', 'refunded', 'partially_refunded')), 0) as revenue_cents
  from public.orders
  where ad is not null and livemode = true
  group by ad
)
select a.ad,
       coalesce(v.visits, 0)::bigint as visits,
       coalesce(v.unique_visitors, 0)::bigint as unique_visitors,
       coalesce(l.leads, 0)::bigint as leads,
       coalesce(o.paid_orders, 0)::bigint as paid_orders,
       coalesce(o.revenue_cents, 0)::bigint as revenue_cents,
       round(coalesce(o.revenue_cents, 0)::numeric / 100, 2) as revenue_usd,
       v.first_visit_at,
       v.last_visit_at
from ads a
left join visits v on v.ad = a.ad
left join lead_counts l on l.ad = a.ad
left join order_counts o on o.ad = a.ad
order by a.ad;

revoke all on public.ad_attribution_summary from anon, authenticated;
