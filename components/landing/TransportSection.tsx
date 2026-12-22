'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Reveal } from './Reveal';

export function TransportSection() {
  return (
    <section className="py-12 md:py-16 px-4 lg:px-5 bg-white">
      <div className="max-w-[1360px] mx-auto grid md:grid-cols-2 items-center gap-10 md:gap-14 rounded-[2rem] border border-[#e5e4e7] bg-[#fbfbfb] p-8 md:p-14">
        <Reveal variant="left">
          <span className="jt-tag">Live transport tracking</span>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.1rem)] font-extrabold leading-[1.0] tracking-[-0.04em] text-[#19171c]">
            Parents always know where the bus is
          </h2>
          <p className="mt-5 text-[17px] leading-8 text-[#2d2933] font-medium">
            Real-time GPS from the driver&apos;s phone. Alerts when the bus is 500m away. Automatic pickup confirmation the moment your child boards.
          </p>
          <Link href="/school" className="jt-btn jt-btn-dark mt-8">
            Access your portal <ArrowRight size={16} />
          </Link>
        </Reveal>

        <Reveal variant="right" delay={0.12} className="flex justify-center">
          <img src="/images/Google Map.svg" alt="Live bus tracking map" className="w-full max-w-sm h-auto" />
        </Reveal>
      </div>
    </section>
  );
}
