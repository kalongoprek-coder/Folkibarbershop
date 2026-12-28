import test from 'node:test';
import assert from 'node:assert/strict';
import { fallbackConfig } from '../src/data/fallbackConfig.js';
import { createReservationSchema, gallerySchema, mediaPathSchema, serviceSchema, isValidExternalUrl } from '../src/lib/schemas.js';
import {
  buildOrderMessage,
  buildWhatsappUrl,
  formatRupiah,
  generateOrderCode,
  getWibDateKey,
  normalizeWhatsapp,
} from '../src/lib/whatsapp.js';

const availableServiceIds = ['service-one'];
const availableSlots = ['slot-one'];

function reservation(overrides = {}) {
  return {
    full_name: 'Budi Santoso',
    whatsapp: '081234567890',
    date: '2026-12-29',
    time_slot_id: 'slot-one',
    notes: '',
    items: [{ service_id: 'service-one', quantity: '1' }],
    ...overrides,
  };
}

test('booking validation accepts an available WIB date, slot, and service', () => {
  const schema = createReservationSchema({
    minDate: '2026-12-28',
    maxDate: '2027-01-27',
    availableSlots,
    availableServiceIds,
    mode: 'booking',
  });
  assert.equal(schema.safeParse(reservation()).success, true);
});

test('booking validation rejects invalid dates, inactive slots, and unavailable services', () => {
  const schema = createReservationSchema({
    minDate: '2026-12-28',
    maxDate: '2027-01-27',
    availableSlots,
    availableServiceIds,
    mode: 'booking',
  });
  assert.equal(schema.safeParse(reservation({ date: '2026-02-30' })).success, false);
  assert.equal(schema.safeParse(reservation({ date: '2026-12-27' })).success, false);
  assert.equal(schema.safeParse(reservation({ time_slot_id: 'inactive' })).success, false);
  assert.equal(schema.safeParse(reservation({ items: [{ service_id: 'removed-service', quantity: 1 }] })).success, false);
});

test('retail validation does not require date or time and enforces a valid WhatsApp number', () => {
  const schema = createReservationSchema({
    minDate: '2026-12-28',
    maxDate: '2027-01-27',
    availableSlots: [],
    availableServiceIds,
    mode: 'retail',
  });
  assert.equal(schema.safeParse(reservation({ date: '', time_slot_id: '' })).success, true);
  assert.equal(schema.safeParse(reservation({ whatsapp: '12345' })).success, false);
});

test('service schema rejects a normal price below the selling price', () => {
  const valid = {
    service_type: 'service',
    name: 'CUT',
    description: 'Basic haircut.',
    includes: ['Hair cut'],
    price: '50000',
    original_price: '65000',
    is_promo: true,
    promo_badge: 'PROMO',
    is_available: true,
    sort_order: '1',
  };
  assert.equal(serviceSchema.safeParse(valid).success, true);
  assert.equal(serviceSchema.safeParse({ ...valid, service_type: 'package' }).success, true);
  assert.equal(serviceSchema.safeParse({ ...valid, service_type: 'bundle' }).success, false);
  assert.equal(serviceSchema.safeParse({ ...valid, original_price: '45000' }).success, false);
  assert.equal(serviceSchema.parse(valid).price_note, '');
  assert.equal(serviceSchema.safeParse({ ...valid, price_note: 'x'.repeat(41) }).success, false);
});

test('fallback menu includes the supplied packages and starting-price labels', () => {
  const packages = fallbackConfig.services.filter((service) => service.service_type === 'package');
  assert.deepEqual(packages.map(({ name, price, price_note }) => [name, price, price_note]), [
    ['SHAVING BEARD', 30000, ''],
    ['BASIC COLOR', 120000, ''],
    ['FASHION COLOR', 550000, 'START FROM'],
    ['PERMING', 350000, 'START FROM'],
  ]);
  assert.ok(packages.every((service) => service.includes.length === 0));
});

