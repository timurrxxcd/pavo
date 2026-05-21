-- PAVO production schema for Supabase/PostgreSQL
-- Use this only when you move from browser localStorage to real multi-user hosting.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  institution text,
  country text,
  orcid text,
  specialty text,
  role text not null default 'contributor' check (role in ('admin','contributor')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('draft','pending','approved','rejected')),
  public_locality boolean default true,
  data jsonb not null,
  admin_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.record_photos (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.records(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  caption text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.records enable row level security;
alter table public.record_photos enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "profiles are readable by authenticated users" on public.profiles
for select to authenticated using (true);

create policy "users can update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "users can insert own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);

create policy "admins can manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public can read approved records" on public.records
for select using (status = 'approved' or owner_id = auth.uid() or public.is_admin());

create policy "contributors can insert own records" on public.records
for insert to authenticated with check (owner_id = auth.uid());

create policy "contributors can update own non-approved records" on public.records
for update to authenticated using (owner_id = auth.uid() and status <> 'approved') with check (owner_id = auth.uid());

create policy "admins can manage all records" on public.records
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "photo rows visible with visible records" on public.record_photos
for select using (
  exists (select 1 from public.records r where r.id = record_id and (r.status = 'approved' or r.owner_id = auth.uid() or public.is_admin()))
);

create policy "contributors can insert photos for own records" on public.record_photos
for insert to authenticated with check (
  owner_id = auth.uid() and exists (select 1 from public.records r where r.id = record_id and r.owner_id = auth.uid())
);

create policy "admins can manage all photo rows" on public.record_photos
for all to authenticated using (public.is_admin()) with check (public.is_admin());
