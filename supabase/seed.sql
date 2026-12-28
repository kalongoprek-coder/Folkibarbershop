insert into public.site_settings (
  id, brand_name, brand_full_name, city_tag, order_mode, admin_wa_number,
  hero_headline_top, hero_headline_bottom, hero_description, hero_sub_tagline,
  hero_front_image_url, hero_inside_image_url, rating_average, rating_count,
  rating_period_label, google_reviews_url, address, opening_hours,
  location_description, maps_url, instagram_url
) values (
  1, 'FÓLKI', 'FÓLKI BARBERSHOP', 'BKS', 'booking', '6280000000000',
  'GOOD HAIR.', 'GOOD MOOD.',
  'Potongan yang pas bukan cuma bikin kamu terlihat lebih baik, tapi juga bikin kamu merasa lebih percaya diri.',
  'Find your style. Own your look.',
  '/assets/placeholder-front.svg', '/assets/placeholder-inside.svg',
  5.0, 38, 'per Desember 2026',
  'https://www.google.com/maps/search/PLACEHOLDER_FOLKI_REVIEWS',
  'Jl. Juanda, Bekasi', 'PLACEHOLDER — isi jam buka',
  'Simpan pin lokasi dan mampir saat kursi tersedia.',
  'https://maps.google.com/?q=PLACEHOLDER_FOLKI_LOCATION', 'https://instagram.com/PLACEHOLDER'
)
on conflict (id) do nothing;

insert into public.services (name, description, includes, price, original_price, is_promo, promo_badge, is_available, sort_order)
select 'GENTLEMEN CUT',
  'Potong rambut model apa saja, lengkap dengan cuci rambut dan styling.',
  array['Hair cut', 'Hair wash', 'Shaving', 'Hair tonic', 'Hair product'],
  45000, 65000, true, 'NEW YEAR PROMO', true, 0
where not exists (select 1 from public.services where name = 'GENTLEMEN CUT');

insert into public.services (name, description, includes, price, original_price, is_promo, promo_badge, is_available, sort_order)
select 'BASIC CUT',
  'Potong rambut model apa saja, tanpa cuci rambut.',
  array['Hair cut', 'Shaving', 'Hair tonic', 'Hair product'],
  50000, null, false, null, true, 1
where not exists (select 1 from public.services where name = 'BASIC CUT');

insert into public.services (service_type, name, description, includes, price, original_price, price_note, is_promo, promo_badge, is_available, sort_order)
select 'package', entry.name, entry.description, array[]::text[], entry.price, null, entry.price_note, false, null, true, entry.sort_order
from (values
  ('SHAVING BEARD', 'Cukur jenggot dan kumis, sesuai bentuk yang kamu mau.', 30000, '', 2),
  ('BASIC COLOR', 'Cat rambut warna hitam.', 120000, '', 3),
  ('FASHION COLOR', 'Cat rambut selain hitam, termasuk highlight.', 550000, 'START FROM', 4),
  ('PERMING', 'Keriting rambut untuk tampilan bergelombang dan bertekstur.', 350000, 'START FROM', 5)
) as entry(name, description, price, price_note, sort_order)
where not exists (
  select 1 from public.services
  where services.service_type = 'package' and services.name = entry.name
);

insert into public.gallery_items (category, image_url, alt_text, caption, sort_order, is_active)
select 'gallery_bw', '/assets/placeholder-cut.svg',
  'PLACEHOLDER — foto potongan FÓLKI ' || n, null, n - 1, true
from generate_series(1, 6) as n
where not exists (select 1 from public.gallery_items where category = 'gallery_bw');

insert into public.gallery_items (category, image_url, alt_text, caption, sort_order, is_active)
select 'motion_color', '/assets/placeholder-motion.svg',
  'PLACEHOLDER — foto detail potongan ' || n, null, n - 1, true
from generate_series(1, 4) as n
where not exists (select 1 from public.gallery_items where category = 'motion_color');

insert into public.testimonials (author_name, rating, quote, is_featured, sort_order, is_active)
select entry.author_name, 5, entry.quote, true, entry.sort_order, true
from (values
  ('Aulaa', 'Hasilnya luar biasa, yakin balik lagi', 0),
  ('Farrasila Nadhira', 'Seneng akhirnya nemu barbershop yang hasil potongannya cocok di suami.', 1),
  ('HILAL ALFARIZI', 'Recommend bnget sh ini tmptnya nyaman,,orang nya ramah the best lah', 2)
) as entry(author_name, quote, sort_order)
where not exists (select 1 from public.testimonials where testimonials.author_name = entry.author_name);

insert into public.time_slots (slot_label, is_active, sort_order)
select to_char(make_time(9 + n, 0, 0), 'HH24:MI'), true, n
from generate_series(1, 10) as n
where not exists (select 1 from public.time_slots);
