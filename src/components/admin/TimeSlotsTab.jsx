'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteRecord, saveTimeSlot } from '@/app/actions/admin';
import { ActionMessage, Field, RecordRows, SaveButton, ToggleField, ConfirmDialog } from './AdminControls';

const blankSlot = { slot_label: '', is_active: true, sort_order: '0' };

export default function TimeSlotsTab({ timeSlots }) {
  const router = useRouter();
  const [form, setForm] = useState(blankSlot);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function edit(row) {
    setForm({ id: row.id, slot_label: row.slot_label, is_active: row.is_active, sort_order: String(row.sort_order) });
    setStatus('');
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('Menyimpan slot jam…');
    setIsError(false);
    try {
      await saveTimeSlot({ ...form, sort_order: Number(form.sort_order) });
      setForm(blankSlot);
      setStatus('Slot tersimpan. Cache publik telah diminta untuk diperbarui.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Slot gagal disimpan.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteRecord({ table: 'time_slots', id: deleteTarget.id });
      setDeleteTarget(null);
      if (form.id === deleteTarget.id) setForm(blankSlot);
      setStatus('Slot dihapus.');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Slot gagal dihapus.');
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">05 — SLOT JAM</p>
        <h2 className="mt-2 font-display text-3xl">TIME, BY THE BOOK.</h2>
        <p className="mt-2 max-w-[55ch] text-sm leading-6 text-[#57554F]">Slot aktif tersedia untuk dipilih. Konfirmasi jadwal final tetap dilakukan manual lewat WhatsApp.</p>
      </div>
      <form onSubmit={submit} className="space-y-5 border-y border-dashed border-[#141414] py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg">{form.id ? 'EDIT SLOT' : 'TAMBAH SLOT'}</h3>
          {form.id && <button type="button" onClick={() => setForm(blankSlot)} className="min-h-[44px] font-mono text-[10px] underline">BATAL EDIT</button>}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="JAM / WIB" type="time" value={form.slot_label} onChange={(value) => set('slot_label', value)} />
          <Field label="URUTAN" type="number" min="0" value={form.sort_order} onChange={(value) => set('sort_order', value)} />
        </div>
        <ToggleField label="SLOT AKTIF UNTUK BOOKING" checked={form.is_active} onChange={(value) => set('is_active', value)} />
        <ActionMessage error={isError}>{status}</ActionMessage>
        <SaveButton busy={busy} />
      </form>
      <RecordRows
        rows={timeSlots.map((row) => ({ ...row, label: row.slot_label }))}
        title="JADWAL SLOT"
        summary={(row) => <>{row.is_active ? 'Aktif' : 'Nonaktif'} / urutan {row.sort_order}</>}
        onEdit={edit}
        onDelete={setDeleteTarget}
        onCreate={() => { setForm(blankSlot); setStatus(''); }}
      />
      <ConfirmDialog open={Boolean(deleteTarget)} title="Hapus slot?" description={`Slot ${deleteTarget?.slot_label || ''} akan dihapus dari pilihan reservasi.`} busy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />
    </div>
  );
}
