'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AdminAccessDenied({ email }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    const { error } = await createClient().auth.signOut();
    if (error) setMessage(`Logout gagal: ${error.message}`);
    else {
      router.replace('/admin/login');
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#EFECE5] px-4 py-10 text-[#141414]">
      <section className="w-full max-w-[500px] border border-[#141414] p-6">
        <p className="font-mono text-[11px] tracking-[0.08em]">FÓLKI / ACCESS DENIED</p>
        <h1 className="mt-4 font-display text-3xl">AKUN BUKAN ADMIN.</h1>
        <p className="mt-3 break-words text-sm leading-6 text-[#57554F]">{email || 'Akun ini'} tidak tercatat di `admin_users`.</p>
        {message && <p role="status" className="mt-4 text-sm text-[#D63324]">{message}</p>}
        <button type="button" onClick={logout} disabled={busy} className="btn-primary mt-6 w-full">{busy ? 'KELUAR…' : 'KELUAR DARI AKUN ↗'}</button>
      </section>
    </main>
  );
}
