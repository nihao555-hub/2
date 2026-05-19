-- 企业入库表（可单独在 Supabase SQL Editor 执行）
-- 项目: https://supabase.com/dashboard → SQL → New query

create extension if not exists "pgcrypto";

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

alter table public.enterprise_entries enable row level security;

drop policy if exists "anon_insert_enterprise_entries" on public.enterprise_entries;
create policy "anon_insert_enterprise_entries"
  on public.enterprise_entries for insert to anon
  with check (true);

drop policy if exists "public_read_enterprise_entries" on public.enterprise_entries;

drop policy if exists "auth_read_enterprise_entries" on public.enterprise_entries;
create policy "auth_read_enterprise_entries"
  on public.enterprise_entries for select to authenticated
  using (true);

drop policy if exists "auth_manage_enterprise_entries" on public.enterprise_entries;
create policy "auth_manage_enterprise_entries"
  on public.enterprise_entries for all to authenticated
  using (true) with check (true);
