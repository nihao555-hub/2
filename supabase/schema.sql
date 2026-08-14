-- O-Link MVP: leads + site settings
-- Run in Supabase SQL Editor (https://supabase.com/dashboard → SQL)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.contact_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  business_segment text,
  industry text,
  business_areas text,
  difficulties text,
  locale text default 'zh'
);

create table if not exists public.chat_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  locale text default 'zh'
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value) values
  ('whatsapp_number', ''),
  ('line_id', ''),
  ('wechat_id', ''),
  ('wechat_url', ''),
  ('office_address', 'NO.9 M.4, Phananikhom, Nikhom Pattana, Rayong 21180 Nikhom Phatthana District, Rayong 21180')
on conflict (key) do nothing;

create index if not exists contact_leads_created_at_idx on public.contact_leads (created_at desc);
create index if not exists chat_leads_created_at_idx on public.chat_leads (created_at desc);

-- 企业入库（前台提交 + 公开展示）
create table if not exists public.enterprise_entries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  phone text not null,
  business_intro text not null default '',
  address text not null default '',
  resource_needs text not null default '',
  locale text default 'zh'
);

create index if not exists enterprise_entries_created_at_idx on public.enterprise_entries (created_at desc);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.contact_leads enable row level security;
alter table public.chat_leads enable row level security;
alter table public.site_settings enable row level security;
alter table public.enterprise_entries enable row level security;

drop policy if exists "anon_insert_contact_leads" on public.contact_leads;
create policy "anon_insert_contact_leads"
  on public.contact_leads for insert to anon
  with check (true);

drop policy if exists "auth_select_contact_leads" on public.contact_leads;
create policy "auth_select_contact_leads"
  on public.contact_leads for select to authenticated
  using (true);

drop policy if exists "anon_insert_chat_leads" on public.chat_leads;
create policy "anon_insert_chat_leads"
  on public.chat_leads for insert to anon
  with check (true);

drop policy if exists "auth_select_chat_leads" on public.chat_leads;
create policy "auth_select_chat_leads"
  on public.chat_leads for select to authenticated
  using (true);

drop policy if exists "public_read_site_settings" on public.site_settings;
create policy "public_read_site_settings"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "auth_manage_site_settings" on public.site_settings;
create policy "auth_manage_site_settings"
  on public.site_settings for all to authenticated
  using (true) with check (true);

drop policy if exists "anon_insert_enterprise_entries" on public.enterprise_entries;
create policy "anon_insert_enterprise_entries"
  on public.enterprise_entries for insert to anon
  with check (true);

drop policy if exists "public_read_enterprise_entries" on public.enterprise_entries;
-- 前台仅可提交，不可读取他人入库信息
drop policy if exists "auth_read_enterprise_entries" on public.enterprise_entries;
create policy "auth_read_enterprise_entries"
  on public.enterprise_entries for select to authenticated
  using (true);

drop policy if exists "auth_manage_enterprise_entries" on public.enterprise_entries;
create policy "auth_manage_enterprise_entries"
  on public.enterprise_entries for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Puck page builder (per slug + locale)
-- ---------------------------------------------------------------------------

create table if not exists public.page_content (
  slug text not null,
  locale text not null default 'zh',
  content jsonb not null default '{"root":{"props":{}},"content":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (slug, locale)
);

create index if not exists page_content_slug_idx on public.page_content (slug);

alter table public.page_content enable row level security;

drop policy if exists "public_read_page_content" on public.page_content;
create policy "public_read_page_content"
  on public.page_content for select to anon, authenticated
  using (true);

drop policy if exists "auth_manage_page_content" on public.page_content;
create policy "auth_manage_page_content"
  on public.page_content for all to authenticated
  using (true) with check (true);

insert into public.page_content (slug, locale) values
  ('home', 'zh'), ('home', 'en'), ('home', 'th'),
  ('services', 'zh'), ('services', 'en'), ('services', 'th')
on conflict (slug, locale) do nothing;

-- ---------------------------------------------------------------------------
-- Enterprise preview catalog + case studies (admin-managed, public read)
-- ---------------------------------------------------------------------------

create table if not exists public.enterprise_catalog (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  locale text not null default 'zh',
  sort_order int not null default 0,
  published boolean not null default true,
  name text not null,
  region text not null default '',
  industry text not null default '',
  segments text[] not null default '{}',
  summary text not null default ''
);

create index if not exists enterprise_catalog_locale_idx on public.enterprise_catalog (locale, published, sort_order);

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  locale text not null default 'zh',
  sort_order int not null default 0,
  published boolean not null default true,
  content jsonb not null
);

create index if not exists case_studies_locale_idx on public.case_studies (locale, published, sort_order);

alter table public.enterprise_catalog enable row level security;
alter table public.case_studies enable row level security;

drop policy if exists "public_read_enterprise_catalog" on public.enterprise_catalog;
create policy "public_read_enterprise_catalog"
  on public.enterprise_catalog for select to anon, authenticated
  using (published = true);

drop policy if exists "auth_manage_enterprise_catalog" on public.enterprise_catalog;
create policy "auth_manage_enterprise_catalog"
  on public.enterprise_catalog for all to authenticated
  using (true) with check (true);

drop policy if exists "public_read_case_studies" on public.case_studies;
create policy "public_read_case_studies"
  on public.case_studies for select to anon, authenticated
  using (published = true);

drop policy if exists "auth_manage_case_studies" on public.case_studies;
create policy "auth_manage_case_studies"
  on public.case_studies for all to authenticated
  using (true) with check (true);

-- LINE 多租户 OAuth + Messaging：见 supabase/migrations/line_oauth.sql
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
