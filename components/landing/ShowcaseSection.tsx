'use client';
import { ArrowRight, Bus, CheckCircle2, CreditCard, GraduationCap, History, MapPin, QrCode, Receipt } from 'lucide-react';
import Link from 'next/link';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';
import { FeatureUi } from './FeatureUiMocks';

const PAYMENT_STEP_ICONS = [CreditCard, QrCode, History];

const SHOWCASES = [
  {
    slug: 'academic-management',
    icon: GraduationCap,
    label: 'Academic Management',
    title: 'Results, exams and assignments — all digital',
    desc: 'Publish results, run CBT exams, distribute assignments and keep timetables in sync. Students see everything from their own portal.',
    points: ['Automated result sheets', 'Online CBT exams', 'Homework & grading'],
    ui: 'academic',
    video: '/videos/academic-management-v2.mp4',
    badge: { icon: CheckCircle2, text: 'Result published · A1 average' },
  },
  {
    slug: 'smart-transport',
    icon: Bus,
    label: 'Smart Transport',
    title: 'Parents always know where the bus is',
    desc: "Real-time GPS from the driver's phone. Alerts when the bus is 500m away. Automatic pickup confirmation the moment your child boards.",
    points: ['Live GPS tracking', 'Driver mobile app', 'Pickup confirmations'],
    ui: 'gps',
    video: '/videos/smart-transport.mp4',
    badge: { icon: MapPin, text: 'Bus 500m away · Alert sent' },
  },
  {
    slug: 'online-payments',
    icon: CreditCard,
    label: 'Online Payments',
    title: 'School fees paid in seconds',
    desc: 'Students pay from their portal via Paystack. No queues, no manual records — QR-code receipts generated instantly.',
    points: ['Paystack checkout', 'Instant QR receipts', 'Payment history'],
    ui: 'payments',
    video: '/videos/online-payments.mp4',
    badge: { icon: Receipt, text: 'Receipt #SM-2841 · Paid' },
  },
];

export function ShowcaseSection({ detailLinks = false }: { detailLinks?: boolean } = {}) {
  return (
    <section id="features" className="py-20 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <SectionHeader
          eyebrow="Platform features"
          title={<>Everything your <span className="text-[#2563eb]">school needs</span></>}
          subtitle="Three core pillars for your whole school."
        />

        <div className="space-y-8 md:space-y-12">
          {SHOWCASES.map(({ slug, icon: Icon, label, title, desc, points, ui, video, badge }, i) => {
            const reversed = i % 2 === 1;
            const isPayments = ui === 'payments';
            const BadgeIcon = badge.icon;
            return (
              <div
                key={label}
                className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#e5e4e7] bg-[#fbfbfb] p-5 sm:p-9 lg:p-12"
              >
                <div className="relative grid items-center gap-9 md:grid-cols-2 md:gap-14">
                  <Reveal variant={reversed ? 'right' : 'left'} className={reversed ? 'md:order-2' : ''}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={isPayments ? 'jt-tag pay-tag' : 'jt-tag'}>
                        <Icon size={14} className="text-[#2563eb]" />
                        {label}
                        {isPayments && <span className="pay-pulse-dot" aria-hidden="true" />}
                      </span>
                    </div>

                    <h3 className="mt-5 text-[clamp(1.9rem,3.6vw,3.25rem)] font-black leading-[1.02] tracking-[-0.04em] text-[#19171c]">
                      {title}
                    </h3>
                    <p className="mt-5 max-w-xl text-[16px] sm:text-[17px] leading-8 text-[#2d2933] font-medium">{desc}</p>

                    {isPayments ? (
                      <ul className="pay-steps mt-7">
                        {points.map((p, pointIndex) => {
                          const StepIcon = PAYMENT_STEP_ICONS[pointIndex % PAYMENT_STEP_ICONS.length];
                          return (
                            <li key={p} className="pay-step">
                              <span className="pay-step-icon">
                                <StepIcon size={17} strokeWidth={2.4} />
                              </span>
                              <span className="pay-step-label">{p}</span>
                              <CheckCircle2 size={16} className="pay-step-check" />
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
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
                    )}

                    <Link
                      href={detailLinks ? `/features/${slug}` : '/school'}
                      className={`jt-btn jt-btn-bold jt-btn-sm group mt-8 ${isPayments ? 'pay-cta' : 'jt-btn-violet'}`}
                    >
                      Learn more
                      <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Reveal>

                  <Reveal variant={reversed ? 'left' : 'right'} delay={0.1} className={reversed ? 'md:order-1' : ''}>
                    <div className={`relative mx-auto w-full max-w-[540px] ${isPayments ? 'pay-visual' : ''}`}>
                      <div className={`relative overflow-hidden rounded-[1.75rem] border p-3.5 sm:p-5 ${video ? 'aspect-[4/3] sm:aspect-video' : 'md:h-[440px]'} ${isPayments ? 'pay-frame' : 'border-[#e5e4e7] bg-[#f2f1f3] shadow-[0_28px_70px_-32px_rgba(25,23,28,0.45)]'}`}>
                        {video ? (
                          <video
                            className="pointer-events-none block h-full w-full select-none rounded-[1.2rem] bg-black object-cover"
                            src={video}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            aria-label={`${label} overview`}
                          />
                        ) : (
                          <FeatureUi id={ui} />
                        )}
                        {isPayments && <span className="pay-sheen" aria-hidden="true" />}
                      </div>
                      {isPayments && (
                        <span className="pay-badge pay-float-reverse absolute -top-3 right-2 hidden items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-bold text-[#19171c] sm:right-4 sm:inline-flex">
                          <QrCode size={13} className="shrink-0 text-[#2563eb]" />
                          <span>Instant QR receipt</span>
                        </span>
                      )}
                      <span className={`${isPayments ? 'pay-badge pay-float' : 'jt-float border-[#e5e4e7] bg-white shadow-[0_14px_30px_-16px_rgba(25,23,28,0.45)]'} absolute -bottom-3 -left-2 sm:-left-4 inline-flex max-w-[90%] items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-bold text-[#19171c]`}>
                        {isPayments && <span className="pay-badge-dot" aria-hidden="true" />}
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
