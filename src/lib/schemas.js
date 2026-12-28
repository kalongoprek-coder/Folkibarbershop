import { z } from 'zod';

const httpUrl = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true;
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'Gunakan URL http:// atau https:// yang valid.');

const imageUrl = z.string().trim().min(1).max(2048).refine((value) => {
  if (/^\/assets\/[a-zA-Z0-9/_\-.]+$/.test(value) && !value.includes('..')) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, 'Gunakan file lokal /assets/ atau URL gambar HTTP(S) yang valid.');

const stringList = z.array(z.string().trim().min(1).max(80)).max(12);

export const reservationSchema = z.object({
  full_name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(50, 'Nama maksimal 50 karakter.'),
  whatsapp: z
    .string()
    .trim()
    .max(14, 'Nomor WhatsApp maksimal 14 karakter.')
    .regex(/^\+?[0-9]{8,13}$/, 'Masukkan nomor WhatsApp dengan angka saja (boleh diawali +).')
    .transform((value) => value.replace(/^\+/, ''))
    .refine((value) => /^628\d{8,11}$/.test(value.startsWith('0') ? `62${value.slice(1)}` : value.startsWith('8') ? `62${value}` : value), 'Nomor WhatsApp harus berformat 628 diikuti 8–11 angka.'),
  date: z.string().optional().default(''),
  time_slot_id: z.string().optional().default(''),
  notes: z.string().trim().max(200, 'Catatan maksimal 200 karakter.').optional().default(''),
  items: z
    .array(
      z.object({
        service_id: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
      }),
    )
    .min(1, 'Pilih setidaknya satu layanan.'),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.').max(254),
  password: z.string().min(1, 'Password wajib diisi.').max(256, 'Password terlalu panjang.'),
});

export function createReservationSchema({ minDate, maxDate, availableSlots, availableServiceIds, mode }) {
  const slots = new Set(availableSlots);
  const serviceIds = new Set(availableServiceIds.map(String));
  return reservationSchema.superRefine((form, context) => {
    if (form.items.some((item) => !serviceIds.has(item.service_id))) {
      context.addIssue({ code: 'custom', path: ['items'], message: 'Ada layanan yang sudah tidak tersedia. Muat ulang halaman.' });
    }
    if (mode === 'booking') {
      const parsed = new Date(`${form.date}T00:00:00Z`);
      const validCalendarDate = /^\d{4}-\d{2}-\d{2}$/.test(form.date) &&
        Number.isFinite(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === form.date;
      if (!validCalendarDate || form.date < minDate || form.date > maxDate) {
        context.addIssue({ code: 'custom', path: ['date'], message: `Pilih tanggal dari ${minDate} sampai ${maxDate} (WIB).` });
      }
      if (!slots.has(form.time_slot_id)) {
        context.addIssue({ code: 'custom', path: ['time_slot_id'], message: 'Pilih salah satu slot waktu aktif.' });
      }
    }
  });
}

export const siteSettingsSchema = z.object({
  brand_name: z.string().trim().min(1).max(80),
  brand_full_name: z.string().trim().min(1).max(120),
  city_tag: z.string().trim().min(1).max(50),
  order_mode: z.enum(['booking', 'retail']),
  admin_wa_number: z.string().trim().regex(/^628\d{8,11}$/, 'Nomor admin harus diawali 628.')
    .refine((value) => !/^6280+$/.test(value), 'Ganti nomor WhatsApp contoh dengan nomor admin aktif.'),
  hero_headline_top: z.string().trim().min(1).max(60),
  hero_headline_bottom: z.string().trim().min(1).max(60),
  hero_description: z.string().trim().min(1).max(300),
  hero_sub_tagline: z.string().trim().min(1).max(100),
  hero_front_image_url: imageUrl,
  hero_inside_image_url: imageUrl,
  rating_average: z.coerce.number().min(0).max(5),
  rating_count: z.coerce.number().int().min(0).max(1000000),
  rating_period_label: z.string().trim().min(1).max(80),
  google_reviews_url: httpUrl,
  address: z.string().trim().min(1).max(240),
  opening_hours: z.string().trim().min(1).max(300),
  location_description: z.string().trim().min(1).max(500),
  maps_url: httpUrl,
  instagram_url: httpUrl,
});

export const generalSettingsSchema = siteSettingsSchema.pick({
  brand_name: true,
  brand_full_name: true,
  city_tag: true,
  order_mode: true,
  admin_wa_number: true,
  hero_headline_top: true,
  hero_headline_bottom: true,
  hero_description: true,
  hero_sub_tagline: true,
  hero_front_image_url: true,
  hero_inside_image_url: true,
  address: true,
  opening_hours: true,
  location_description: true,
  maps_url: true,
  instagram_url: true,
});

export const reviewSettingsSchema = siteSettingsSchema.pick({
  rating_average: true,
  rating_count: true,
  rating_period_label: true,
  google_reviews_url: true,
});

export const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  service_type: z.enum(['service', 'package']),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(400),
  includes: stringList,
  price: z.coerce.number().int().min(0).max(10000000),
  original_price: z.preprocess(
    (value) => (value === '' || value === undefined ? null : value),
    z.union([z.coerce.number().int().min(0).max(10000000), z.null()]),
  ),
  price_note: z.string().trim().max(40).default(''),
  is_promo: z.boolean(),
  promo_badge: z.preprocess((value) => (value === '' ? null : value), z.string().trim().max(60).nullable()),
  is_available: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
}).superRefine((service, context) => {
  if (service.original_price !== null && service.original_price < service.price) {
    context.addIssue({
      code: 'custom',
      path: ['original_price'],
      message: 'Harga normal tidak boleh lebih rendah dari harga layanan.',
    });
  }
});

export const gallerySchema = z.object({
  id: z.string().uuid().optional(),
  category: z.enum(['gallery_bw', 'motion_color', 'space']),
  media_type: z.enum(['image', 'video']).default('image'),
  image_url: imageUrl,
  alt_text: z.string().trim().min(1).max(180),
  caption: z.preprocess((value) => (value === '' ? null : value), z.string().trim().max(240).nullable()),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_active: z.boolean(),
}).superRefine((item, context) => {
  if (item.media_type === 'video' && item.category !== 'motion_color') {
    context.addIssue({
      code: 'custom',
      path: ['media_type'],
      message: 'Video hanya dapat digunakan pada kategori In Motion.',
    });
  }
  if (item.media_type === 'video' && item.image_url.startsWith('/assets/')) {
    context.addIssue({
      code: 'custom',
      path: ['image_url'],
      message: 'Video harus diunggah ke Storage.',
    });
  }
});

export const testimonialSchema = z.object({
  id: z.string().uuid().optional(),
  author_name: z.string().trim().min(1).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(1).max(1000),
  is_featured: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
  is_active: z.boolean(),
});

export const timeSlotSchema = z.object({
  id: z.string().uuid().optional(),
  slot_label: z.string().trim().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
});

export const deleteRecordSchema = z.object({
  table: z.enum(['services', 'gallery_items', 'testimonials', 'time_slots']),
  id: z.string().uuid(),
});

export const mediaPathSchema = z.object({
  path: z.string().min(1).max(500)
    .regex(/^(hero|about|gallery|motion|space)\/[a-zA-Z0-9-]+\.(webp|mp4|webm)$/)
    .refine((value) => !/\.(mp4|webm)$/.test(value) || value.startsWith('motion/'), 'Video hanya boleh disimpan di folder motion.'),
});

/** Validates an external HTTP(S) URL; blank values are permitted for optional links. */
export function isValidExternalUrl(value) {
  return httpUrl.safeParse(value).success;
}
