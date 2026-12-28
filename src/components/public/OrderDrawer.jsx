'use client';

import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createReservationSchema } from '@/lib/schemas';
import {
  buildOrderMessage,
  buildWhatsappUrl,
  formatRupiah,
  generateOrderCode,
  getWibDateKey,
  normalizeWhatsapp,
} from '@/lib/whatsapp';

function getDateBounds() {
  const today = getWibDateKey();
  const future = new Date(`${today}T00:00:00Z`);
  future.setUTCDate(future.getUTCDate() + 30);
  return { today, max: future.toISOString().slice(0, 10) };
}

export default function OrderDrawer({ data, open, onClose, selection, setSelection, onWhatsappHandoff }) {
  const { settings, services, timeSlots } = data;
  const [form, setForm] = useState({ full_name: '', whatsapp: '', date: '', time_slot_id: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [copyState, setCopyState] = useState('idle');
  const [busy, setBusy] = useState(false);
  const selected = useMemo(
    () => services.filter((service) => selection[service.id]).map((service) => ({
      service,
      quantity: settings.orderMode === 'retail' ? selection[service.id] : 1,
      subtotal: service.price * (settings.orderMode === 'retail' ? selection[service.id] : 1),
      isPromo: service.isPromo && service.originalPrice > service.price,
    })),
    [services, selection, settings.orderMode],
  );
  const total = selected.reduce((sum, item) => sum + item.subtotal, 0);
  const bounds = getDateBounds();

  useEffect(() => {
    if (!open) return undefined;
    document.body.classList.add('drawer-scroll-lock');
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('drawer-scroll-lock');
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
    setPreview(null);
  }

  function changeQuantity(serviceId, delta) {
    setSelection((current) => {
      const quantity = (current[serviceId] || 0) + delta;
      const next = { ...current };
      if (quantity <= 0) delete next[serviceId];
      else next[serviceId] = Math.min(20, quantity);
      return next;
    });
    setPreview(null);
  }

  function addService(serviceId) {
    setSelection((current) => ({ ...current, [serviceId]: 1 }));
    setPreview(null);
  }

  function validateAndPreview(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const schema = createReservationSchema({
        minDate: bounds.today,
        maxDate: bounds.max,
        availableSlots: timeSlots.filter((slot) => slot.isActive).map((slot) => slot.id),
        availableServiceIds: services.filter((service) => service.isAvailable).map((service) => service.id),
        mode: settings.orderMode,
      });
      const parsed = schema.safeParse({
        ...form,
        items: selected.map(({ service, quantity }) => ({ service_id: service.id, quantity })),
      });
      if (!parsed.success) {
        const nextErrors = {};
        parsed.error.issues.forEach((issue) => {
          const field = issue.path[0] || 'items';
          nextErrors[field] = issue.message;
        });
        setErrors(nextErrors);
        return;
      }

      const normalizedPhone = normalizeWhatsapp(parsed.data.whatsapp);
      let selectedSlot;
      if (settings.orderMode === 'booking') {
        selectedSlot = timeSlots.find((slot) => slot.id === parsed.data.time_slot_id && slot.isActive);
      }

      const code = generateOrderCode();
      const message = buildOrderMessage({
        code,
        fullName: parsed.data.full_name,
        whatsapp: normalizedPhone,
        date: parsed.data.date,
        timeSlot: selectedSlot?.label,
        items: selected.map(({ service, quantity, subtotal, isPromo }) => ({
          name: service.name,
          quantity,
          subtotal,
          isPromo,
        })),
        total,
        notes: parsed.data.notes,
        mode: settings.orderMode,
      });
      setPreview({ code, message, url: buildWhatsappUrl(settings.adminWhatsapp, message) });
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Pesan WhatsApp gagal disiapkan.' });
    } finally {
      setBusy(false);
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(preview.message);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
    }
  }

  function sendToWhatsapp() {
    window.open(preview.url, '_blank', 'noopener,noreferrer');
    onWhatsappHandoff();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#141414]/70 md:justify-end" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-title"
        className="flex max-h-[92dvh] w-full max-w-[460px] flex-col border border-[#141414] bg-[#EFECE5] text-[#141414] md:h-full md:max-h-none"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-dashed border-[#141414] px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">FÓLKI / RESERVASI</p>
            <h2 id="order-title" className="mt-1 font-display text-xl">PILIH JADWALMU.</h2>
          </div>
          <button type="button" onClick={onClose} className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-[#141414]" aria-label="Tutup formulir">
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="space-y-4">
            {selected.map(({ service, quantity, subtotal, isPromo }) => (
              <div key={service.id} className="flex min-w-0 items-start justify-between gap-3 border-b border-dashed border-[#141414]/50 pb-3">
                <div className="min-w-0">
                  <p className="break-words font-display text-sm">{service.name}</p>
                  {isPromo && <p className="mt-1 font-mono text-[9px] text-[#D63324]">{service.promoBadge || 'PROMO'}</p>}
                  <p className="tabular-nums mt-1 text-xs">{formatRupiah(subtotal)}</p>
                </div>
                {settings.orderMode === 'retail' ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" onClick={() => changeQuantity(service.id, -1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#141414]" aria-label={`Kurangi ${service.name}`}><Minus size={16} strokeWidth={1.5} /></button>
                    <span className="tabular-nums min-w-8 text-center font-mono text-sm">{quantity}</span>
                    <button type="button" onClick={() => changeQuantity(service.id, 1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#141414]" aria-label={`Tambah ${service.name}`}><Plus size={16} strokeWidth={1.5} /></button>
                  </div>
                ) : (
                  <button type="button" onClick={() => changeQuantity(service.id, -1)} className="min-h-[44px] shrink-0 px-2 font-mono text-[10px] underline">HAPUS</button>
                )}
              </div>
            ))}
            {selected.length === 0 && <p className="border-y border-dashed border-[#141414] py-5 text-sm text-[#57554F]">Belum ada layanan dipilih. Pilih layanan dari menu terlebih dahulu.</p>}
          </div>

          {!preview ? (
            <>
              {services.some((service) => service.isAvailable && !selection[service.id]) && (
                <fieldset className="mt-6 border-t border-dashed border-[#141414] pt-4">
                  <legend className="font-mono text-[10px] tracking-[0.08em]">TAMBAH / UBAH PILIHAN</legend>
                  <div className="mt-2 space-y-2">
                    {services.filter((service) => service.isAvailable && !selection[service.id]).map((service) => (
                      <div key={service.id} className="flex min-w-0 items-center justify-between gap-3 border-b border-dashed border-[#141414]/40 py-2">
                        <div className="min-w-0">
                          <p className="break-words font-display text-xs">{service.name}</p>
                          <p className="tabular-nums mt-1 text-[11px]">{formatRupiah(service.price)}</p>
                        </div>
                        <button type="button" onClick={() => addService(service.id)} className="btn-outline min-h-[44px] shrink-0 px-3 text-[10px]">+ TAMBAH</button>
                      </div>
                    ))}
                  </div>
                </fieldset>
              )}
              <form id="order-form" onSubmit={validateAndPreview} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">NAMA LENGKAP</span>
                <input className="form-control" autoComplete="name" value={form.full_name} onChange={(event) => updateField('full_name', event.target.value)} maxLength={50} required />
                {errors.full_name && <span className="mt-1 block text-xs text-[#D63324]">{errors.full_name}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">NO. WHATSAPP</span>
                <input className="form-control tabular-nums" inputMode="tel" autoComplete="tel" placeholder="08xx atau 628xx" value={form.whatsapp} onChange={(event) => updateField('whatsapp', event.target.value)} maxLength={14} required />
                {errors.whatsapp && <span className="mt-1 block text-xs text-[#D63324]">{errors.whatsapp}</span>}
              </label>

              {settings.orderMode === 'booking' && (
                <>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">TANGGAL / WIB</span>
                    <input type="date" className="form-control tabular-nums" value={form.date} min={bounds.today} max={bounds.max} onChange={(event) => updateField('date', event.target.value)} required />
                    {errors.date && <span className="mt-1 block text-xs text-[#D63324]">{errors.date}</span>}
                  </label>
                  <fieldset>
                    <legend className="mb-2 font-mono text-[10px] tracking-[0.08em]">PILIH JAM / WIB</legend>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {timeSlots.map((slot) => (
                        <button key={slot.id} type="button" onClick={() => updateField('time_slot_id', slot.id)} aria-pressed={form.time_slot_id === slot.id} className={`min-h-[44px] border border-[#141414] px-2 font-mono text-xs tabular-nums ${form.time_slot_id === slot.id ? 'bg-[#D2F832]' : ''}`}>
                          {slot.label}
                        </button>
                      ))}
                    </div>
                    {errors.time_slot_id && <span className="mt-1 block text-xs text-[#D63324]">{errors.time_slot_id}</span>}
                  </fieldset>
                </>
              )}

              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">CATATAN / OPSIONAL</span>
                <textarea className="form-control min-h-24 resize-y" value={form.notes} onChange={(event) => updateField('notes', event.target.value.slice(0, 200))} maxLength={200} />
                <span className="mt-1 block text-right font-mono text-[10px] tabular-nums text-[#57554F]">{form.notes.length}/200</span>
                {errors.notes && <span className="block text-xs text-[#D63324]">{errors.notes}</span>}
              </label>
              {errors.items && <p className="text-xs text-[#D63324]">{errors.items}</p>}
              {errors.form && <p className="text-xs text-[#D63324]">{errors.form}</p>}
              </form>
            </>
          ) : (
            <div className="mt-6">
              <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">PRATINJAU PESAN / {preview.code}</p>
              <pre className="mt-3 max-h-[38vh] overflow-auto whitespace-pre-wrap break-words border border-dashed border-[#141414] p-3 font-sans text-xs leading-5">{preview.message}</pre>
              {copyState === 'failed' && <p className="mt-2 text-xs text-[#D63324]">Clipboard tidak tersedia. Salin teks pratinjau secara manual.</p>}
            </div>
          )}
        </div>

        <footer className="shrink-0 border-t border-dashed border-[#141414] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] tracking-[0.08em]">ESTIMASI TOTAL</span>
            <span className="tabular-nums font-display text-lg">{formatRupiah(total)}</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-[#57554F]">Tidak ada pembayaran di website. Pembayaran dilakukan di tempat setelah jadwal dikonfirmasi via WhatsApp.</p>
          {!preview ? (
            <button type="submit" form="order-form" disabled={busy || selected.length === 0} className="btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50">
              LANJUT KE KONFIRMASI ↗
            </button>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button type="button" onClick={sendToWhatsapp} className="btn-primary w-full">KIRIM VIA WHATSAPP ↗</button>
              <button type="button" onClick={copyMessage} className="btn-outline w-full">{copyState === 'copied' ? 'TERSALIN ✓' : 'SALIN PESAN'}</button>
              <button type="button" onClick={() => setPreview(null)} className="min-h-[44px] font-mono text-[10px] underline sm:col-span-2">UBAH DETAIL PESAN</button>
            </div>
          )}
        </footer>
      </section>
    </div>
  );
}
