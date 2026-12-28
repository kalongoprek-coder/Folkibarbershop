'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteRecord, removeUnusedMedia, saveGalleryItem } from '@/app/actions/admin';
import ImageUploader from './ImageUploader';
import { ActionMessage, Field, RecordRows, SaveButton, SelectField, TextAreaField, ToggleField, ConfirmDialog } from './AdminControls';

const blankItem = {
  category: 'gallery_bw',
  media_type: 'image',
  image_url: '',
  alt_text: '',
  caption: '',
  sort_order: '0',
  is_active: true,
};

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

export default function GalleryTab({ gallery }) {
  const router = useRouter();
  const [form, setForm] = useState(blankItem);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function edit(row) {
    setForm({
      id: row.id,
      category: row.category,
      media_type: row.media_type || 'image',
      image_url: row.image_url,
      alt_text: row.alt_text,
      caption: row.caption || '',
      sort_order: String(row.sort_order),
      is_active: row.is_active,
    });
    setStatus('');
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan metadata galeri…');
    setIsError(false);
    let saved = false;
    try {
      await saveGalleryItem({ ...form, sort_order: Number(form.sort_order), caption: form.caption || null });
      saved = true;
      const oldPath = getStoragePath(form.id ? gallery.find((item) => item.id === form.id)?.image_url : '');
      if (oldPath && form.image_url !== gallery.find((item) => item.id === form.id)?.image_url) {
        setStatus('Data tersimpan. Menghapus media lama yang tidak dipakai…');
        await removeUnusedMedia({ path: oldPath });
      }
      setStatus('Galeri tersimpan. Cache halaman publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      setStatus(saved
        ? `Galeri sudah tersimpan, tetapi pembersihan foto lama gagal: ${error instanceof Error ? error.message : 'kesalahan tidak diketahui'}`
        : error instanceof Error ? error.message : 'Galeri gagal disimpan.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteRecord({ table: 'gallery_items', id: deleteTarget.id });
      setDeleteTarget(null);
      if (form.id === deleteTarget.id) setForm(blankItem);
      setStatus('Item galeri dihapus beserta file yang tidak lagi direferensikan.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Item galeri gagal dihapus.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">03 — GALERI & IN MOTION</p>
        <h2 className="mt-2 font-display text-3xl">REAL WORK, REAL PEOPLE.</h2>
      </div>
      <form onSubmit={submit} className="space-y-5 border-y border-dashed border-[#141414] py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg">{form.id ? 'EDIT MEDIA' : 'TAMBAH MEDIA'}</h3>
          {form.id && <button type="button" onClick={() => setForm(blankItem)} className="min-h-[44px] font-mono text-[10px] underline">BATAL EDIT</button>}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="KATEGORI"
            value={form.category}
            onChange={(value) => set('category', value)}
            options={[
              { value: 'gallery_bw', label: 'Gallery B&W' },
              { value: 'motion_color', label: 'In Motion' },
              { value: 'space', label: 'Space' },
            ]}
          />
          <Field label="URUTAN" type="number" min="0" value={form.sort_order} onChange={(value) => set('sort_order', value)} />
        </div>
        <ImageUploader
          label={form.category === 'motion_color' ? 'MEDIA IN MOTION' : 'FOTO GALERI'}
          category={form.category}
          value={form.image_url}
          allowVideo={form.category === 'motion_color'}
          onUploaded={(value, mediaType) => setForm((current) => ({ ...current, image_url: value, media_type: mediaType }))}
        />
        <Field label="DESKRIPSI MEDIA" value={form.alt_text} onChange={(value) => set('alt_text', value)} />
        <Field label="CAPTION / OPSIONAL" value={form.caption} onChange={(value) => set('caption', value)} required={false} />
        <ToggleField label="TAMPIL DI WEBSITE" checked={form.is_active} onChange={(value) => set('is_active', value)} />
        <ActionMessage error={isError}>{status}</ActionMessage>
        <SaveButton busy={busy} />
      </form>
      <RecordRows
        rows={gallery.map((row) => ({ ...row, label: row.alt_text }))}
        title="DAFTAR MEDIA"
        summary={(row) => <>{row.category} / {row.media_type === 'video' ? 'VIDEO' : 'FOTO'} / {row.is_active ? 'Aktif' : 'Disembunyikan'} / urutan {row.sort_order}</>}
        onEdit={edit}
        onDelete={setDeleteTarget}
        onCreate={() => { setForm(blankItem); setStatus(''); }}
      />
      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus media?" description={`“${deleteTarget?.alt_text || ''}” akan dihapus. File Storage akan dibersihkan jika tidak lagi dipakai.`} busy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />
    </div>
  );
}
