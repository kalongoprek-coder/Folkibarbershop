'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveGeneralSettings, removeUnusedMedia } from '@/app/actions/admin';
import ImageUploader from './ImageUploader';
import { ActionMessage, Field, SaveButton, SelectField, TextAreaField } from './AdminControls';

function getStoragePath(value) {
  try {
    const url = new URL(value);
    const marker = '/storage/v1/object/public/folki-media/';
    const index = url.pathname.indexOf(marker);
    return index < 0 ? null : decodeURIComponent(url.pathname.slice(index + marker.length));
  } catch {
    return null;
  }
}

export default function SettingsHeroTab({ settings }) {
  const router = useRouter();
  const [form, setForm] = useState({
    brand_name: settings.brand_name,
    brand_full_name: settings.brand_full_name,
    city_tag: settings.city_tag,
    order_mode: settings.order_mode,
    admin_wa_number: settings.admin_wa_number,
    hero_headline_top: settings.hero_headline_top,
    hero_headline_bottom: settings.hero_headline_bottom,
    hero_description: settings.hero_description,
    hero_sub_tagline: settings.hero_sub_tagline,
    hero_front_image_url: settings.hero_front_image_url,
    hero_inside_image_url: settings.hero_inside_image_url,
    address: settings.address,
    opening_hours: settings.opening_hours,
    location_description: settings.location_description,
    maps_url: settings.maps_url,
    instagram_url: settings.instagram_url,
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan pengaturan dan memperbarui cache publik…');
    setIsError(false);
    let saved = false;
    let cleanupFailed = false;
    try {
      await saveGeneralSettings(form);
      saved = true;
      setStatus('Pengaturan tersimpan. Menghapus media lama yang tidak lagi dipakai…');
      const oldUrls = [
        ['hero_front_image_url', settings.hero_front_image_url],
        ['hero_inside_image_url', settings.hero_inside_image_url],
      ];
      for (const [field, oldUrl] of oldUrls) {
        const oldPath = getStoragePath(oldUrl);
        if (oldPath && oldUrl !== form[field]) await removeUnusedMedia({ path: oldPath });
      }
      setStatus('Tersimpan. Cache halaman publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      if (saved) {
        setStatus(`Pengaturan sudah tersimpan, tetapi pembersihan media lama gagal: ${error instanceof Error ? error.message : 'kesalahan tidak diketahui'}`);
      } else {
        const newPaths = [
          ['hero_front_image_url', settings.hero_front_image_url],
          ['hero_inside_image_url', settings.hero_inside_image_url],
        ].filter(([field, oldUrl]) => oldUrl !== form[field]).map(([field]) => getStoragePath(form[field])).filter(Boolean);
        for (const path of newPaths) {
          try {
            await removeUnusedMedia({ path });
          } catch {
            cleanupFailed = true;
          }
        }
        setStatus(cleanupFailed
          ? 'Simpan gagal; file baru tidak dapat dibersihkan. Periksa file di Storage secara manual.'
          : error instanceof Error ? error.message : 'Pengaturan gagal disimpan.');
      }
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div>
        <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">01 — PENGATURAN & HERO</p>
        <h2 className="mt-2 font-display text-3xl">FIRST IMPRESSION.</h2>
        <p className="mt-2 max-w-[58ch] text-sm leading-6 text-[#57554F]">Perubahan disimpan ke Supabase lalu halaman publik dijadwalkan untuk revalidasi.</p>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="NAMA BRAND" value={form.brand_name} onChange={(value) => set('brand_name', value)} />
        <Field label="NAMA LENGKAP" value={form.brand_full_name} onChange={(value) => set('brand_full_name', value)} />
        <Field label="TAG KOTA / NAV" value={form.city_tag} onChange={(value) => set('city_tag', value)} />
        <SelectField label="MODE ORDER" value={form.order_mode} onChange={(value) => set('order_mode', value)} options={[{ value: 'booking', label: 'Booking — tanggal & jam' }, { value: 'retail', label: 'Retail — jumlah item' }]} />
        <Field label="WHATSAPP ADMIN" value={form.admin_wa_number} onChange={(value) => set('admin_wa_number', value)} help="Format 628xxxxxxxxxx, tanpa spasi." />
        <Field label="HEADLINE BARIS 1" value={form.hero_headline_top} onChange={(value) => set('hero_headline_top', value)} />
        <Field label="HEADLINE BARIS 2" value={form.hero_headline_bottom} onChange={(value) => set('hero_headline_bottom', value)} />
        <Field label="SUB-TAGLINE" value={form.hero_sub_tagline} onChange={(value) => set('hero_sub_tagline', value)} />
        <Field label="ALAMAT" value={form.address} onChange={(value) => set('address', value)} />
        <Field label="JAM BUKA" value={form.opening_hours} onChange={(value) => set('opening_hours', value)} />
        <Field label="LINK MAPS" value={form.maps_url} onChange={(value) => set('maps_url', value)} required={false} />
        <Field label="LINK INSTAGRAM" value={form.instagram_url} onChange={(value) => set('instagram_url', value)} required={false} />
      </div>
      <TextAreaField label="DESKRIPSI HERO" value={form.hero_description} onChange={(value) => set('hero_description', value)} maxLength={300} />
      <TextAreaField label="PETUNJUK LOKASI" value={form.location_description} onChange={(value) => set('location_description', value)} maxLength={500} rows={3} />
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
        <ImageUploader label="HERO / THE FRONT" category="hero" value={form.hero_front_image_url} onUploaded={(value) => set('hero_front_image_url', value)} />
        <ImageUploader label="HERO / INSIDE" category="hero" value={form.hero_inside_image_url} onUploaded={(value) => set('hero_inside_image_url', value)} />
      </div>
      <ActionMessage error={isError}>{status}</ActionMessage>
      <SaveButton busy={busy} />
    </form>
  );
}
