import { ArrowUpRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import { ScissorsMark } from '@/components/ui/ScissorsMark';
import HaircutSlideshow from './HaircutSlideshow';
import MotionVideo from './MotionVideo';
import ScrollReveal from './ScrollReveal';
import TestimonialsSlideshow from './TestimonialsSlideshow';

const container = 'container-folki';

function isConfiguredLink(value) {
  return Boolean(value && !value.includes('PLACEHOLDER'));
}

function googleReviewsHref(settings) {
  if (isConfiguredLink(settings.googleReviewsUrl)) return settings.googleReviewsUrl;
  const query = [settings.brandFullName || settings.brandName, settings.address]
    .filter((value) => value && !value.includes('PLACEHOLDER'))
    .join(' ') || 'FÓLKI Barbershop Bekasi';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function SectionHeading({ kicker, title, description, light = false }) {
  return (
    <>
      <p className={`font-mono text-[11px] tracking-[0.08em] ${light ? 'text-[#B8B5AD]' : 'text-[#57554F]'}`}>{kicker}</p>
      <h2 className="mt-4 font-display text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.94] tracking-[-0.04em]">{title}</h2>
      {description && <p className={`mt-4 max-w-[52ch] text-sm leading-6 ${light ? 'text-[#B8B5AD]' : 'text-[#57554F]'}`}>{description}</p>}
    </>
  );
}

export function GalleryBW({ gallery }) {
  const images = gallery.filter((item) => item.category === 'gallery_bw');
  return (
    <section id="gallery" className="section-anchor grain bg-[#181818] py-16 text-[#EFECE5] md:py-20 lg:py-28">
      <ScrollReveal className={container}>
        <SectionHeading kicker="01 — FROM THE CHAIR / CUT CULTURE." title="YOUR HAIR. YOUR RULES." description="Real cuts. Real people. A little look into the Folki experience." light />
        {images.length > 0
          ? <HaircutSlideshow images={images} />
          : <p className="mt-9 py-8 font-mono text-xs text-[#B8B5AD]">FOTO GALERI AKAN SEGERA HADIR.</p>}
      </ScrollReveal>
    </section>
  );
}

export function MotionGrid({ gallery, instagramUrl }) {
  const images = gallery.filter((item) => item.category === 'motion_color');
  return (
    <section className="grain bg-[#181818] pb-16 text-[#EFECE5] md:pb-20 lg:pb-28">
      <ScrollReveal className={container}>
        <div className="flex flex-wrap items-end justify-between gap-5 border-t border-dashed border-[#EFECE5]/50 pt-8">
          <div className="min-w-0">
            <p className="font-mono text-[11px] tracking-[0.08em] text-[#B8B5AD]">FIELD NOTES / 01 — IN MOTION</p>
            <h2 className="mt-4 font-display text-[clamp(2.3rem,7vw,5.5rem)] leading-[0.94] tracking-[-0.04em] text-[#D2F832]">THE CUT. IN MOTION.</h2>
            <p className="mt-4 max-w-[52ch] text-sm leading-6 text-[#B8B5AD]">Detail fade, tekstur, dan hasil akhir dari berbagai sudut.</p>
          </div>
          {isConfiguredLink(instagramUrl) && <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline shrink-0">MORE ON INSTAGRAM <ArrowUpRight size={16} strokeWidth={1.5} /></a>}
        </div>
        <div className="mt-8 grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {images.map((item) => (
            <figure key={item.id} className="min-w-0">
              <div className="gallery-image-frame aspect-[4/5] overflow-hidden border border-[#EFECE5]/30">
                {item.mediaType === 'video'
                  ? <MotionVideo src={item.imageUrl} alt={item.altText} />
                  : <Image src={item.imageUrl} alt={item.altText} width={640} height={860} unoptimized loading="lazy" className="h-full w-full object-cover object-top" />}
              </div>
              {item.caption && <figcaption className="mt-2 break-words font-mono text-[10px] text-[#B8B5AD]">{item.caption}</figcaption>}
            </figure>
          ))}
          {images.length === 0 && <p className="col-span-full py-8 font-mono text-xs text-[#B8B5AD]">IN MOTION — FOTO AKAN SEGERA HADIR.</p>}
        </div>
      </ScrollReveal>
    </section>
  );
}

