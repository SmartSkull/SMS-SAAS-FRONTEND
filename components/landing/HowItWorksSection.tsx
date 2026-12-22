'use client';
import { ArrowRight, CheckCircle2, GraduationCap, Users, Zap } from 'lucide-react';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const STEPS = [
  { n: '01', t: 'Register your school', d: 'Create your profile — name, logo, brand colors and contact details.', icon: GraduationCap },
  { n: '02', t: 'Add staff & students',  d: 'Import or manually add records. Assign roles — admin, staff, student.',  icon: Users },
  { n: '03', t: 'Go live',               d: 'Everyone logs in to their portal. Fees, transport and results — all running.', icon: Zap },
];

function StepVisual({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#e5e4e7] bg-white p-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dbeafe] text-[12px] font-black text-[#2563eb]">SC</span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="h-2 w-3/4 rounded-full bg-[#e5e4e7]" />
          <div className="h-2 w-2/5 rounded-full bg-[#f2f1f3]" />
        </div>
        <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[10px] font-bold text-[#2563eb]">Live</span>
      </div>
    );
  }

  if (step === 1) {
    const ROWS = [
      { label: 'Admin',   tone: 'bg-[#dbeafe] text-[#2563eb]',   w: 'w-2/3' },
      { label: 'Staff',   tone: 'bg-[#bfdbfe] text-[#1d4ed8]',   w: 'w-1/2' },
      { label: 'Student', tone: 'bg-[#eff6ff] text-[#2563eb]',   w: 'w-3/5' },
    ];
    return (
      <div className="space-y-2.5 rounded-2xl border border-[#e5e4e7] bg-white p-3">
        {ROWS.map(({ label, tone, w }) => (
          <div key={label} className="flex items-center gap-2.5">
            <span className="h-6 w-6 shrink-0 rounded-full border border-[#e5e4e7] bg-[#fbfbfb]" />
            <span className={`h-2 rounded-full bg-[#e5e4e7] ${w}`} />
            <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${tone}`}>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <span className="flex items-center gap-1.5 rounded-xl border border-[#e5e4e7] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#19171c]">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Bus en route
      </span>
      <span className="flex items-center gap-1.5 rounded-xl border border-[#e5e4e7] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#19171c]">
        <CheckCircle2 size={12} className="text-[#2563eb]" /> Fees paid
      </span>
      <span className="flex items-center gap-1.5 rounded-xl border border-[#e5e4e7] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#19171c]">
        <CheckCircle2 size={12} className="text-[#2563eb]" /> Results out
      </span>
      <span className="flex items-center gap-1.5 rounded-xl border border-[#e5e4e7] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#19171c]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" /> 1,200 online
      </span>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          eyebrow="Simple setup"
          title={<>Up and running in minutes</>}
          subtitle="Three simple steps to bring your whole school online."
        />

        <div className="grid md:grid-cols-3 gap-4">
          {STEPS.map(({ n, t, d, icon: Icon }, i) => (
            <Reveal key={n} delay={i * 0.08} className="relative h-full">
              <div className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#e5e4e7] bg-[#fbfbfb] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#bfdbfe] hover:shadow-[0_24px_60px_-28px_rgba(37,99,235,0.35)]">
                {/* soft blue glow + ghost step number */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#dbeafe] opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-6 top-4 select-none text-[68px] font-black leading-none tracking-[-0.05em] text-[#19171c]/[0.05]"
                >
                  {n}
                </span>

                <div className="relative flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e5e4e7] bg-white text-[#2563eb] shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-[#bfdbfe]">
                    <Icon size={19} />
                  </span>
                </div>

                <h3 className="relative mt-8 text-[19px] font-extrabold tracking-[-0.02em] text-[#19171c]">{t}</h3>
                <p className="relative mt-2 text-[15px] leading-6 text-[#2d2933] font-medium">{d}</p>

                <div className="relative mt-auto pt-6">
                  <StepVisual step={i} />
                </div>
              </div>

              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute -right-[18px] top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e4e7] bg-white text-[#2563eb] shadow-sm md:flex"
                >
                  <ArrowRight size={15} />
                </span>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
