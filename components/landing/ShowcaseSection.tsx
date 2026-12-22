'use client';
import { ArrowRight, Bus, CheckCircle2, CreditCard, GraduationCap, MapPin, Receipt } from 'lucide-react';
import Link from 'next/link';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';
import { FeatureUi } from './FeatureUiMocks';

const SHOWCASES = [
  {
    icon: GraduationCap,
    label: 'Academic Management',
    title: 'Results, exams and assignments — all digital',
    desc: 'Publish results, run CBT exams, distribute assignments and keep timetables in sync. Students see everything from their own portal.',
    points: ['Automated result sheets', 'Online CBT exams', 'Homework & grading'],
    ui: 'academic',
    badge: { icon: CheckCircle2, text: 'Result published · A1 average' },
  },
  {
    icon: Bus,
    label: 'Smart Transport',
    title: 'Parents always know where the bus is',
    desc: "Real-time GPS from the driver's phone. Alerts when the bus is 500m away. Automatic pickup confirmation the moment your child boards.",
    points: ['Live GPS tracking', 'Driver mobile app', 'Pickup confirmations'],
    ui: 'gps',
    badge: { icon: MapPin, text: 'Bus 500m away · Alert sent' },
  },
  {
    icon: CreditCard,
    label: 'Online Payments',
    title: 'School fees paid in seconds',
    desc: 'Students pay from their portal via Paystack. No queues, no manual records — QR-code receipts generated instantly.',
    points: ['Paystack checkout', 'Instant QR receipts', 'Payment history'],
    ui: 'payments',
    badge: { icon: Receipt, text: 'Receipt #SM-2841 · Paid' },
  },
];

export function ShowcaseSection() {
  return (
    <section id="features" className="py-20 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <SectionHeader
          eyebrow="Platform features"
          title={<>Everything your <span className="text-[#2563eb]">school needs</span></>}
          subtitle="Three core pillars that power your whole school — from the classroom to the bus stop."
        />

        <div className="space-y-8 md:space-y-12">
          {SHOWCASES.map(({ icon: Icon, label, title, desc, points, ui, badge }, i) => {
            const reversed = i % 2 === 1;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={label}
                className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#e5e4e7] bg-[#fbfbfb] p-5 sm:p-9 lg:p-12"
              >
                <span
                  aria-hidden
                  className={`pointer-events-none absolute -top-28 h-80 w-80 rounded-full bg-[#2563eb]/10 blur-3xl ${
                    reversed ? '-left-16' : '-right-16'
                  }`}
                />

                <div className="relative grid items-center gap-9 md:grid-cols-2 md:gap-14">
                  <Reveal variant={reversed ? 'right' : 'left'} className={reversed ? 'md:order-2' : ''}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="jt-tag">
                        <Icon size={14} className="text-[#2563eb]" />
                        {label}
                      </span>
                      <span className="rounded-full border border-[#e5e4e7] bg-white px-3 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#97979b]">
                        0{i + 1}
                      </span>
                    </div>

                    <h3 className="mt-5 text-[clamp(1.9rem,3.6vw,3.25rem)] font-black leading-[1.02] tracking-[-0.04em] text-[#19171c]">
                      {title}
                    </h3>
                    <p className="mt-5 max-w-xl text-[16px] sm:text-[17px] leading-8 text-[#2d2933] font-medium">{desc}</p>

                    <ul className="mt-7 grid gap-2.5 sm:grid-cols-3">
                      {points.map(p => (
                        <li
                          key={p}
                          className="flex items-center gap-2.5 rounded-xl border border-[#e5e4e7] bg-white px-3 py-2.5 text-[13px] sm:text-[14px] font-bold text-[#19171c]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dbeafe]">
                            <CheckCircle2 size={12} className="text-[#2563eb]" />
                          </span>
                          <span className="min-w-0">{p}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href="/school"
                      className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm group mt-8"
                    >
                      Learn more
                      <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Reveal>

                  <Reveal variant={reversed ? 'left' : 'right'} delay={0.1} className={reversed ? 'md:order-1' : ''}>
                    <div className="relative mx-auto w-full max-w-[540px]">
                      <div
                        aria-hidden
                        className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#dbeafe] via-transparent to-[#eff6ff]"
                      />
                      <div className="relative overflow-hidden rounded-[1.75rem] border border-[#e5e4e7] bg-gradient-to-br from-[#eff6ff] via-white to-[#f2f1f3] p-3.5 sm:p-5 md:h-[440px] shadow-[0_36px_80px_-44px_rgba(37,99,235,0.55)]">
                        <FeatureUi id={ui} />
                      </div>
                      <span className="jt-float absolute -bottom-3 -left-2 sm:-left-4 inline-flex max-w-[90%] items-center gap-1.5 rounded-full border border-[#e5e4e7] bg-white px-3 py-2 text-[11px] font-bold text-[#19171c] shadow-[0_14px_30px_-16px_rgba(25,23,28,0.45)]">
                        <BadgeIcon size={13} className="shrink-0 text-[#2563eb]" />
                        <span className="truncate">{badge.text}</span>
                      </span>
                    </div>
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
