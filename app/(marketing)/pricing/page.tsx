import { LandingShell } from '@/components/landing/LandingShell';
import { PricingSection } from '@/components/landing/PricingSection';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — Smart Campus',
  description: 'Simple plans for every school size — Starter, Professional and Enterprise. See what is included in each package.',
};

export default function PricingPage() {
  return (
    <LandingShell overHero={false}>
      <div className="pt-4 md:pt-0">
        <PricingSection />
      </div>
    </LandingShell>
  );
}
