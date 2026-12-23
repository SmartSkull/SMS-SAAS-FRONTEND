import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  ClipboardCheck,
  MonitorCheck,
  Newspaper,
  Sparkles,
} from 'lucide-react';

const MODULES = [
  {
    href: '/hub/exams',
    icon: ClipboardCheck,
    title: 'Exam updates',
    desc: 'JAMB, WAEC, NECO and NABTEB announcements, timetables, results and admission news — always with a verified source.',
  },
  {
    href: '/hub/past-questions',
    icon: BookOpen,
    title: 'Past questions',
    desc: 'Browse past questions by exam, subject, year and topic, with answers and clear explanations.',
  },
  {
    href: '/hub/cbt',
    icon: MonitorCheck,
    title: 'CBT practice',
    desc: 'Timed subject drills and full mock exams, marked instantly with topic-by-topic performance.',
  },
  {
    href: '/hub/institutions',
    icon: Building2,
    title: 'Institutions',
    desc: 'Discover universities, polytechnics and colleges of education — courses, admission requirements and directions.',
  },
  {
    href: '/hub/news',
    icon: Newspaper,
    title: 'Education news',
    desc: 'Admissions, campus news, scholarships and exam updates written for Nigerian students.',
  },
  {
    href: '/hub/premium',
    icon: Sparkles,
    title: 'Hub Premium',
    desc: 'Bigger AI and mock-exam allowances, an expanded question library and advanced analytics.',
  },
];

export default function HubHomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="px-4 pb-16 pt-14 text-center sm:pt-20 lg:px-5">
        <div className="mx-auto max-w-[1000px]">
          <span className="jt-tag">
            <Sparkles size={14} className="text-[#2563eb]" />
            Smart Campus Student Hub
          </span>
          <h1 className="mt-6 text-[clamp(2.4rem,8vw,5rem)] font-black leading-[0.95] tracking-[-0.05em] text-[#19171c]">
            Pass your exams.
            <br />
            <span className="text-[#2563eb]">Plan your future.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-8 font-medium text-[#2d2933]">
            Everything a Nigerian secondary school student needs in one place — exam updates,
            past questions, CBT practice and the right institutions for your next step.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/hub/register" className="jt-btn jt-btn-violet jt-btn-bold jt-btn-lg">
              Create a free account
            </Link>
            <Link href="/hub/cbt" className="jt-btn jt-btn-outline jt-btn-bold jt-btn-lg">
              Try CBT practice
            </Link>
          </div>
          <p className="mt-4 text-[13px] font-semibold text-[#6e6e73]">
            Free to start · Built for SS1–SS3 and JAMB candidates
          </p>
        </div>
      </section>

      {/* Modules */}
      <section className="px-4 pb-16 lg:px-5">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#2563eb]">What's inside</p>
              <h2 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#19171c]">
                Six tools for your exam journey
              </h2>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map(({ href, icon: Icon, title, desc }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col rounded-[1.75rem] border border-[#e5e4e7] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d7d7db] hover:shadow-[0_28px_60px_-34px_rgba(25,23,28,0.4)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb]">
                    <Icon size={20} />
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="text-[#c3c3c6] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563eb]"
                  />
                </div>
                <h2 className="mt-5 text-[18px] font-extrabold tracking-[-0.02em] text-[#19171c] transition-colors group-hover:text-[#2563eb]">
                  {title}
                </h2>
                <p className="mt-2 text-[14px] leading-6 font-medium text-[#2d2933]">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 lg:px-5">
        <div className="mx-auto max-w-[1240px]">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#19171c] px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-black leading-[1.02] tracking-[-0.04em] text-white">
              Start preparing today.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-7 font-medium text-white/70">
              Create your free student account, save your progress and get ready for JAMB, WAEC and NECO.
            </p>
            <Link
              href="/hub/register"
              className="jt-btn jt-btn-bold mt-8 bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
            >
              Create my account
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
