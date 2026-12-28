'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import SettingsHeroTab from './SettingsHeroTab';
import ServicesTab from './ServicesTab';
import GalleryTab from './GalleryTab';
import TestimonialsTab from './TestimonialsTab';
import TimeSlotsTab from './TimeSlotsTab';

const tabs = [
  ['settings', '01 / SETTINGS & HERO'],
  ['services', '02 / MENU & PAKET'],
  ['gallery', '03 / GALERI'],
  ['testimonials', '04 / TESTIMONI'],
  ['slots', '05 / SLOT JAM'],
];

export default function AdminShell({ adminEmail, settings, services, gallery, testimonials, timeSlots }) {
  const [activeTab, setActiveTab] = useState('settings');
  const [logoutError, setLogoutError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function logout() {
    setBusy(true);
    setLogoutError('');
    const { error } = await createClient().auth.signOut();
    if (error) {
      setLogoutError(`Logout gagal: ${error.message}`);
      setBusy(false);
      return;
    }
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <main className="min-h-[100dvh] bg-[#EFECE5] text-[#141414]">
      <header className="border-b border-[#141414]">
        <div className="container-folki flex min-w-0 flex-wrap items-center justify-between gap-4 py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.08em] text-[#57554F]">FÓLKI / MAINTENANCE</p>
            <h1 className="mt-1 font-display text-2xl">CONTROL ROOM.</h1>
          </div>
          <div className="flex min-w-0 items-center gap-3">
            <span className="max-w-[40vw] truncate font-mono text-[10px] tracking-[0.04em]">{adminEmail}</span>
            <button type="button" onClick={logout} disabled={busy} className="btn-outline shrink-0">{busy ? 'KELUAR…' : 'LOGOUT'}</button>
          </div>
        </div>
      </header>
      {logoutError && <p role="status" className="container-folki py-2 text-sm text-[#D63324]">{logoutError}</p>}
      <nav className="sticky top-0 z-30 border-b border-[#141414] bg-[#EFECE5]" aria-label="Tab maintenance">
        <div className="container-folki flex min-w-0 overflow-x-auto">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setActiveTab(id)} aria-current={activeTab === id ? 'page' : undefined} className={`min-h-[52px] shrink-0 whitespace-nowrap border-b-2 px-4 font-mono text-[10px] tracking-[0.06em] ${activeTab === id ? 'border-[#141414] text-[#141414]' : 'border-transparent text-[#57554F]'}`}>
              {label}
            </button>
          ))}
        </div>
      </nav>
      <div className="container-folki py-7 md:py-10">
        <section className="min-w-0 border-t border-dashed border-[#141414] pt-5">
          {activeTab === 'settings' && <SettingsHeroTab settings={settings} />}
          {activeTab === 'services' && <ServicesTab services={services} />}
          {activeTab === 'gallery' && <GalleryTab gallery={gallery} />}
          {activeTab === 'testimonials' && <TestimonialsTab settings={settings} testimonials={testimonials} />}
          {activeTab === 'slots' && <TimeSlotsTab timeSlots={timeSlots} />}
        </section>
      </div>
    </main>
  );
}
