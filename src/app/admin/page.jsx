import { redirect } from 'next/navigation';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import AdminShell from '@/components/admin/AdminShell';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const settingsColumns = [
  'id', 'brand_name', 'brand_full_name', 'city_tag', 'order_mode', 'admin_wa_number',
  'hero_headline_top', 'hero_headline_bottom', 'hero_description', 'hero_sub_tagline',
  'hero_front_image_url', 'hero_inside_image_url', 'rating_average', 'rating_count',
  'rating_period_label', 'google_reviews_url', 'address', 'opening_hours',
  'location_description', 'maps_url', 'instagram_url',
].join(',');

export default async function AdminPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect('/admin/login');
  }
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Sesi admin tidak dapat diverifikasi: ${authError.message}`);
  if (!user) redirect('/admin/login');

  const { data: admin, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (adminError) throw new Error(`Daftar admin tidak dapat diperiksa: ${adminError.message}`);
  if (!admin) return <AdminAccessDenied email={user.email || ''} />;

  const [settings, services, gallery, testimonials, timeSlots] = await Promise.all([
    supabase.from('site_settings').select(settingsColumns).eq('id', 1).single(),
    supabase.from('services').select('id,service_type,name,description,includes,price,original_price,price_note,is_promo,promo_badge,is_available,sort_order').order('sort_order'),
    supabase.from('gallery_items').select('id,category,image_url,media_type,alt_text,caption,sort_order,is_active').order('sort_order'),
    supabase.from('testimonials').select('id,author_name,rating,quote,is_featured,sort_order,is_active').order('sort_order'),
    supabase.from('time_slots').select('id,slot_label,is_active,sort_order').order('sort_order'),
  ]);
  const failed = [settings, services, gallery, testimonials, timeSlots].find(({ error }) => error);
  if (failed?.error) throw new Error(`Data maintenance gagal dimuat: ${failed.error.message}`);

  return (
    <AdminShell
      adminEmail={user.email || ''}
      settings={settings.data}
      services={services.data}
      gallery={gallery.data}
      testimonials={testimonials.data}
      timeSlots={timeSlots.data}
    />
  );
}
