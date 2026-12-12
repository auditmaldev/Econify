-- ============================================================================
-- Econify Persistent Accounts & Cloud-Saved Graphs Schema (Neon Postgres)
-- Run this once in your Neon Console -> SQL Editor.
-- Prerequisite: Enable "Neon Auth" and "Data API" (with "Use Neon Auth" and
-- "Grant public schema access" checked) in your Neon project first.
-- ============================================================================

-- 1. User Profiles table (1-to-1 with Neon Auth user ID via auth.user_id())
create table if not exists public.profiles (
  id text primary key default (auth.user_id()),
  email text not null default '',
  display_name text not null default '' check (char_length(display_name) <= 80),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.user_id() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.user_id() = id and plan = 'free');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.user_id() = id)
  with check (auth.user_id() = id);

-- Block client-side tampering of protected columns (plan, email, created_at)
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user = 'authenticated' then
    if tg_op = 'INSERT' then
      new.plan := 'free';
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if new.plan is distinct from old.plan then
        raise exception 'Plan changes must be processed by billing.';
      end if;
      if new.email is distinct from old.email then
        new.email := old.email;
      end if;
      new.created_at := old.created_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_columns on public.profiles;
create trigger trg_protect_profile_columns
  before insert or update on public.profiles
  for each row
  execute function public.protect_profile_columns();

-- 2. Cloud-Saved Graphs table
create table if not exists public.saved_graphs (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.user_id()),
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
  using (auth.user_id() = user_id);

drop policy if exists "saved_graphs_insert_own" on public.saved_graphs;
create policy "saved_graphs_insert_own"
  on public.saved_graphs
  for insert
  to authenticated
  with check (auth.user_id() = user_id);

drop policy if exists "saved_graphs_update_own" on public.saved_graphs;
create policy "saved_graphs_update_own"
  on public.saved_graphs
  for update
  to authenticated
  using (auth.user_id() = user_id)
  with check (auth.user_id() = user_id);

drop policy if exists "saved_graphs_delete_own" on public.saved_graphs;
create policy "saved_graphs_delete_own"
  on public.saved_graphs
  for delete
  to authenticated
  using (auth.user_id() = user_id);

-- 3. AP Practice Mode Progress table (1 row per solved problem per user)
create table if not exists public.practice_progress (
  user_id text not null default (auth.user_id()),
  problem_id text not null check (char_length(trim(problem_id)) between 1 and 60),
  solved_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);

alter table public.practice_progress enable row level security;

drop policy if exists "practice_progress_select_own" on public.practice_progress;
create policy "practice_progress_select_own"
  on public.practice_progress
  for select
  to authenticated
  using (auth.user_id() = user_id);

drop policy if exists "practice_progress_insert_own" on public.practice_progress;
create policy "practice_progress_insert_own"
  on public.practice_progress
  for insert
  to authenticated
  with check (auth.user_id() = user_id);

drop policy if exists "practice_progress_delete_own" on public.practice_progress;
create policy "practice_progress_delete_own"
  on public.practice_progress
  for delete
  to authenticated
  using (auth.user_id() = user_id);

-- 4. Stripe Billing Columns & Free Plan Saved-Graph Cap (3 on Free, Unlimited on Pro)
alter table public.profiles add column if not exists stripe_customer_id text;
alter table public.profiles add column if not exists stripe_subscription_id text;

create index if not exists idx_profiles_stripe_customer
  on public.profiles (stripe_customer_id)
  where stripe_customer_id is not null;

-- Update profile column protection to also lock Stripe billing columns from client edits
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user = 'authenticated' then
    if tg_op = 'INSERT' then
      new.plan := 'free';
      new.stripe_customer_id := null;
      new.stripe_subscription_id := null;
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if new.plan is distinct from old.plan then
        raise exception 'Plan changes must be processed by billing.';
      end if;
      if new.stripe_customer_id is distinct from old.stripe_customer_id
         or new.stripe_subscription_id is distinct from old.stripe_subscription_id then
        raise exception 'Billing fields are managed by Stripe.';
      end if;
      if new.email is distinct from old.email then
        new.email := old.email;
      end if;
      new.created_at := old.created_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- Enforce 3-graph cap for Free accounts (Pro accounts get unlimited saved graphs)
create or replace function public.enforce_free_saved_graph_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_plan text;
  saved_count int;
begin
  select plan into user_plan from public.profiles where id = new.user_id;
  if coalesce(user_plan, 'free') <> 'pro' then
    select count(*) into saved_count from public.saved_graphs where user_id = new.user_id;
    if saved_count >= 3 then
      raise exception 'Free accounts can save up to 3 graphs. Upgrade to Econify Pro for unlimited cloud saves.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_free_saved_graph_limit on public.saved_graphs;
create trigger trg_enforce_free_saved_graph_limit
  before insert on public.saved_graphs
  for each row
  execute function public.enforce_free_saved_graph_limit();

-- 5. Lifetime Pro Promo / Invite Codes (Revocable, Server-Managed via Cloudflare Worker)
alter table public.profiles add column if not exists promo_code text;

create index if not exists idx_profiles_promo_code
  on public.profiles (promo_code)
  where promo_code is not null;

create table if not exists public.promo_codes (
  code text primary key check (code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}$'),
  note text not null default '' check (char_length(note) <= 160),
  max_uses integer check (max_uses is null or max_uses >= 1),
  uses_count integer not null default 0 check (uses_count >= 0),
  revoked boolean not null default false,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

-- Keep promo_codes strictly server-side (no authenticated client policies)
alter table public.promo_codes enable row level security;

-- Lock promo_code alongside plan and Stripe billing columns from client-side edits
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user = 'authenticated' then
    if tg_op = 'INSERT' then
      new.plan := 'free';
      new.stripe_customer_id := null;
      new.stripe_subscription_id := null;
      new.promo_code := null;
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if new.plan is distinct from old.plan then
        raise exception 'Plan changes must be processed by billing.';
      end if;
      if new.stripe_customer_id is distinct from old.stripe_customer_id
         or new.stripe_subscription_id is distinct from old.stripe_subscription_id
         or new.promo_code is distinct from old.promo_code then
        raise exception 'Billing and promo fields are managed by Econify.';
      end if;
      if new.email is distinct from old.email then
        new.email := old.email;
      end if;
      new.created_at := old.created_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- Ensure the Data API authenticated role can use all tables
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.saved_graphs to authenticated;
grant select, insert, delete on public.practice_progress to authenticated;
