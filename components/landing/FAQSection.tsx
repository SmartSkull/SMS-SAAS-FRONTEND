'use client';
import { FAQS } from '@/types/landing';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="py-24 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1360px] mx-auto">
        <SectionHeader
          eyebrow="FAQ"
          title={<>Common questions</>}
          subtitle="Everything you need to know about Smart Campus."
        />

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-start">
          {/* Accordion */}
          <div>
            {FAQS.map(({ q, a }, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={q} delay={i * 0.04}>
                  <div className="border-b border-[#e5e4e7]">
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="w-full flex items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className={`text-[16px] font-semibold transition-colors ${isOpen ? 'text-[#19171c]' : 'text-[#2d2933]'}`}>
                        {q}
                      </span>
                      <span
                        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                          isOpen ? 'bg-[#19171c] text-white' : 'bg-[#f2f1f3] text-[#2d2933]'
                        }`}
                      >
                        {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                      </span>
                    </button>

                    <div
                      className="overflow-hidden transition-all duration-300 ease-in-out"
                      style={{ maxHeight: isOpen ? '360px' : '0px', opacity: isOpen ? 1 : 0 }}
                    >
                      <p className="text-[15px] leading-7 text-[#2d2933] font-medium pb-5 pr-10">{a}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}

            <Reveal delay={0.25} className="mt-9">
              <a href="/reach-us" className="jt-btn jt-btn-outline">
                Still have questions? Contact us
              </a>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-24">
            <div className="rounded-[2rem] overflow-hidden border border-[#e5e4e7] bg-black shadow-[0_28px_70px_-34px_rgba(25,23,28,0.45)]">
              <video
                src="/videos/common-questions.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Smart Campus frequently asked questions"
                className="pointer-events-none block aspect-[4/3] w-full select-none object-cover sm:aspect-video"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
