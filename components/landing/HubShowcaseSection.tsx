'use client';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Reveal } from './Reveal';

const SHOWCASES = [
  {
    href: '/hub/exams',
    label: 'Exam updates & news',
    title: 'Every exam update, verified',
    desc: 'JAMB, WAEC, NECO and NABTEB news, timetables and results.',
    video: '/videos/exam-updates.mp4',
  },
  {
    href: '/hub/past-questions',
    label: 'Past questions',
    title: 'Practise real past questions',
    desc: 'Filter by exam, subject and year, with instant answers and clear explanations.',
    video: '/videos/past-questions.mp4',
  },
  {
    href: '/hub/cbt',
    label: 'CBT practice',
    title: 'Practise like it’s exam day',
    desc: 'Timed subject drills and full mock exams with instant results.',
    video: '/videos/cbt-practice.mp4',
  },
  {
    href: '/hub/institutions',
    label: 'Institutions',
    title: 'Find your next school',
    desc: 'Search universities, polytechnics and colleges — courses, requirements and directions.',
    video: '/videos/institutions.mp4',
  },
  {
    href: '/hub/register',
    label: 'Student community',
    title: 'Meet students from other universities.',
    desc: 'Chat, post and connect with students across Nigeria.',
    video: '/videos/student-community.mp4',
  },
];

export function HubShowcaseSection() {
  return (
    <section id="student-hub" className="py-20 md:py-32 px-5 lg:px-8 bg-[#f4f7ff]">
      <div className="max-w-[1160px] mx-auto space-y-20 md:space-y-28">
        {SHOWCASES.map(({ href, label, title, desc, video }, i) => {
          const reversed = i % 2 === 1;
          return (
            <div key={label} className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
              <Reveal variant={reversed ? 'right' : 'left'} className={reversed ? 'md:order-2' : ''}>
                <h3 className="text-[clamp(2.3rem,4.6vw,3.6rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#111b21]">
                  {title}
                </h3>
                <p className="mt-6 max-w-xl text-[17px] leading-8 font-normal text-[#111b21]/85">{desc}</p>
                <Link
                  href={href}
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
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          );
        })}

        <div className="pt-4 text-center">
          <Link href="/hub" className="jt-btn jt-btn-bold jt-btn-lg bg-[#19171c] text-white hover:bg-[#2d2933]">
            Visit the Student Hub <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
