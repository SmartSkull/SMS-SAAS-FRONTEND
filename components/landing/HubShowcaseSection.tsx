'use client';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  MonitorCheck,
  ShieldCheck,
} from 'lucide-react';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const SHOWCASES = [
  {
    href: '/hub/exams',
    icon: ClipboardCheck,
    label: 'Exam updates & news',
    title: 'Every exam update, verified',
    desc: 'JAMB, WAEC, NECO and NABTEB news, timetables and results.',
    points: ['All 4 exam bodies', 'Timetables & dates', 'Education news'],
    video: '/videos/exam-updates.mp4',
    badge: { icon: ShieldCheck, text: 'Verified sources' },
    cta: 'Explore exams',
  },
  {
    href: '/hub/past-questions',
    icon: BookOpen,
    label: 'Past questions',
    title: 'Practise real past questions',
    desc: 'Filter by exam, subject and year, with instant answers and clear explanations.',
    points: ['By exam & subject', 'Instant marking', 'Clear explanations'],
    video: '/videos/past-questions.mp4',
    badge: { icon: CheckCircle2, text: 'Answers explained' },
    cta: 'Browse questions',
  },
  {
    href: '/hub/cbt',
    icon: MonitorCheck,
    label: 'CBT practice',
    title: 'Practise like it’s exam day',
    desc: 'Timed subject drills and full mock exams with instant results.',
    points: ['Subject drills', 'Full mock exams', 'Topic-by-topic results'],
    video: '/videos/cbt-practice.mp4',
    badge: { icon: MonitorCheck, text: 'Full mock · 45 min' },
    cta: 'Start practising',
  },
  {
    href: '/hub/institutions',
    icon: Building2,
    label: 'Institutions',
    title: 'Find your next school',
    desc: 'Search universities, polytechnics and colleges — courses, requirements and directions.',
    points: ['Courses & cut-offs', 'Admission requirements', 'Get directions'],
    video: '/videos/institutions.mp4',
    badge: { icon: MapPin, text: 'Get directions' },
    cta: 'Explore schools',
  },
];

export function HubShowcaseSection() {
  return (
    <section id="student-hub" className="py-20 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <SectionHeader
          eyebrow="Smart Campus Student Hub"
          title={<>Pass. Practise. <span className="text-[#2563eb]">Get in.</span></>}
          subtitle="Exam prep and admission help."
        />

        <div className="space-y-8 md:space-y-12">
          {SHOWCASES.map(({ href, icon: Icon, label, title, desc, points, video, badge, cta }, i) => {
            const reversed = i % 2 === 1;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={label}
                className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#e5e4e7] bg-[#fbfbfb] p-5 sm:p-9 lg:p-12"
              >
                <div className="relative grid items-center gap-9 md:grid-cols-2 md:gap-14">
                  <Reveal variant={reversed ? 'right' : 'left'} className={reversed ? 'md:order-2' : ''}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="jt-tag">
                        <Icon size={14} className="text-[#2563eb]" />
                        {label}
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

                    <Link href={href} className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm group mt-8">
                      {cta}
                      <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Reveal>

                  <Reveal variant={reversed ? 'left' : 'right'} delay={0.1} className={reversed ? 'md:order-1' : ''}>
                    <div className="relative mx-auto w-full max-w-[540px]">
                      <div className="relative overflow-hidden rounded-[1.75rem] border border-[#e5e4e7] bg-[#f2f1f3] p-3.5 sm:p-5 aspect-[4/3] sm:aspect-video shadow-[0_28px_70px_-32px_rgba(25,23,28,0.45)]">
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

        <Reveal delay={0.15} className="mt-12 text-center">
          <Link href="/hub" className="jt-btn jt-btn-bold jt-btn-lg bg-[#19171c] text-white hover:bg-[#2d2933]">
            Visit the Student Hub <ArrowRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
