create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'FÓLKI',
  brand_full_name text not null default 'FÓLKI BARBERSHOP',
  city_tag text not null default 'BKS',
  order_mode text not null default 'booking' check (order_mode in ('booking', 'retail')),
  admin_wa_number text not null default '6280000000000',
  hero_headline_top text not null default 'GOOD HAIR.',
  hero_headline_bottom text not null default 'GOOD MOOD.',
  hero_description text not null default '',
  hero_sub_tagline text not null default 'Find your style. Own your look.',
  hero_front_image_url text not null default 'https://placeholder.invalid/front.webp',
  hero_inside_image_url text not null default 'https://placeholder.invalid/inside.webp',
  rating_average numeric(2, 1) not null default 5 check (rating_average between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  rating_period_label text not null default 'PLACEHOLDER',
  google_reviews_url text not null default 'https://www.google.com/maps/search/PLACEHOLDER_FOLKI_REVIEWS',
  address text not null default 'Jl. Juanda, Bekasi',
  opening_hours text not null default 'PLACEHOLDER — isi jam buka',
  location_description text not null default 'PLACEHOLDER — isi petunjuk lokasi.',
  maps_url text not null default 'https://maps.google.com/?q=PLACEHOLDER_FOLKI_LOCATION',
  instagram_url text not null default 'https://instagram.com/PLACEHOLDER',
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  service_type text not null default 'service' check (service_type in ('service', 'package')),
  name text not null,
  description text not null,
  includes text[] not null default '{}',
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= price),
  price_note text not null default '',
  is_promo boolean not null default false,
  promo_badge text,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.services
  add column if not exists service_type text not null default 'service';
alter table public.services
  add column if not exists price_note text not null default '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.services'::regclass
      and conname = 'services_service_type_check'
  ) then
    alter table public.services
      add constraint services_service_type_check check (service_type in ('service', 'package'));
  end if;
end;
$$;

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('gallery_bw', 'motion_color', 'space')),
  image_url text not null,
  media_type text not null default 'image' constraint gallery_items_media_type_check check (media_type in ('image', 'video')),
  alt_text text not null,
  caption text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  constraint gallery_items_video_category_check check (media_type = 'image' or category = 'motion_color')
);

alter table public.gallery_items
  add column if not exists media_type text not null default 'image';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.gallery_items'::regclass
      and conname = 'gallery_items_media_type_check'
  ) then
    alter table public.gallery_items
      add constraint gallery_items_media_type_check check (media_type in ('image', 'video'));
  end if;
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.gallery_items'::regclass
      and conname = 'gallery_items_video_category_check'
  ) then
    alter table public.gallery_items
      add constraint gallery_items_video_category_check check (media_type = 'image' or category = 'motion_color');
  end if;
end;
$$;

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  quote text not null,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.time_slots (
  id uuid primary key default gen_random_uuid(),
  slot_label text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create index if not exists services_available_sort_idx
  on public.services (is_available, sort_order);
create index if not exists gallery_category_active_sort_idx
  on public.gallery_items (category, is_active, sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.gallery_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.time_slots enable row level security;

drop policy if exists "admin_users_read_self" on public.admin_users;
create policy "admin_users_read_self" on public.admin_users
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
for select to anon, authenticated using (true);
drop policy if exists "site_settings_admin_all" on public.site_settings;
create policy "site_settings_admin_all" on public.site_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services
for select to anon, authenticated using (is_available);
drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all" on public.services
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "gallery_public_read" on public.gallery_items;
create policy "gallery_public_read" on public.gallery_items
for select to anon, authenticated using (is_active);
drop policy if exists "gallery_admin_all" on public.gallery_items;
create policy "gallery_admin_all" on public.gallery_items
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials
for select to anon, authenticated using (is_active);
drop policy if exists "testimonials_admin_all" on public.testimonials;
create policy "testimonials_admin_all" on public.testimonials
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "time_slots_public_read" on public.time_slots;
create policy "time_slots_public_read" on public.time_slots
for select to anon, authenticated using (is_active);
drop policy if exists "time_slots_admin_all" on public.time_slots;
create policy "time_slots_admin_all" on public.time_slots
for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.admin_users from anon, authenticated;
revoke all on public.site_settings, public.services, public.gallery_items, public.testimonials, public.time_slots from anon, authenticated;
grant select on public.site_settings, public.services, public.gallery_items, public.testimonials, public.time_slots to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.services, public.gallery_items, public.testimonials, public.time_slots to authenticated;
grant select on public.admin_users to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('folki-media', 'folki-media', true, 1073741824, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "folki_media_public_read" on storage.objects;
create policy "folki_media_public_read" on storage.objects
for select to anon, authenticated using (bucket_id = 'folki-media');
drop policy if exists "folki_media_admin_insert" on storage.objects;
create policy "folki_media_admin_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'folki-media' and public.is_admin());
drop policy if exists "folki_media_admin_update" on storage.objects;
create policy "folki_media_admin_update" on storage.objects
for update to authenticated using (bucket_id = 'folki-media' and public.is_admin())
with check (bucket_id = 'folki-media' and public.is_admin());
drop policy if exists "folki_media_admin_delete" on storage.objects;
create policy "folki_media_admin_delete" on storage.objects
for delete to authenticated using (bucket_id = 'folki-media' and public.is_admin());
