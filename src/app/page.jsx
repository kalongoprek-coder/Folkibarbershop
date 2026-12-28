import PublicShell from '@/components/public/PublicShell';
import HeroSlideshow from '@/components/public/HeroSlideshow';
import MenuSection from '@/components/public/MenuSection';
import {
  GalleryBW,
  LocationFooter,
  MotionGrid,
  SpaceSection,
  Testimonials,
} from '@/components/public/SiteSections';
import { getPublicData } from '@/lib/publicData';

export const revalidate = 3600;

export default async function HomePage() {
  const data = await getPublicData();
  return (
    <PublicShell data={data}>
      <main>
        <HeroSlideshow settings={data.settings} />
        <GalleryBW gallery={data.gallery} />
        <MotionGrid gallery={data.gallery} instagramUrl={data.settings.instagramUrl} />
        <MenuSection services={data.services} />
        <Testimonials settings={data.settings} testimonials={data.testimonials} />
        <SpaceSection gallery={data.gallery} />
        <LocationFooter settings={data.settings} />
      </main>
    </PublicShell>
  );
}
