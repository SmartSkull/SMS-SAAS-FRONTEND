'use client';

interface HeroSectionProps {
  heroRef: React.RefObject<HTMLDivElement | null>;
}

export function HeroSection({ heroRef }: HeroSectionProps) {
  return (
    <section ref={heroRef} className="relative w-full overflow-hidden bg-[#0b141a]">
      <div className="relative h-[100svh] min-h-[520px] w-full">
        <video
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
          src="/videos/Smart_Campus_Advert_Full.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Smart Campus advert"
        />
      </div>
    </section>
  );
}
