-- LINE 多租户登录授权 + Messaging 收发
-- 在 Supabase SQL Editor 执行本文件（或 supabase/schema.sql 末尾同段）

create table if not exists public.line_tenants (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  name text not null,
  status text not null default 'active' check (status in ('draft', 'active', 'disabled')),
  login_channel_id text not null default '',
  login_channel_secret text not null default '',
  liff_id text not null default '',
  messaging_channel_id text not null default '',
  messaging_channel_secret text not null default '',
  channel_access_token text not null default '',
  oa_basic_id text not null default '',
  bot_user_id text not null default '',
  auto_reply_enabled boolean not null default true,
  auto_reply_text text not null default '已收到您的消息，顾问会尽快回复。'
);

create index if not exists line_tenants_bot_user_id_idx
  on public.line_tenants (bot_user_id)
  where bot_user_id <> '';

create table if not exists public.line_oauth_states (
  state text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  tenant_slug text not null,
  code_verifier text not null,
  nonce text not null default '',
  return_to text not null default ''
);

create index if not exists line_oauth_states_expires_idx
  on public.line_oauth_states (expires_at);

create table if not exists public.line_user_links (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  authorized_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  tenant_id uuid references public.line_tenants(id) on delete set null,
  tenant_slug text not null,
  line_user_id text not null,
  display_name text not null default '',
  picture_url text not null default '',
  email text not null default '',
  friend_flag boolean not null default false,
  login_access_token text not null default '',
  login_refresh_token text not null default '',
  id_token text not null default '',
  token_expires_at timestamptz,
  unique (tenant_slug, line_user_id)
);

create index if not exists line_user_links_tenant_idx
  on public.line_user_links (tenant_slug, last_seen_at desc);

create table if not exists public.line_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tenant_slug text not null,
  line_user_id text not null,
  direction text not null check (direction in ('inbound', 'outbound')),
  event_type text not null default '',
  message_type text not null default '',
  text text not null default '',
  raw jsonb not null default '{}'::jsonb
);

create index if not exists line_messages_tenant_idx
  on public.line_messages (tenant_slug, created_at desc);

alter table public.line_tenants enable row level security;
alter table public.line_oauth_states enable row level security;
alter table public.line_user_links enable row level security;
alter table public.line_messages enable row level security;

-- 仅管理员（authenticated）可读写租户密钥；anon 无权限
drop policy if exists "auth_manage_line_tenants" on public.line_tenants;
create policy "auth_manage_line_tenants"
  on public.line_tenants for all to authenticated
  using (true) with check (true);

drop policy if exists "auth_read_line_user_links" on public.line_user_links;
create policy "auth_read_line_user_links"
  on public.line_user_links for select to authenticated
  using (true);

drop policy if exists "auth_manage_line_user_links" on public.line_user_links;
create policy "auth_manage_line_user_links"
  on public.line_user_links for all to authenticated
  using (true) with check (true);

drop policy if exists "auth_read_line_messages" on public.line_messages;
create policy "auth_read_line_messages"
  on public.line_messages for select to authenticated
  using (true);

drop policy if exists "auth_manage_line_messages" on public.line_messages;
create policy "auth_manage_line_messages"
  on public.line_messages for all to authenticated
  using (true) with check (true);

-- oauth state 仅 service_role（webhook / OAuth 回调）可访问，不给 anon/authenticated 策略

create or replace view public.line_tenants_public as
select slug, name, status, login_channel_id, liff_id, oa_basic_id
from public.line_tenants
where status = 'active';

grant select on public.line_tenants_public to anon, authenticated;

insert into public.line_tenants (slug, name, status)
values ('platform', 'O-Link', 'active')
on conflict (slug) do nothing;
