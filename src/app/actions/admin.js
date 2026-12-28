'use server';

import { revalidatePath, updateTag } from 'next/cache';
import {
  deleteRecordSchema,
  gallerySchema,
  generalSettingsSchema,
  mediaPathSchema,
  reviewSettingsSchema,
  serviceSchema,
  testimonialSchema,
  timeSlotSchema,
} from '@/lib/schemas';
import { requireAdmin } from '@/lib/supabase/admin';

function parseInput(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(' '));
  }
  return result.data;
}

function throwOnError(error, operation) {
  if (error) throw new Error(`${operation}: ${error.message}`);
}

function refreshPublicContent() {
  updateTag('folki-public-content');
  revalidatePath('/');
}

function storagePathFromUrl(value) {
  try {
    const url = new URL(value);
    const marker = '/storage/v1/object/public/folki-media/';
    const index = url.pathname.indexOf(marker);
    return index < 0 ? null : decodeURIComponent(url.pathname.slice(index + marker.length));
  } catch {
    return null;
  }
}

async function removeIfUnreferenced(supabase, path) {
  const { data: settings, error: settingsError } = await supabase
    .from('site_settings')
    .select('hero_front_image_url,hero_inside_image_url')
    .eq('id', 1)
    .single();
  throwOnError(settingsError, 'Gagal memeriksa referensi media');
  const { data: gallery, error: galleryError } = await supabase
    .from('gallery_items')
    .select('image_url');
  throwOnError(galleryError, 'Gagal memeriksa referensi galeri');

  const referenced = [
    settings.hero_front_image_url,
    settings.hero_inside_image_url,
    ...gallery.map((item) => item.image_url),
  ].some((url) => storagePathFromUrl(url) === path);
  if (referenced) return false;

  const { error } = await supabase.storage.from('folki-media').remove([path]);
  throwOnError(error, 'Gagal menghapus media lama');
  return true;
}

export async function saveGeneralSettings(input) {
  const payload = parseInput(generalSettingsSchema, input);
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('site_settings').update(payload).eq('id', 1).select('id').single();
  throwOnError(error, 'Gagal menyimpan pengaturan umum');
  refreshPublicContent();
  return { ok: true };
}

export async function saveReviewSettings(input) {
  const payload = parseInput(reviewSettingsSchema, input);
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('site_settings').update(payload).eq('id', 1).select('id').single();
  throwOnError(error, 'Gagal menyimpan pengaturan ulasan');
  refreshPublicContent();
  return { ok: true };
}

export async function saveService(input) {
  const payload = parseInput(serviceSchema, input);
  const { supabase } = await requireAdmin();
  const { id, ...record } = payload;
  if (id) record.id = id;
  const { error } = await supabase.from('services').upsert(record).select('id').single();
  throwOnError(error, 'Gagal menyimpan layanan');
  refreshPublicContent();
  return { ok: true };
}

export async function saveGalleryItem(input) {
  const payload = parseInput(gallerySchema, input);
  const { supabase } = await requireAdmin();
  const { id, ...record } = payload;
  if (id) record.id = id;
  const { error } = await supabase.from('gallery_items').upsert(record).select('id').single();
  throwOnError(error, 'Gagal menyimpan item galeri');
  refreshPublicContent();
  return { ok: true };
}

export async function saveTestimonial(input) {
  const payload = parseInput(testimonialSchema, input);
  const { supabase } = await requireAdmin();
  const { id, ...record } = payload;
  if (id) record.id = id;
  const { error } = await supabase.from('testimonials').upsert(record).select('id').single();
  throwOnError(error, 'Gagal menyimpan testimoni');
  refreshPublicContent();
  return { ok: true };
}

export async function saveTimeSlot(input) {
  const payload = parseInput(timeSlotSchema, input);
  const { supabase } = await requireAdmin();
  const { id, ...record } = payload;
  if (id) record.id = id;
  const { error } = await supabase.from('time_slots').upsert(record).select('id').single();
  throwOnError(error, 'Gagal menyimpan slot waktu');
  refreshPublicContent();
  return { ok: true };
}

export async function deleteRecord(input) {
  const payload = parseInput(deleteRecordSchema, input);
  const { supabase } = await requireAdmin();
  let oldImageUrl = null;
  if (payload.table === 'gallery_items') {
    const { data, error } = await supabase
      .from('gallery_items')
      .select('image_url')
      .eq('id', payload.id)
      .maybeSingle();
    throwOnError(error, 'Gagal membaca media galeri');
    oldImageUrl = data?.image_url || null;
  }
  const { data: deleted, error } = await supabase.from(payload.table).delete().eq('id', payload.id).select('id').maybeSingle();
  throwOnError(error, 'Gagal menghapus data');
  if (!deleted) throw new Error('Data yang akan dihapus tidak ditemukan.');
  refreshPublicContent();
  const oldPath = oldImageUrl && storagePathFromUrl(oldImageUrl);
  if (oldPath) await removeIfUnreferenced(supabase, oldPath);
  return { ok: true };
}

export async function removeUnusedMedia(input) {
  const { path } = parseInput(mediaPathSchema, input);
  const { supabase } = await requireAdmin();
  const removed = await removeIfUnreferenced(supabase, path);
  if (removed) refreshPublicContent();
  return { ok: true, removed };
}
