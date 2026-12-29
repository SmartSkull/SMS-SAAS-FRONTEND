'use client';
import { useState, useEffect } from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/FooterSection';

export function LandingShell({
  children,
  overHero = true,
}: {
  children: React.ReactNode;
  overHero?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <div className="wa-landing bg-[#f0f2f5] text-[#111b21] overflow-x-hidden">
      <Navbar scrolled={scrolled} menu={menu} setMenu={setMenu} overHero={overHero} />
      {children}
      <Footer />
    </div>
  );
}
