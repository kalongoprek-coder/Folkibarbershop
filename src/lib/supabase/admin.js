import { createClient } from './server';

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Sesi admin tidak dapat diverifikasi: ${authError.message}`);
  if (!user) throw new Error('Sesi admin berakhir. Silakan masuk kembali.');

  const { data: admin, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (adminError) throw new Error(`Hak admin gagal diverifikasi: ${adminError.message}`);
  if (!admin) throw new Error('Akun ini tidak terdaftar sebagai admin FÓLKI.');
  return { supabase, user };
}
