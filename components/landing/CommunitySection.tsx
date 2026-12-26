'use client';
import Link from 'next/link';
import {
  ArrowRight,
  MapPin,
  MessagesSquare,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Reveal } from './Reveal';

const PERKS = [
  {
    icon: Users,
    title: 'Meet other students',
    desc: 'From universities, polytechnics and colleges across Nigeria.',
  },
  {
    icon: MessagesSquare,
    title: 'Chat privately or in groups',
    desc: 'Ask questions and share tips in real time.',
  },
  {
    icon: Send,
    title: 'Post and share',
    desc: 'Share admission news, wins and exam tips.',
  },
];

export function CommunitySection() {
  return (
    <section id="student-community" className="py-20 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-[#19171c] p-6 sm:p-10 lg:p-16">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
            {/* Copy */}
            <Reveal variant="left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="jt-tag jt-tag-dark">
                  <Users size={14} className="text-[#bfdbfe]" />
                  Student community
                </span>
              </div>

              <h2 className="mt-5 text-[clamp(2rem,4.4vw,3.8rem)] font-black leading-[0.98] tracking-[-0.045em] text-white">
                Meet students from <span className="text-[#60a5fa]">other universities.</span>
              </h2>
              <p className="mt-5 max-w-xl text-[16px] sm:text-[17px] leading-8 font-medium text-white/70">
                Chat, post and connect with students across Nigeria.
              </p>

              <ul className="mt-8 space-y-4">
                {PERKS.map(({ icon: Icon, title, desc }) => (
                  <li key={title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#bfdbfe]">
                      <Icon size={17} />
                    </span>
                    <div>
                      <p className="text-[15px] font-extrabold tracking-[-0.01em] text-white">{title}</p>
                      <p className="mt-0.5 text-[14px] leading-6 font-medium text-white/60">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/hub/register" className="jt-btn jt-btn-bold bg-[#2563eb] text-white hover:bg-[#1d4ed8]">
                  Join the community <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            {/* Community video */}
            <Reveal variant="right" delay={0.1}>
              <div className="relative mx-auto w-full max-w-[540px]">
                <div className="relative aspect-[4/3] sm:aspect-video overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#f2f1f3] p-3.5 sm:p-4 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)]">
                  <video
                    className="pointer-events-none block h-full w-full select-none rounded-[1.2rem] bg-black object-cover"
                    src="/videos/student-community.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Student community overview"
                  />
                </div>

                {/* floating chips */}
                <span className="jt-float absolute -top-3 right-2 inline-flex items-center gap-1.5 rounded-full border border-[#e5e4e7] bg-white px-3 py-2 text-[11px] font-bold text-[#19171c] shadow-[0_14px_30px_-16px_rgba(0,0,0,0.6)] sm:right-4">
                  <ShieldCheck size={13} className="shrink-0 text-[#2563eb]" /> Verified students only
                </span>
                <span className="jt-float absolute -bottom-3 -left-2 inline-flex items-center gap-1.5 rounded-full border border-[#e5e4e7] bg-white px-3 py-2 text-[11px] font-bold text-[#19171c] shadow-[0_14px_30px_-16px_rgba(0,0,0,0.6)] sm:-left-4">
                  <MapPin size={13} className="shrink-0 text-[#2563eb]" /> Campuses across Nigeria
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
