'use client';

interface HeroSectionProps {
  heroRef: React.RefObject<HTMLDivElement | null>;
}

export function HeroSection({ heroRef }: HeroSectionProps) {
  return (
    <section ref={heroRef} className="relative w-full overflow-hidden bg-[#0b141a] pt-[68px] sm:pt-0">
      <div className="relative w-full sm:h-[100svh] sm:min-h-[520px]">
        <video
          className="pointer-events-none block aspect-video h-auto w-full select-none object-cover sm:absolute sm:inset-0 sm:aspect-auto sm:h-full"
          src="/videos/hero-video-3d.mp4"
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
