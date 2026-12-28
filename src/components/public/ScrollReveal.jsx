'use client';

import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ children, className = '' }) {
  const elementRef = useRef(null);
  const [visibility, setVisibility] = useState('initial');

  useEffect(() => {
    const element = elementRef.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisibility('visible');
        observer.unobserve(entry.target);
      } else if (entry.boundingClientRect.top > window.innerHeight) {
        setVisibility('pending');
      }
    }, { rootMargin: '0px 0px -48px 0px', threshold: 0.01 });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={elementRef} className={className} data-reveal-state={visibility}>
      {children}
    </div>
  );
}
