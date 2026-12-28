'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteRecord, saveReviewSettings, saveTestimonial } from '@/app/actions/admin';
import { ActionMessage, Field, RecordRows, SaveButton, TextAreaField, ToggleField, ConfirmDialog } from './AdminControls';

const blankReview = {
  author_name: '',
  rating: '5',
  quote: '',
  is_featured: true,
  sort_order: '0',
  is_active: true,
};

export default function TestimonialsTab({ settings, testimonials }) {
  const router = useRouter();
  const [metrics, setMetrics] = useState({
    rating_average: String(settings.rating_average),
    rating_count: String(settings.rating_count),
    rating_period_label: settings.rating_period_label,
    google_reviews_url: settings.google_reviews_url,
  });
  const [form, setForm] = useState(blankReview);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const setMetricsField = (key, value) => setMetrics((current) => ({ ...current, [key]: value }));
  const setFormField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function edit(row) {
    setForm({
      id: row.id,
      author_name: row.author_name,
      rating: String(row.rating),
      quote: row.quote,
      is_featured: row.is_featured,
      sort_order: String(row.sort_order),
      is_active: row.is_active,
    });
    setStatus('');
  }

  async function saveMetrics(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan skor ulasan…');
    setIsError(false);
    try {
      await saveReviewSettings(metrics);
      setStatus('Skor ulasan tersimpan. Cache publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Skor ulasan gagal disimpan.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function saveReview(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan testimoni…');
    setIsError(false);
    try {
      await saveTestimonial({ ...form, rating: Number(form.rating), sort_order: Number(form.sort_order) });
      setForm(blankReview);
      setStatus('Testimoni tersimpan. Cache publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Testimoni gagal disimpan.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteRecord({ table: 'testimonials', id: deleteTarget.id });
      setDeleteTarget(null);
      if (form.id === deleteTarget.id) setForm(blankReview);
      setStatus('Testimoni dihapus.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Testimoni gagal dihapus.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">04 — TESTIMONI & GOOGLE REVIEW</p>
        <h2 className="mt-2 font-display text-3xl">LET THEM SPEAK.</h2>
      </div>
      <form onSubmit={saveMetrics} className="space-y-5 border-y border-dashed border-[#141414] py-5">
        <h3 className="font-display text-lg">RATING GOOGLE</h3>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="RATING RATA-RATA" type="number" min="0" max="5" step="0.1" value={metrics.rating_average} onChange={(value) => setMetricsField('rating_average', value)} />
          <Field label="JUMLAH ULASAN" type="number" min="0" value={metrics.rating_count} onChange={(value) => setMetricsField('rating_count', value)} />
          <Field label="LABEL PERIODE" value={metrics.rating_period_label} onChange={(value) => setMetricsField('rating_period_label', value)} />
          <Field label="LINK GOOGLE REVIEW" value={metrics.google_reviews_url} onChange={(value) => setMetricsField('google_reviews_url', value)} required={false} />
        </div>
        <ActionMessage error={isError}>{status}</ActionMessage>
        <SaveButton busy={busy} />
      </form>
      <form onSubmit={saveReview} className="space-y-5 border-b border-dashed border-[#141414] pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg">{form.id ? 'EDIT TESTIMONI' : 'TAMBAH TESTIMONI'}</h3>
          {form.id && <button type="button" onClick={() => setForm(blankReview)} className="min-h-[44px] font-mono text-[10px] underline">BATAL EDIT</button>}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="NAMA" value={form.author_name} onChange={(value) => setFormField('author_name', value)} />
          <Field label="RATING 1–5" type="number" min="1" max="5" value={form.rating} onChange={(value) => setFormField('rating', value)} />
          <Field label="URUTAN" type="number" min="0" value={form.sort_order} onChange={(value) => setFormField('sort_order', value)} />
        </div>
        <TextAreaField label="KUTIPAN" value={form.quote} onChange={(value) => setFormField('quote', value)} maxLength={1000} rows={4} />
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleField label="FEATURED DI HALAMAN UTAMA" checked={form.is_featured} onChange={(value) => setFormField('is_featured', value)} />
          <ToggleField label="AKTIF / TAMPIL" checked={form.is_active} onChange={(value) => setFormField('is_active', value)} />
        </div>
        <ActionMessage error={isError}>{status}</ActionMessage>
        <SaveButton busy={busy} />
      </form>
      <RecordRows
        rows={testimonials.map((row) => ({ ...row, label: row.author_name }))}
        title="DAFTAR TESTIMONI"
        summary={(row) => <>{row.rating} / 5 — {row.is_featured ? 'Featured' : 'Tidak featured'} / {row.is_active ? 'Aktif' : 'Disembunyikan'}<br />{row.quote}</>}
        onEdit={edit}
        onDelete={setDeleteTarget}
        onCreate={() => { setForm(blankReview); setStatus(''); }}
      />
      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus testimoni?" description={`Ulasan dari “${deleteTarget?.author_name || ''}” akan dihapus dari panel dan halaman publik.`} busy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />
    </div>
  );
}
