-- KrishiVerse | Initial Supabase Schema & Row Level Security (RLS)
-- Paste and run this once in your Supabase Dashboard -> SQL Editor.

-- 1. User profiles (auto-created on signup via trigger)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'hi')),
  default_location jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Farmer plots / tracked crops (supports multiple plots per user)
create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plot_name text not null default 'Main Plot',
  crop_slug text not null check (crop_slug in ('wheat', 'rice', 'cotton', 'chickpea', 'tomato')),
  sowing_date date not null,
  area_value numeric(10, 2) not null check (area_value > 0),
  area_unit text not null default 'acre' check (area_unit in ('acre', 'hectare', 'bigha')),
  soil_type text check (soil_type in ('alluvial', 'black', 'red', 'loamy', 'clay', 'sandy')),
  water_level text check (water_level in ('low', 'medium', 'high')),
  season text check (season in ('kharif', 'rabi', 'zaid')),
  location_name text,
  lat double precision,
  lon double precision,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_farms_user_id on public.farms (user_id);

-- 3. Checked daily Do's & harvest-readiness signs per user
create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  farm_id uuid references public.farms (id) on delete cascade,
  item_key text not null,
  checked boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (user_id, item_key)
);

create index if not exists idx_checklists_user_id on public.checklist_items (user_id);

-- 4. Saved profit calculations (history & season comparison)
create table if not exists public.profit_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  crop_slug text not null check (crop_slug in ('wheat', 'rice', 'cotton', 'chickpea', 'tomato')),
  label text,
  area_value numeric(10, 2) not null check (area_value > 0),
  area_unit text not null check (area_unit in ('acre', 'hectare', 'bigha')),
  yield_scenario text not null check (yield_scenario in ('low', 'avg', 'high')),
  harvest_month integer not null check (harvest_month between 0 and 11),
  selling_price_per_qtl numeric(10, 2) not null,
  cost_overrides jsonb not null default '{}'::jsonb,
  net_profit numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_profit_snapshots_user_id on public.profit_snapshots (user_id);

-- Helper: keep updated_at fresh on updates
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_farms_updated_at on public.farms;
create trigger set_farms_updated_at
  before update on public.farms
  for each row execute function public.handle_updated_at();

drop trigger if exists set_checklists_updated_at on public.checklist_items;
create trigger set_checklists_updated_at
  before update on public.checklist_items
  for each row execute function public.handle_updated_at();

-- Helper: automatically create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable Row Level Security (strict per-user data isolation)
alter table public.profiles enable row level security;
alter table public.farms enable row level security;
alter table public.checklist_items enable row level security;
alter table public.profit_snapshots enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Farms policies
create policy "Users can view own farms"
  on public.farms for select
  using (auth.uid() = user_id);

create policy "Users can insert own farms"
  on public.farms for insert
  with check (auth.uid() = user_id);

create policy "Users can update own farms"
  on public.farms for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own farms"
  on public.farms for delete
  using (auth.uid() = user_id);

-- Checklist policies
create policy "Users can view own checklist items"
  on public.checklist_items for select
  using (auth.uid() = user_id);

create policy "Users can insert own checklist items"
  on public.checklist_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update own checklist items"
  on public.checklist_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own checklist items"
  on public.checklist_items for delete
  using (auth.uid() = user_id);

-- Profit snapshots policies
create policy "Users can view own profit snapshots"
  on public.profit_snapshots for select
  using (auth.uid() = user_id);

create policy "Users can insert own profit snapshots"
  on public.profit_snapshots for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own profit snapshots"
  on public.profit_snapshots for delete
  using (auth.uid() = user_id);
