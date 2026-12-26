'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';
import { FEATURES } from '@/types/landing';

const FEATURE_PHOTOS: Record<string, string> = {
  'academic-management': '/images/sc8.avif',
  'smart-transport': '/images/sc13.avif',
  'online-payments': '/images/sc11.avif',
  'staff-hr': '/images/sc9.avif',
  'library-hostel': '/images/sc7.avif',
  'finance-reports': '/images/sc4.avif',
};

export function FeaturesSection({ exclude = [] }: { exclude?: string[] } = {}) {
  const items = FEATURES.filter(f => !exclude.includes(f.slug));
  return (
    <section className="py-24 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <SectionHeader
          eyebrow="The complete school suite"
          title={<>More than just results</>}
          subtitle="One platform for the whole school — staff, students, transport, fees and more."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(({ slug, label, desc, icon }, i) => (
            <Reveal key={label} delay={i * 0.05} className="h-full">
              <Link
                href={`/features/${slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#e5e4e7] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#d7d7db] hover:shadow-[0_30px_70px_-30px_rgba(25,23,28,0.35)]"
              >
                {/* Photo with slow Ken Burns drift + hover zoom */}
                <div className="relative m-2 overflow-hidden rounded-[1.4rem] bg-[#f2f1f3]" style={{ aspectRatio: '16 / 10' }}>
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
                    <img
                      src={FEATURE_PHOTOS[slug] ?? '/images/sc1.avif'}
                      alt=""
                      loading="lazy"
                      className="jt-ken h-full w-full object-cover"
                      style={{ animationDelay: `${(i % 4) * -1.6}s` }}
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19171c]/45 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-95" />

                  <span className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-[#2563eb] shadow-sm backdrop-blur transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 [&_svg]:h-[19px] [&_svg]:w-[19px]">
                    {icon}
                  </span>
                </div>

                <div className="flex flex-1 flex-col px-6 pb-6 pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[17px] font-extrabold tracking-[-0.015em] text-[#19171c]">{label}</p>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-[#c3c3c6] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#19171c]"
                    />
                  </div>
                  <p className="mt-2 text-[15px] leading-6 text-[#2d2933] font-medium">{desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563eb] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    View feature →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
