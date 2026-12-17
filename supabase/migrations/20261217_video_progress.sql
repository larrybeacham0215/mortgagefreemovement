create table if not exists public.video_progress (
 id uuid primary key default gen_random_uuid(),
 visitor_id text not null,
 email text,
 conversation_id uuid references public.chat_conversations(id) on delete set null,
 video_id text not null,
 duration_seconds numeric not null default 0,
 watched_seconds numeric not null default 0,
 max_contiguous_seconds numeric not null default 0,
 percent numeric not null default 0,
 completed boolean not null default false,
 segments jsonb not null default '[]'::jsonb,
 last_position numeric not null default 0,
 last_heartbeat_at timestamptz,
 seek_blocked_count int not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(visitor_id, video_id)
);
alter table public.video_progress enable row level security;
create index if not exists video_progress_email_idx on public.video_progress(email);
create index if not exists video_progress_conversation_idx on public.video_progress(conversation_id);
