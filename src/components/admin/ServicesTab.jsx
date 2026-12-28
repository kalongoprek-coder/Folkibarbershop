'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteRecord, saveService } from '@/app/actions/admin';
import { ActionMessage, Field, RecordRows, SaveButton, TextAreaField, ToggleField, ConfirmDialog } from './AdminControls';

const blankService = {
  service_type: 'service',
  name: '',
  description: '',
  includesText: '',
  price: '0',
  original_price: '',
  price_note: '',
  is_promo: false,
  promo_badge: '',
  is_available: true,
  sort_order: '0',
};

export default function ServicesTab({ services }) {
  const router = useRouter();
  const [form, setForm] = useState(blankService);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function edit(row) {
    setForm({
      id: row.id,
      service_type: row.service_type || 'service',
      name: row.name,
      description: row.description,
      includesText: row.includes.join(', '),
      price: String(row.price),
      original_price: row.original_price === null ? '' : String(row.original_price),
      price_note: row.price_note || '',
      is_promo: row.is_promo,
      promo_badge: row.promo_badge || '',
      is_available: row.is_available,
      sort_order: String(row.sort_order),
    });
    setStatus('');
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan layanan…');
    setIsError(false);
    try {
      await saveService({
        ...form,
        includes: form.includesText.split(',').map((item) => item.trim()).filter(Boolean),
        original_price: form.original_price || null,
        sort_order: Number(form.sort_order),
      });
      setForm(blankService);
      setStatus('Layanan tersimpan. Cache publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Layanan gagal disimpan.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteRecord({ table: 'services', id: deleteTarget.id });
      setStatus('Layanan dihapus.');
      setDeleteTarget(null);
      if (form.id === deleteTarget.id) setForm(blankService);
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Layanan gagal dihapus.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">02 — POTONGAN & PAKET</p>
        <h2 className="mt-2 font-display text-3xl">MENU, NO SURPRISES.</h2>
      </div>
      <form onSubmit={submit} className="space-y-5 border-y border-dashed border-[#141414] py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg">{form.id ? 'EDIT LAYANAN' : 'TAMBAH LAYANAN'}</h3>
          {form.id && <button type="button" onClick={() => setForm(blankService)} className="min-h-[44px] font-mono text-[10px] underline">BATAL EDIT</button>}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0">
            <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">JENIS MENU</span>
            <select className="form-control" value={form.service_type} onChange={(event) => set('service_type', event.target.value)}>
              <option value="service">Potongan / layanan</option>
              <option value="package">Paket potongan</option>
            </select>
          </label>
          <Field label="NAMA LAYANAN" value={form.name} onChange={(value) => set('name', value)} />
          <Field label="HARGA / RP" type="number" min="0" value={form.price} onChange={(value) => set('price', value)} />
          <Field label="HARGA NORMAL / OPSIONAL" type="number" min="0" required={false} value={form.original_price} onChange={(value) => set('original_price', value)} />
          <Field label="CATATAN HARGA" value={form.price_note} onChange={(value) => set('price_note', value)} required={false} help="Contoh: START FROM." />
          <Field label="BADGE PROMO" value={form.promo_badge} onChange={(value) => set('promo_badge', value)} required={false} />
          <Field label="URUTAN" type="number" min="0" value={form.sort_order} onChange={(value) => set('sort_order', value)} />
        </div>
        <TextAreaField label="DESKRIPSI" value={form.description} onChange={(value) => set('description', value)} maxLength={400} rows={3} />
        <Field label="TERMASUK / PISAHKAN DENGAN KOMA" value={form.includesText} onChange={(value) => set('includesText', value)} help="Contoh: Hair cut, Hair wash, Styling." />
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleField label="PROMO AKTIF" checked={form.is_promo} onChange={(value) => set('is_promo', value)} />
          <ToggleField label="TERSEDIA UNTUK PUBLIK" checked={form.is_available} onChange={(value) => set('is_available', value)} />
        </div>
        <ActionMessage error={isError}>{status}</ActionMessage>
        <SaveButton busy={busy} />
      </form>
      <RecordRows
        rows={services.map((row) => ({ ...row, label: row.name }))}
        title="DAFTAR POTONGAN & PAKET"
        summary={(row) => <>{row.service_type === 'package' ? 'PAKET' : 'LAYANAN'} / {row.is_available ? 'Tersedia' : 'Disembunyikan'} / <span className="tabular-nums">Rp {Number(row.price).toLocaleString('id-ID')}</span>{row.is_promo && row.original_price > row.price ? ` / PROMO ${row.promo_badge || ''}` : ''}</>}
        onEdit={edit}
        onDelete={setDeleteTarget}
        onCreate={() => { setForm(blankService); setStatus(''); }}
      />
      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus layanan?" description={`Layanan “${deleteTarget?.name || ''}” akan dihapus dari menu publik.`} busy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />
    </div>
  );
}