export function Testimonials({ settings, testimonials }) {
  return (
    <section id="review" className="section-anchor grain bg-[#181818] py-16 text-[#EFECE5] md:py-20 lg:py-28">
      <ScrollReveal className={container}>
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <SectionHeading kicker="03 — GOOGLE REVIEW" title="KATA MEREKA." light />
            <a href={googleReviewsHref(settings)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-6">ULASAN FÓLKI DI GOOGLE ↗</a>
          </div>
          <div className="flex min-w-0 items-end gap-4">
            <p className="tabular-nums font-display text-6xl leading-none text-[#D2F832]">{settings.ratingAverage.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</p>
            <div className="pb-1">
              <div className="flex gap-0.5 text-[#D2F832]" aria-label={`${settings.ratingAverage} dari 5 bintang`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <svg key={index} viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
                    <path d="m10 1.5 2.45 5.2 5.7.7-4.2 3.9 1.1 5.65L10 14.1l-5.05 2.85 1.1-5.65-4.2-3.9 5.7-.7L10 1.5Z" fill="currentColor" />
                  </svg>
                ))}
              </div>
              <p className="mt-1 font-mono text-[10px] text-[#B8B5AD]">{settings.ratingCount} ULASAN DI GOOGLE</p>
              <p className="mt-1 font-mono text-[10px] text-[#B8B5AD]">{settings.ratingPeriodLabel}</p>
            </div>
          </div>
        </div>
        {testimonials.length > 0 && <TestimonialsSlideshow testimonials={testimonials} />}
        {testimonials.length === 0 && (
          <div className="mt-10 border-y border-dashed border-[#EFECE5]/40 py-6">
            <p className="font-mono text-xs text-[#B8B5AD]">ULASAN AKAN SEGERA HADIR.</p>
          </div>
        )}
      </ScrollReveal>
    </section>
  );
}

export function SpaceSection({ gallery }) {
  const images = gallery.filter((item) => item.category === 'space');
  if (images.length === 0) return null;
  return (
    <section id="space" className="section-anchor bg-[#EFECE5] py-16 md:py-20">
      <ScrollReveal className={container}>
        <SectionHeading kicker="THE SPACE" title="A SEAT AT FÓLKI." description="Ruang untuk duduk, ngobrol, dan menentukan potongan berikutnya." />
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {images.map((item) => (
            <figure key={item.id} className="min-w-0">
              <div className="gallery-image-frame aspect-[4/5] overflow-hidden border border-[#141414]">
                <Image src={item.imageUrl} alt={item.altText} width={640} height={860} unoptimized loading="lazy" className="h-full w-full object-cover" />
              </div>
            </figure>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

export function LocationFooter({ settings }) {
  return (
    <>
      <section id="location" className="section-anchor bg-[#EFECE5] py-16 md:py-20 lg:py-28">
        <ScrollReveal className={`${container} grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="min-w-0 lg:col-span-7">
            <SectionHeading kicker="04 — YOUR LOCAL SPOT" title="SEE YOU IN BEKASI." description={settings.locationDescription} />
            <div className="mt-7 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
              {isConfiguredLink(settings.mapsUrl)
                ? <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">GET DIRECTIONS ↗</a>
                : <span aria-disabled="true" className="btn-primary w-full opacity-60 sm:w-auto">GET DIRECTIONS / BELUM DIATUR</span>}
              {isConfiguredLink(settings.instagramUrl) && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline w-full sm:w-auto">INSTAGRAM ↗</a>}
              {settings.adminWhatsapp === '6280000000000'
                ? <span aria-disabled="true" className="btn-outline w-full text-[#57554F] sm:w-auto">WHATSAPP / BELUM DIATUR</span>
                : <a href={`https://wa.me/${settings.adminWhatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-outline w-full sm:w-auto">WHATSAPP ↗</a>}
            </div>
          </div>
          <div className="min-w-0 border-t border-dashed border-[#141414] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="flex items-start gap-2 font-display text-xl leading-snug"><MapPin size={20} strokeWidth={1.5} className="mt-1 shrink-0" />{settings.address}</p>
            <p className="mt-7 font-mono text-[10px] tracking-[0.08em] text-[#57554F]">OPENING HOURS</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6">{settings.openingHours}</p>
          </div>
        </ScrollReveal>
      </section>
      <footer className="overflow-hidden border-t border-[#141414] bg-[#D2F832]">
        <div className={`${container} py-4`}>
          <div className="flex min-w-0 items-center gap-3 border-y border-dashed border-[#141414] py-3">
            <ScissorsMark className="h-5 w-8 shrink-0" />
            <p className="min-w-0 flex-1 truncate font-mono text-[10px] tracking-[0.06em] sm:text-xs">{settings.brandFullName} / BEKASI</p>
            <p className="shrink-0 font-mono text-[9px] tracking-[0.04em]">© {new Date().getFullYear()} FÓLKI</p>
          </div>
        </div>
      </footer>
    </>
  );
}
