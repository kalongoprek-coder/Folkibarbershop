'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

function StarMark() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
      <path d="m10 1.5 2.45 5.2 5.7.7-4.2 3.9 1.1 5.65L10 14.1l-5.05 2.85 1.1-5.65-4.2-3.9 5.7-.7L10 1.5Z" fill="currentColor" />
    </svg>
  );
}

export default function TestimonialsSlideshow({ testimonials }) {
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
    if (testimonials.length < 2 || isPaused || isHovered || isFocused || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [testimonials.length, isPaused, isHovered, isFocused, prefersReducedMotion]);

  if (testimonials.length === 0) return null;

  const slideIndex = activeIndex % testimonials.length;
  const slide = testimonials[slideIndex];
  const isAutoPlaying = !isPaused && !isHovered && !isFocused && !prefersReducedMotion;

  function moveSlide(direction) {
    setActiveIndex((current) => (current + direction + testimonials.length) % testimonials.length);
  }

  return (
    <div
      className="mt-10 min-w-0 border-y border-dashed border-[#EFECE5]/40"
      role="region"
      aria-roledescription="carousel"
      aria-label="Ulasan Google pelanggan"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
    >
      <figure className="py-6 md:py-8" aria-roledescription="slide" aria-label={`Ulasan ${slideIndex + 1} dari ${testimonials.length}`}>
        <div className="flex gap-0.5 text-[#D2F832]" aria-label={`${slide.rating} dari 5 bintang`}>
          {Array.from({ length: slide.rating }, (_, star) => <StarMark key={star} />)}
        </div>
        <blockquote className="mt-4 max-w-[65ch] break-words text-lg leading-7 md:text-2xl md:leading-9">“{slide.quote}”</blockquote>
        <figcaption className="mt-5 break-words font-mono text-[10px] tracking-[0.08em] text-[#B8B5AD]">{slide.authorName}</figcaption>
      </figure>
      {testimonials.length > 1 && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#EFECE5]/40 py-3">
          <p className="font-mono text-[10px] tracking-[0.08em] text-[#B8B5AD]" aria-live={isAutoPlaying ? 'off' : 'polite'}>
            {String(slideIndex + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
          </p>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {testimonials.map((item, index) => (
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
                aria-label={isPaused ? 'Lanjutkan slideshow otomatis' : 'Jeda slideshow otomatis'}
                aria-pressed={isPaused}
              >
                {isPaused ? <Play size={18} strokeWidth={1.5} /> : <Pause size={18} strokeWidth={1.5} />}
              </button>
            )}
            <button type="button" onClick={() => moveSlide(-1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Ulasan sebelumnya">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => moveSlide(1)} className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#EFECE5]/70" aria-label="Ulasan berikutnya">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
