import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { fallbackConfig } from '@/data/fallbackConfig';

const settingsColumns = [
  'id', 'brand_name', 'brand_full_name', 'city_tag', 'order_mode', 'admin_wa_number',
  'hero_headline_top', 'hero_headline_bottom', 'hero_description', 'hero_sub_tagline',
  'hero_front_image_url', 'hero_inside_image_url', 'rating_average', 'rating_count',
  'rating_period_label', 'google_reviews_url', 'address', 'opening_hours',
  'location_description', 'maps_url', 'instagram_url',
].join(',');

const serviceColumns =
  'id,service_type,name,description,includes,price,original_price,price_note,is_promo,promo_badge,is_available,sort_order';
const galleryColumns = 'id,category,image_url,media_type,alt_text,caption,sort_order,is_active';
const testimonialColumns =
  'id,author_name,rating,quote,is_featured,sort_order,is_active';
const slotColumns = 'id,slot_label,is_active,sort_order';

function mapSettings(row) {
  return {
    brandName: row.brand_name,
    brandFullName: row.brand_full_name,
    cityTag: row.city_tag,
    orderMode: row.order_mode,
    adminWhatsapp: row.admin_wa_number,
    heroHeadlineTop: row.hero_headline_top,
    heroHeadlineBottom: row.hero_headline_bottom,
    heroDescription: row.hero_description,
    heroSubTagline: row.hero_sub_tagline,
    heroFrontImageUrl: row.hero_front_image_url,
    heroInsideImageUrl: row.hero_inside_image_url,
    ratingAverage: Number(row.rating_average),
    ratingCount: Number(row.rating_count),
    ratingPeriodLabel: row.rating_period_label,
    googleReviewsUrl: row.google_reviews_url,
    address: row.address,
    openingHours: row.opening_hours,
    locationDescription: row.location_description,
    mapsUrl: row.maps_url,
    instagramUrl: row.instagram_url,
  };
}

function mapService(row) {
  return {
    id: row.id,
    serviceType: row.service_type || 'service',
    name: row.name,
    description: row.description,
    includes: row.includes || [],
    price: Number(row.price),
    originalPrice: row.original_price === null ? null : Number(row.original_price),
    priceNote: row.price_note || '',
    isPromo: row.is_promo,
    promoBadge: row.promo_badge,
    isAvailable: row.is_available,
    sortOrder: row.sort_order,
  };
}

function mapGallery(row) {
  return {
    id: row.id,
    category: row.category,
    imageUrl: row.image_url,
    mediaType: row.media_type || 'image',
    altText: row.alt_text,
    caption: row.caption,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function mapTestimonial(row) {
  return {
    id: row.id,
    authorName: row.author_name,
    rating: row.rating,
    quote: row.quote,
    isFeatured: row.is_featured,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function mapSlot(row) {
  return { id: row.id, label: row.slot_label, isActive: row.is_active, sortOrder: row.sort_order };
}

/** Map canonical database/fallback snake_case data into the stable public UI contract. */
export function mapPublicData(data) {
  return {
    settings: mapSettings(data.site_settings),
    services: data.services.map(mapService),
    gallery: data.gallery_items.map(mapGallery),
    testimonials: data.testimonials.map(mapTestimonial),
    timeSlots: data.time_slots.map(mapSlot),
  };
}

const fetchCachedPublicData = unstable_cache(
  async (url, key) => {
  const supabase = createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const [settings, services, gallery, testimonials, timeSlots] = await Promise.all([
    supabase.from('site_settings').select(settingsColumns).eq('id', 1).maybeSingle(),
    supabase.from('services').select(serviceColumns).eq('is_available', true).order('sort_order'),
    supabase.from('gallery_items').select(galleryColumns).eq('is_active', true).order('sort_order'),
    supabase.from('testimonials').select(testimonialColumns).eq('is_active', true).eq('is_featured', true).order('sort_order'),
    supabase.from('time_slots').select(slotColumns).eq('is_active', true).order('sort_order'),
  ]);
  const failures = [settings, services, gallery, testimonials, timeSlots].filter(({ error }) => error);
  if (failures.length) {
    throw new Error(`Supabase public content query failed: ${failures.map(({ error }) => error.message).join('; ')}`);
  }
  if (!settings.data) throw new Error('Supabase site_settings row id=1 is missing; apply seed.sql.');

  return mapPublicData({
    site_settings: settings.data,
    services: services.data,
    gallery_items: gallery.data,
    testimonials: testimonials.data,
    time_slots: timeSlots.data,
  });
  },
  ['folki-public-content-v1'],
  { revalidate: 3600, tags: ['folki-public-content'] },
);

/** Fetch only public fields and active rows; no configured Supabase env means local fallback. */
export async function getPublicData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url && !key) return mapPublicData(fallbackConfig);
  if (!url || !key) throw new Error('Supabase public environment is partially configured.');
  return fetchCachedPublicData(url, key);
}
