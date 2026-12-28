'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function HaircutSlideshow({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);
    updateMotionPreference();
    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    if (images.length < 2 || isPaused || isHovered || isFocused || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [images.length, isPaused, isHovered, isFocused, prefersReducedMotion]);

  if (images.length === 0) return null;

  const slideIndex = activeIndex % images.length;
  const slide = images[slideIndex];
  const isAutoPlaying = !isPaused && !isHovered && !isFocused && !prefersReducedMotion;

  function moveSlide(direction) {
    setActiveIndex((current) => (current + direction + images.length) % images.length);
  }

  return (
    <div
      className="mt-9 min-w-0"
      role="region"
      aria-roledescription="carousel"
      aria-label="Contoh potongan rambut"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
    >
      <figure aria-roledescription="slide" aria-label={`Contoh ${slideIndex + 1} dari ${images.length}`}>
        <div className="gallery-image-frame aspect-[4/3] overflow-hidden border border-[#EFECE5]/30 bg-[#34332F] sm:aspect-[16/10]">
          <Image
            key={slide.id}
            src={slide.imageUrl}
            alt={slide.altText}
            width={1440}
            height={900}
            unoptimized
            loading="lazy"
            className="gallery-slide-image h-full w-full object-cover object-top grayscale contrast-110"
          />
        </div>
        {slide.caption && <figcaption className="mt-2 font-mono text-[10px] text-[#B8B5AD]">{slide.caption}</figcaption>}
      </figure>
      <div
        className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#EFECE5]/40 pt-3"
      >
        <p className="min-w-0 break-words font-mono text-[10px] tracking-[0.08em] text-[#B8B5AD]" aria-live={isAutoPlaying ? 'off' : 'polite'}>
          {String(slideIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          <span className="ml-2">{slide.altText}</span>
        </p>
        {images.length > 1 && (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {images.map((item, index) => (
                <span key={item.id} className={`h-[2px] w-5 ${index === slideIndex ? 'bg-[#D2F832]' : 'bg-[#EFECE5]/60'}`} />
              ))}
            </div>
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => {
                  setIsPaused((paused) => !paused);
                  if (isPaused) setIsFocused(false);
                }}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70"
                aria-label={isPaused ? 'Lanjutkan slideshow foto' : 'Jeda slideshow foto'}
                aria-pressed={isPaused}
              >
                {isPaused ? <Play size={18} strokeWidth={1.5} /> : <Pause size={18} strokeWidth={1.5} />}
              </button>
            )}
            <button type="button" onClick={() => moveSlide(-1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Contoh potongan sebelumnya">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => moveSlide(1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Contoh potongan berikutnya">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
