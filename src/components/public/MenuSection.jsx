'use client';

import { usePublicOrder } from './PublicShell';
import ScrollReveal from './ScrollReveal';
import { formatRupiah } from '@/lib/whatsapp';

function ServiceRow({ service, selected, onToggle }) {
  const isPromo = service.isPromo && service.originalPrice > service.price;
  return (
    <article className="grid min-w-0 grid-cols-1 gap-4 border-b border-dashed border-[#141414] py-6 md:grid-cols-12 md:items-start md:gap-6 md:py-7">
      <div className="min-w-0 md:col-span-4">
        <h3 className="break-words font-display text-xl leading-tight sm:text-2xl">{service.name}</h3>
        {isPromo && <span className="mt-3 inline-flex min-h-6 items-center bg-[#D63324] px-2 font-mono text-[10px] tracking-[0.08em] text-white">{service.promoBadge || 'PROMO'}</span>}
      </div>
      <div className="min-w-0 md:col-span-5">
        <p className="max-w-[55ch] text-sm leading-6 text-[#57554F]">{service.description}</p>
        {service.includes.length > 0 && (
          <>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.08em]">Termasuk:</p>
            <ul className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs text-[#57554F]">
              {service.includes.map((included) => <li key={included}>{included}</li>)}
            </ul>
          </>
        )}
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 md:col-span-3 md:flex-col md:items-end md:justify-start">
        <div className="text-right">
          {isPromo && <p className="tabular-nums text-xs text-[#57554F] line-through">{formatRupiah(service.originalPrice)}</p>}
          {service.priceNote && <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">{service.priceNote}</p>}
          <p className="tabular-nums font-display text-xl">{formatRupiah(service.price)}</p>
        </div>
        <button type="button" onClick={() => onToggle(service)} className={selected ? 'btn-outline w-full md:w-auto' : 'btn-primary w-full md:w-auto'} aria-pressed={selected}>
          {selected ? 'TERPILIH ✓' : '+ PILIH'}
        </button>
      </div>
    </article>
  );
}

export default function MenuSection({ services }) {
  const { selection, setSelection, openOrder } = usePublicOrder();

  function toggle(service) {
    const alreadySelected = Boolean(selection[service.id]);
    setSelection((current) => {
      const next = { ...current };
      if (next[service.id]) delete next[service.id];
      else next[service.id] = 1;
      return next;
    });
    if (!alreadySelected) openOrder();
  }

  const available = services.filter((service) => service.isAvailable);
  const renderRows = available.map((service) => (
    <ServiceRow key={service.id} service={service} selected={Boolean(selection[service.id])} onToggle={toggle} />
  ));

  return (
    <section id="menu" className="section-anchor bg-[#EFECE5] py-16 md:py-20 lg:py-28">
      <ScrollReveal className="container-folki">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#57554F]">02 — THE MENU</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(2.5rem,8vw,6.5rem)] leading-[0.94] tracking-[-0.04em]">PICK YOUR CUT.</h2>
          <p className="max-w-[48ch] text-sm leading-6 text-[#57554F]">Pilih layanan sesuai kebutuhan kamu.</p>
        </div>
        <div className="mt-10 border-t border-dashed border-[#141414]">
          {available.length > 0 && (
            <>
              <h3 className="border-b border-dashed border-[#141414] py-4 font-mono text-[11px] tracking-[0.1em] text-[#57554F]">POTONGAN, LAYANAN & PAKET</h3>
              {renderRows}
            </>
          )}
          {available.length === 0 && (
            <p className="border-b border-dashed border-[#141414] py-8 text-sm text-[#57554F]">Menu sedang diperbarui. Silakan hubungi FÓLKI melalui WhatsApp.</p>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}
