create table if not exists seo_analyzer.backlink_checks (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null,
  target_domain text not null,
  source_url text not null,
  target_url text,
  anchor_text text,
  rel text not null default '',
  follow_type text not null check (follow_type in ('dofollow','nofollow','sponsored','ugc')),
  verification_status text not null check (verification_status in ('found','not_found','unreachable')),
  error_message text,
  checked_at timestamptz not null default now()
);
create index if not exists backlink_checks_user_checked_idx
  on seo_analyzer.backlink_checks (auth_user_id, checked_at desc);
alter table seo_analyzer.backlink_checks enable row level security;
