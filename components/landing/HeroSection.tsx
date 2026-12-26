'use client';
import Link from 'next/link';
import { Reveal } from './Reveal';

interface HeroSectionProps {
  heroRef: React.RefObject<HTMLDivElement | null>;
}

export function HeroSection({ heroRef }: HeroSectionProps) {
  return (
    <section ref={heroRef} className="relative pt-[68px] bg-white overflow-hidden">
      <div className="relative z-10 max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 pt-20 md:pt-28 pb-16 text-center">
        <Reveal delay={0.06}>
          <h1 className="text-[clamp(3.5rem,15.5vw,7.75rem)] font-black leading-[0.92] tracking-[-0.05em] text-[#141414]">
            Run your school, <br className="hidden md:inline" />the smart way.
          </h1>
        </Reveal>

        <Reveal delay={0.12}>
          <Link
            href="/school/register"
            className="jt-btn jt-btn-lg jt-btn-bold mt-10 bg-[#bfdbfe] text-[#19171c] hover:bg-[#93c5fd]"
          >
            Register your school
          </Link>
        </Reveal>

        <Reveal delay={0.18}>
          <div className="mt-16 md:mt-20 overflow-hidden rounded-[2rem] bg-[#19171c] shadow-2xl">
            <video
              className="pointer-events-none block aspect-[4/3] w-full select-none bg-black object-cover sm:aspect-video"
              src="/videos/Smart_Campus_Advert_Full.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Smart Campus advert"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