test('WhatsApp helpers normalize, format, and safely encode an order confirmation', () => {
  assert.equal(normalizeWhatsapp('0812-3456-7890'), '6281234567890');
  assert.match(formatRupiah(45000), /45\.000/);
  assert.equal(getWibDateKey(new Date('2026-12-28T17:30:00Z')), '2026-12-29');
  assert.match(generateOrderCode(new Date('2026-12-28T17:30:00Z')), /^FLK-2912-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/);

  const message = buildOrderMessage({
    code: 'FLK-2912-A7K2',
    fullName: 'Budi Santoso',
    whatsapp: '6281234567890',
    date: '2026-12-29',
    timeSlot: '10:00',
    items: [{ name: 'GENTLEMEN CUT', quantity: 1, subtotal: 45000, isPromo: true }],
    total: 45000,
    notes: 'Mohon barber laki-laki.',
    mode: 'booking',
  });
  const url = new URL(buildWhatsappUrl('6281234567890', message));
  assert.equal(url.hostname, 'wa.me');
  assert.equal(url.pathname, '/6281234567890');
  assert.equal(url.searchParams.get('text'), message);
  assert.match(message, /\*RINCIAN RESERVASI\*/);
  assert.match(message, /Tanggal: Selasa, 29 Desember 2026/);
  assert.match(message, /Waktu: 10:00 WIB/);
  assert.match(message, /GENTLEMEN CUT × 1 — PROMO/);
  assert.match(message, /Subtotal: Rp/);
  assert.match(message, /\*TOTAL ESTIMASI: Rp/);
  assert.match(message, /Catatan: Mohon barber laki-laki\./);
  assert.match(message, /Mohon konfirmasi ketersediaan jadwal ini\./);
  assert.match(message, /Pembayaran dilakukan langsung di lokasi/);
  assert.throws(() => buildWhatsappUrl('6280000000000', message), /placeholder/);
});

test('retail WhatsApp message omits booking date and time while keeping order details', () => {
  const message = buildOrderMessage({
    code: 'FLK-2912-A7K2',
    fullName: 'Budi Santoso',
    whatsapp: '6281234567890',
    date: '',
    timeSlot: '',
    items: [{ name: 'BASIC CUT', quantity: 2, subtotal: 100000, isPromo: false }],
    total: 100000,
    notes: '',
    mode: 'retail',
  });
  assert.match(message, /\*RINCIAN PESANAN\*/);
  assert.match(message, /BASIC CUT × 2/);
  assert.doesNotMatch(message, /Tanggal:|Waktu:/);
  assert.doesNotMatch(message, /Catatan:/);
});

test('external links require HTTP or HTTPS', () => {
  assert.equal(isValidExternalUrl('https://maps.google.com'), true);
  assert.equal(isValidExternalUrl('javascript:alert(1)'), false);
  assert.equal(isValidExternalUrl(''), true);
});

test('gallery records allow local placeholder assets but reject unsafe image URLs', () => {
  const record = {
    category: 'gallery_bw',
    image_url: '/assets/placeholder-cut.svg',
    alt_text: 'Neutral cut placeholder',
    caption: null,
    sort_order: 0,
    is_active: true,
  };
  assert.equal(gallerySchema.safeParse(record).success, true);
  assert.equal(gallerySchema.parse(record).media_type, 'image');
  assert.equal(gallerySchema.safeParse({ ...record, image_url: 'javascript:alert(1)' }).success, false);
  assert.equal(gallerySchema.safeParse({ ...record, image_url: '/assets/../secrets.txt' }).success, false);
  assert.equal(gallerySchema.safeParse({ ...record, category: 'motion_color', media_type: 'video', image_url: 'https://cdn.example/video.mp4' }).success, true);
  assert.equal(gallerySchema.safeParse({ ...record, media_type: 'video', image_url: 'https://cdn.example/video.mp4' }).success, false);
  assert.equal(mediaPathSchema.safeParse({ path: `motion/${'a'.repeat(36)}.mp4` }).success, true);
  assert.equal(mediaPathSchema.safeParse({ path: `motion/${'b'.repeat(36)}.webm` }).success, true);
  assert.equal(mediaPathSchema.safeParse({ path: `gallery/${'c'.repeat(36)}.mp4` }).success, false);
});
