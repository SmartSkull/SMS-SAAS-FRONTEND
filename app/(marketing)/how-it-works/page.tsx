import { LandingShell } from '@/components/landing/LandingShell';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { Reveal } from '@/components/landing/Reveal';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'How It Works — Smart Campus', description: 'Get your school on Smart Campus in three simple steps.' };

export default function HowItWorksPage() {
  return (
    <LandingShell overHero={false}>
      <HowItWorksSection staticMode />

      <section className="py-20 px-6 bg-blue-600 text-center">
        <Reveal>
          <h2 className="text-3xl font-black text-white mb-6">Ready to get started?</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/reach-us" className="px-8 py-4 bg-white text-blue-700 font-bold rounded-2xl text-[15px] hover:bg-blue-50 transition-all shadow-lg">Request a free demo</Link>
            <Link href="/school/register" className="px-8 py-4 bg-blue-700 text-white font-bold rounded-2xl text-[15px] hover:bg-blue-800 transition-all">Register your school</Link>
          </div>
        </Reveal>
      </section>
    </LandingShell>
  );
}
