import AdminLoginForm from '@/components/admin/AdminLoginForm';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function AdminLoginPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#EFECE5] px-4 py-10 text-[#141414]">
      <section className="w-full max-w-[440px] border border-[#141414] p-5 sm:p-8">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#57554F]">FÓLKI / MAINTENANCE</p>
        <h1 className="mt-4 font-display text-4xl leading-[0.95]">ADMIN LOGIN.</h1>
        <p className="mt-4 max-w-[45ch] text-sm leading-6 text-[#57554F]">Panel ini hanya untuk akun admin yang sudah didaftarkan oleh pemilik.</p>
        {configured ? (
          <AdminLoginForm />
        ) : (
          <p className="mt-6 border-l-2 border-[#D63324] pl-3 text-sm text-[#D63324]">
            Supabase belum dikonfigurasi. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` untuk mengaktifkan panel.
          </p>
        )}
        <Link href="/" className="mt-6 inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.08em] underline">← KEMBALI KE WEBSITE</Link>
      </section>
    </main>
  );
}
