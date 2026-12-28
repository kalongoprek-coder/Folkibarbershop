'use client';

import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const links = [
  ['GALLERY', '#gallery'],
  ['MENU', '#menu'],
  ['REVIEW', '#review'],
  ['LOCATION', '#location'],
];

export default function Navbar({ brandName, cityTag, itemCount, onReserve }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-[var(--nav-height)] border-b border-[#141414] bg-[#EFECE5]">
        <div className="container-folki flex h-full min-w-0 items-center justify-between gap-2 sm:gap-4">
          <a href="#top" className="flex min-w-0 shrink-0 items-center gap-2" aria-label={`${brandName} Bekasi`}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#141414] font-display text-sm">
              F
            </span>
            <span className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-[13px] leading-none sm:text-base">{brandName}</span>
              <span className="font-mono text-[9px] tracking-[0.08em] sm:text-[10px]">/{cityTag}</span>
            </span>
          </a>
          <nav className="hidden min-w-0 items-center gap-5 lg:flex" aria-label="Navigasi utama">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="whitespace-nowrap font-mono text-[10px] tracking-[0.08em] hover:underline">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button type="button" className="btn-primary !min-h-[44px] !gap-1 !px-1.5 !text-[9px] sm:!gap-2.5 sm:!px-3 sm:!text-[10px]" onClick={onReserve}>
              <span>RESERVASI</span>
              {itemCount > 0 && <span className="tabular-nums">[{itemCount}]</span>}
              <span aria-hidden="true">↗</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#141414] lg:hidden"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </header>
      {menuOpen && (
        <nav className="fixed inset-x-0 top-[var(--nav-height)] z-50 border-b border-[#141414] bg-[#EFECE5] px-4 pb-5 pt-2 lg:hidden" aria-label="Menu mobile">
          {links.map(([label, href], index) => (
            <a
              key={href}
              href={href}
              onClick={closeMenu}
              className={`flex min-h-[48px] items-center justify-between border-b border-dashed border-[#141414]/50 font-mono text-xs tracking-[0.08em] ${index === 0 ? 'border-t border-dashed border-[#141414]/50' : ''}`}
            >
              {label}<span aria-hidden="true">↗</span>
            </a>
          ))}
          <button type="button" onClick={() => { closeMenu(); onReserve(); }} className="btn-primary mt-4 w-full">
            RESERVASI SEKARANG ↗
          </button>
        </nav>
      )}
    </>
  );
}
