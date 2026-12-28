'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function HeroSlideshow({ settings }) {
  const slides = [
    { src: settings.heroFrontImageUrl, alt: 'Area depan FÓLKI Barbershop, Bekasi', label: 'THE FRONT' },
    { src: settings.heroInsideImageUrl, alt: 'Suasana bagian dalam FÓLKI Barbershop, Bekasi', label: 'INSIDE' },
  ].filter((slide, index, collection) => collection.findIndex((item) => item.src === slide.src) === index);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || isPaused || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, slides.length]);

  function moveSlide(direction) {
    setActiveIndex((current) => (current + direction + slides.length) % slides.length);
  }

  return (
    <>
      <section id="top" className="section-anchor relative isolate flex min-h-[min(820px,calc(100svh-var(--nav-height)))] overflow-hidden bg-[#181818] text-[#EFECE5]">
        <div className="absolute inset-0 bg-[#181818]">
          {slides.map((slide, index) => (
            <Image
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              width={1920}
              height={1200}
              unoptimized
              fetchPriority={index === 0 ? 'high' : 'auto'}
              loading={index === 0 ? 'eager' : 'lazy'}
              aria-hidden={index !== activeIndex}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${index === activeIndex ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[#181818]/55" aria-hidden="true" />
        <div className="hero-grain pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-folki relative z-10 flex min-w-0 flex-1 flex-col justify-between gap-12 py-7 sm:py-10 md:py-12">
          <div className="max-w-5xl">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#EFECE5]/80 sm:text-[11px]">FÓLKI BARBERSHOP / BEKASI</p>
            <h1 className="mt-5 break-words font-display text-[clamp(2rem,8vw,6.5rem)] leading-[0.9] tracking-[-0.05em] sm:text-[clamp(3rem,6.2vw,6.5rem)]">
              <span className="block">{settings.heroHeadlineTop}</span>
              <span className="mt-1 block text-[#D2F832]">{settings.heroHeadlineBottom}</span>
            </h1>
            <a href="#menu" className="btn-primary mt-6 inline-flex">PILIH POTONGAN <span aria-hidden="true">↗</span></a>
          </div>

          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-dashed border-[#EFECE5]/50 pt-3">
            <p className="shrink-0 font-mono text-[11px] tabular-nums text-[#EFECE5]" aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')} <span className="ml-2 text-[#B8B5AD]">{slides[activeIndex].label}</span>
            </p>
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="flex items-center">
                {slides.map((slide, index) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="flex min-h-[44px] min-w-[40px] items-center justify-center"
                    aria-label={`Tampilkan gambar ${index + 1}: ${slide.label}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                  >
                    <span className={`h-[2px] w-5 ${index === activeIndex ? 'bg-[#D2F832]' : 'bg-[#EFECE5]/60'}`} />
                  </button>
                ))}
              </div>
              {slides.length > 1 && (
                <>
                  {!prefersReducedMotion && (
                    <button type="button" onClick={() => setIsPaused((paused) => !paused)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label={isPaused ? 'Putar slideshow otomatis' : 'Jeda slideshow otomatis'} aria-pressed={isPaused}>
                      {isPaused ? <Play size={16} strokeWidth={1.5} /> : <Pause size={16} strokeWidth={1.5} />}
                    </button>
                  )}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => moveSlide(-1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Gambar sebelumnya">
                      <ChevronLeft size={18} strokeWidth={1.5} />
                    </button>
                    <button type="button" onClick={() => moveSlide(1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Gambar berikutnya">
                      <ChevronRight size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="bg-[#EFECE5]">
        <div className="container-folki grid min-w-0 gap-2 border-b border-dashed border-[#141414]/50 py-5 sm:py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
          <p className="max-w-[52ch] text-sm leading-6 text-[#57554F]">{settings.heroDescription}</p>
          <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F] sm:text-[11px] md:text-right">{settings.heroSubTagline}</p>
        </div>
      </div>
    </>
  );
}
