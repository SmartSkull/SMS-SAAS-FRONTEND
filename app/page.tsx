'use client';
import { useLandingPage } from '@/hooks/useLandingPage';
import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { FinalCTA, Footer } from '@/components/landing/FooterSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { ShowcaseSection } from '@/components/landing/ShowcaseSection';
import { HubShowcaseSection } from '@/components/landing/HubShowcaseSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { FAQSection } from '@/components/landing/FAQSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { Chatbot } from '@/components/landing/Chatbot';

export default function LandingPage() {
  const { menu, setMenu, scrolled, sent, form, setForm, heroRef, submit } = useLandingPage();

  return (
    <div className="wa-landing bg-[#f0f2f5] text-[#111b21]" style={{ overflowX: 'clip' }}>
      <Navbar scrolled={scrolled} menu={menu} setMenu={setMenu} />
      <HeroSection heroRef={heroRef} />
      <ShowcaseSection />
      <HowItWorksSection />
      <HubShowcaseSection />
      <PricingSection />
      <FAQSection />
      <ContactSection sent={sent} form={form} setForm={setForm} submit={submit} />
      <FinalCTA />
      <Footer />
      <Chatbot />
    </div>
  );
}
