-- ============================================================================
-- Econify Persistent Accounts & Cloud-Saved Graphs Schema (Supabase Postgres)
-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query.
-- All accounts, plans, and saved graphs live here and survive every Render deploy.
-- ============================================================================

-- 1. Profiles table (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '' check (char_length(display_name) <= 80),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can read only their own profile
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Users can update only their own profile (plan escalation is blocked by trigger below)
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Block client-side tampering of protected columns (plan, email, created_at)
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow service_role / postgres admin (e.g. Stripe webhook) to change plan
  if coalesce(auth.role(), '') not in ('service_role', '') then
    if new.plan is distinct from old.plan then
      raise exception 'Plan changes must be processed by billing.';
    end if;
    if new.email is distinct from old.email then
      new.email := old.email;
    end if;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_columns on public.profiles;
create trigger trg_protect_profile_columns
  before update on public.profiles
  for each row
  execute function public.protect_profile_columns();

-- Auto-create a free profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(new.raw_user_meta_data ->> 'display_name', '');
  raw_name := left(trim(raw_name), 80);

  insert into public.profiles (id, email, display_name, plan)
  values (new.id, coalesce(new.email, ''), raw_name, 'free')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 2. Cloud-Saved Graphs table
create table if not exists public.saved_graphs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  sim_id text not null check (char_length(sim_id) between 1 and 40),
  is_compare boolean not null default false,
  payload jsonb not null default '{}'::jsonb check (pg_column_size(payload) <= 32768),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_saved_graphs_user_updated
  on public.saved_graphs (user_id, updated_at desc);

alter table public.saved_graphs enable row level security;

drop policy if exists "saved_graphs_select_own" on public.saved_graphs;
create policy "saved_graphs_select_own"
  on public.saved_graphs
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "saved_graphs_insert_own" on public.saved_graphs;
create policy "saved_graphs_insert_own"
  on public.saved_graphs
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "saved_graphs_update_own" on public.saved_graphs;
create policy "saved_graphs_update_own"
  on public.saved_graphs
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "saved_graphs_delete_own" on public.saved_graphs;
create policy "saved_graphs_delete_own"
  on public.saved_graphs
  for delete
  to authenticated
  using (auth.uid() = user_id);
