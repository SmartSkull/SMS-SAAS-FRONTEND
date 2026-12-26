import { LandingShell } from '@/components/landing/LandingShell';
import { ShowcaseSection } from '@/components/landing/ShowcaseSection';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Features — Smart Campus', description: 'Everything included in Smart Campus: academics, transport, payments, HR, library, hostel and more.' };

export default function FeaturesPage() {
  return (
    <LandingShell overHero={false}>
      <ShowcaseSection detailLinks />
    </LandingShell>
  );
}
