'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminLoginSchema } from '@/lib/schemas';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const parsed = adminLoginSchema.safeParse({ email, password });
      if (!parsed.success) {
        setStatus(parsed.error.issues.map((issue) => issue.message).join(' '));
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Supabase tidak mengembalikan identitas pengguna.');
      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();
      if (adminError) {
        await supabase.auth.signOut();
        throw new Error(`Akun masuk, tetapi daftar admin gagal diperiksa: ${adminError.message}`);
      }
      if (!admin) {
        await supabase.auth.signOut();
        setStatus('Akses ditolak: akun ini tidak terdaftar sebagai admin FÓLKI. Sesi telah dikeluarkan.');
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Login gagal. Coba kembali.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">EMAIL</span>
        <input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="form-control" />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-mono text-[10px] tracking-[0.08em]">PASSWORD</span>
        <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="form-control" />
      </label>
      {status && <p role="status" className="break-words text-sm text-[#D63324]">{status}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">{busy ? 'MEMERIKSA AKUN…' : 'MASUK ↗'}</button>
    </form>
  );
}
