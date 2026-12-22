'use client';
import { useLandingPage } from '@/hooks/useLandingPage';
import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { FinalCTA, Footer } from '@/components/landing/FooterSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { ShowcaseSection } from '@/components/landing/ShowcaseSection';
import { TransportSection } from '@/components/landing/TransportSection';
import { PaymentSection } from '@/components/landing/PaymentSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { FAQSection } from '@/components/landing/FAQSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { Chatbot } from '@/components/landing/Chatbot';

export default function LandingPage() {
  const { menu, setMenu, scrolled, sent, form, setForm, heroRef, submit } = useLandingPage();

  return (
    <div className="bg-white text-[#19171c] overflow-x-hidden">
      <Navbar scrolled={scrolled} menu={menu} setMenu={setMenu} />
      <HeroSection heroRef={heroRef} />
      <ShowcaseSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TransportSection />
      <PaymentSection />
      <PricingSection />
      <FAQSection />
      <ContactSection sent={sent} form={form} setForm={setForm} submit={submit} />
      <FinalCTA />
      <Footer />
      <Chatbot />
    </div>
  );
}
