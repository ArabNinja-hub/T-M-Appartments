-- ============================================================================
-- T & M Apartments — Initial Supabase Schema, RLS Policies & Storage
-- Apply via: Supabase Dashboard > SQL Editor, or `supabase db push`.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Admin role mapping (separate from public profiles; no self-escalation)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- SECURITY DEFINER avoids infinite recursion when admin policies check admin_users.
create or replace function public.is_admin(check_user uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = check_user
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

create policy "Admins can read admin roster"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. Site settings (public marketing/contact copy ONLY — never store secrets)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key check (id = 'default'),
  business_name text not null default 'T & M Apartments',
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address_line text not null default '',
  city_region text not null default '',
  country text not null default '',
  google_maps_embed_url text not null default '',
  google_maps_directions_url text not null default '',
  check_in_time text not null default '',
  check_out_time text not null default '',
  hero_title text not null default 'Considered apartment stays, designed around your comfort.',
  hero_subtitle text not null default 'Spacious, well-appointed apartments for business travel, family visits and extended stays — with direct, personal assistance from enquiry to check-in.',
  about_intro text not null default 'T & M Apartments offers self-contained apartment accommodation for guests who value space, privacy and the convenience of a properly equipped home base.',
  response_time_note text not null default '',
  preview_mode boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can insert site settings"
  on public.site_settings for insert
  to authenticated
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Apartments
-- ----------------------------------------------------------------------------
create table if not exists public.apartments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 100),
  tagline text not null default '',
  summary text not null,
  description text not null,
  max_guests integer not null check (max_guests between 1 and 20),
  bedrooms integer not null check (bedrooms between 0 and 15),
  beds text not null default '',
  bathrooms integer not null check (bathrooms between 1 and 15),
  floor_area_sqm numeric(7,2) check (floor_area_sqm is null or floor_area_sqm > 0),
  nightly_rate numeric(12,2) check (nightly_rate is null or nightly_rate >= 0),
  currency text not null default 'ZMW' check (currency ~ '^[A-Z]{3}$'),
  amenities jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  ideal_for jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_apartments_published_sort on public.apartments (is_published, sort_order);

alter table public.apartments enable row level security;

create policy "Public can read published apartments"
  on public.apartments for select
  using (is_published = true or public.is_admin());

create policy "Admins can insert apartments"
  on public.apartments for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update apartments"
  on public.apartments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete apartments"
  on public.apartments for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Property images
-- ----------------------------------------------------------------------------
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid references public.apartments (id) on delete set null,
  url text not null,
  alt text not null check (char_length(alt) >= 3),
  category text not null check (category in ('living','bedrooms','kitchen','bathrooms','workspace','exterior')),
  is_cover boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_property_images_apartment on public.property_images (apartment_id, sort_order);

alter table public.property_images enable row level security;

create policy "Public can read property images"
  on public.property_images for select
  using (true);

create policy "Admins can manage property images insert"
  on public.property_images for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can manage property images update"
  on public.property_images for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can manage property images delete"
  on public.property_images for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Booking enquiries (PII — NO public read or direct client insert)
--    Guests submit exclusively through the server route /api/enquiries which
--    validates, rate-limits and writes with the service role.
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^TM-[0-9]{8}-[A-Z0-9]{4}$'),
  apartment_id uuid references public.apartments (id) on delete set null,
  apartment_name text not null,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests between 1 and 20),
  full_name text not null,
  email text not null,
  phone text not null,
  preferred_contact text not null check (preferred_contact in ('whatsapp','phone','email')),
  message text,
  status text not null default 'new' check (status in ('new','in_progress','awaiting_guest','confirmed','declined','archived')),
  internal_notes text,
  dedupe_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out > check_in)
);

create index if not exists idx_enquiries_created on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status);
create index if not exists idx_enquiries_dedupe on public.enquiries (dedupe_hash, created_at desc);

alter table public.enquiries enable row level security;

create policy "Admins can read enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Availability blocks (admin-only; public checks run server-side so reasons stay private)
-- ----------------------------------------------------------------------------
create table if not exists public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  apartment_id uuid not null references public.apartments (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text not null default 'Unavailable',
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);

create index if not exists idx_availability_apt_dates on public.availability_blocks (apartment_id, start_date, end_date);

alter table public.availability_blocks enable row level security;

create policy "Admins can read availability blocks"
  on public.availability_blocks for select
  to authenticated
  using (public.is_admin());

create policy "Admins can insert availability blocks"
  on public.availability_blocks for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can delete availability blocks"
  on public.availability_blocks for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Storage bucket for property photographs (public read, admin-only write)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "Public can view property images"
  on storage.objects for select
  using (bucket_id = 'property-images');

create policy "Admins can upload property images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'property-images' and public.is_admin());

create policy "Admins can update property images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'property-images' and public.is_admin())
  with check (bucket_id = 'property-images' and public.is_admin());

create policy "Admins can delete property images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'property-images' and public.is_admin());

-- NOTE: After creating an owner account in Supabase Auth, grant admin access once:
--   insert into public.admin_users (user_id, role)
--   values ('<AUTH_USER_UUID>', 'owner');
