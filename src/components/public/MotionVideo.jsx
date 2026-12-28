'use client';

import { useEffect, useRef } from 'react';

export default function MotionVideo({ src, alt }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !('IntersectionObserver' in window)) return undefined;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isVisible = false;
    function updatePlayback() {
      if (isVisible && !motionPreference.matches) {
        video.play().catch((error) => {
          if (error.name !== 'AbortError') console.warn('Video In Motion tidak dapat diputar otomatis.', error);
        });
      } else {
        video.pause();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updatePlayback();
    }, { rootMargin: '100px', threshold: 0.1 });
    observer.observe(video);
    motionPreference.addEventListener('change', updatePlayback);

    return () => {
      observer.disconnect();
      motionPreference.removeEventListener('change', updatePlayback);
      video.pause();
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      loop
      playsInline
      controls
      preload="none"
      aria-label={alt}
      className="h-full w-full object-cover object-top"
    />
  );
}
