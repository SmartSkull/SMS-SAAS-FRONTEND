'use client';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Reveal } from './Reveal';
import { FeatureUi } from './FeatureUiMocks';

const SHOWCASES = [
  {
    slug: 'academic-management',
    label: 'Academic Management',
    title: 'Results, exams and assignments — all digital',
    desc: 'Publish results, run CBT exams, distribute assignments and keep timetables in sync. Students see everything from their own portal.',
    ui: 'academic',
    video: '/videos/academic-management-v2.mp4',
  },
  {
    slug: 'smart-transport',
    label: 'Smart Transport',
    title: 'Parents always know where the bus is',
    desc: "Real-time GPS from the driver's phone. Alerts when the bus is 500m away. Automatic pickup confirmation the moment your child boards.",
    ui: 'gps',
    video: '/videos/smart-transport.mp4',
  },
  {
    slug: 'online-payments',
    label: 'Online Payments',
    title: 'School fees paid in seconds',
    desc: 'Students pay from their portal via Paystack. No queues, no manual records — QR-code receipts generated instantly.',
    ui: 'payments',
    video: '/videos/online-payments.mp4',
  },
];

export function ShowcaseSection() {
  return (
    <section id="features" className="py-20 md:py-32 px-5 lg:px-8 bg-[#f4f7ff]">
      <div className="max-w-[1160px] mx-auto space-y-20 md:space-y-28">
        {SHOWCASES.map(({ slug, label, title, desc, ui, video }, i) => {
          const reversed = i % 2 === 1;
          return (
            <div key={label} className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
              <Reveal variant={reversed ? 'right' : 'left'} className={reversed ? 'md:order-2' : ''}>
                <h3 className="text-[clamp(2.3rem,4.6vw,3.6rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#111b21]">
                  {title}
                </h3>
                <p className="mt-6 max-w-xl text-[17px] leading-8 font-normal text-[#111b21]/85">{desc}</p>
                <Link
                  href={`/features/${slug}`}
                  className="group mt-8 inline-flex items-center gap-1.5 text-[16px] font-medium text-[#111b21]"
                >
                  <span className="border-b-2 border-[#2563eb] pb-0.5">Learn more</span>
                  <ChevronRight size={17} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Reveal>

              <Reveal variant={reversed ? 'left' : 'right'} delay={0.1} className={reversed ? 'md:order-1' : ''}>
                <div className="relative mx-auto w-full max-w-[460px]">
                  <div className="overflow-hidden rounded-[2.5rem] bg-[#0b141a] p-2 shadow-[0_35px_70px_-35px_rgba(0,0,0,0.5)]">
                    <div className="relative overflow-hidden rounded-[2rem] bg-black">
                      {video ? (
                        <video
                          className="pointer-events-none block aspect-[4/3] w-full select-none object-cover sm:aspect-video"
                          src={video}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          aria-label={`${label} overview`}
                        />
                      ) : (
                        <div className="aspect-[4/3] sm:aspect-video">
                          <FeatureUi id={ui} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          );
        })}
      </div>
    </section>
  );
}
