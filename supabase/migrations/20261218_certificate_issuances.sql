create table if not exists public.certificate_issuances (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null unique,
  email text not null unique,
  user_id uuid,
  full_name text not null,
  issued_at timestamptz not null default now(),
  email_status text not null default 'pending' check (email_status in ('pending','sending','sent','failed')),
  brevo_message_id text,
  last_email_at timestamptz,
  request_day date not null default current_date,
  daily_count integer not null default 0,
  total_requests integer not null default 0,
  is_test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.certificate_issuances enable row level security;
-- No browser policies: only Edge Functions using the service role may read/write.

create or replace function public.claim_certificate_request(
  p_email text,
  p_user_id uuid,
  p_full_name text,
  p_certificate_id text,
  p_is_test boolean
) returns table (
  claimed boolean,
  certificate_id text,
  full_name text,
  issued_at timestamptz,
  email_status text,
  last_email_at timestamptz,
  daily_count integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.certificate_issuances%rowtype;
begin
  insert into public.certificate_issuances (
    certificate_id, email, user_id, full_name, email_status,
    last_email_at, request_day, daily_count, total_requests, is_test
  ) values (
    p_certificate_id, lower(p_email), p_user_id, p_full_name, 'sending',
    now(), current_date, 1, 1, p_is_test
  )
  on conflict (email) do update set
    user_id = excluded.user_id,
    full_name = excluded.full_name,
    email_status = 'sending',
    last_email_at = now(),
    daily_count = case when public.certificate_issuances.request_day = current_date
      then public.certificate_issuances.daily_count + 1 else 1 end,
    request_day = current_date,
    total_requests = public.certificate_issuances.total_requests + 1,
    is_test = public.certificate_issuances.is_test or excluded.is_test,
    updated_at = now()
  where public.certificate_issuances.last_email_at is null
     or public.certificate_issuances.last_email_at < now() - interval '60 seconds'
     and (public.certificate_issuances.request_day <> current_date
          or public.certificate_issuances.daily_count < 5)
  returning * into v_row;

  if found then
    return query select true, v_row.certificate_id, v_row.full_name,
      v_row.issued_at, v_row.email_status, v_row.last_email_at, v_row.daily_count;
  else
    select * into v_row from public.certificate_issuances where email = lower(p_email);
    return query select false, v_row.certificate_id, v_row.full_name,
      v_row.issued_at, v_row.email_status, v_row.last_email_at, v_row.daily_count;
  end if;
end;
$$;
revoke all on function public.claim_certificate_request(text,uuid,text,text,boolean) from public, anon, authenticated;
select 'ok' as result;
