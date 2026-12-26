'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, GraduationCap, Users, Zap } from 'lucide-react';
import { Reveal } from './Reveal';

const STEPS = [
  {
    n: 'Step 1',
    t: 'Register your school',
    d: 'Create your profile — name, logo, brand colors and contact details.',
    icon: GraduationCap,
  },
  {
    n: 'Step 2',
    t: 'Add staff & students',
    d: 'Import or manually add records. Assign roles — admin, staff, student.',
    icon: Users,
  },
  {
    n: 'Step 3',
    t: 'Go live',
    d: 'Everyone logs in to their portal. Fees, transport and results — all running.',
    icon: Zap,
  },
];

const STEP_VIDEOS = [
  { src: '/videos/register-school.mp4', label: 'School registration preview' },
  { src: '/videos/add-staff-students.mp4', label: 'Add staff and students preview' },
  { src: '/videos/go-live.mp4', label: 'Go live preview' },
];

function StepVisual({ step }: { step: number }) {
  const video = STEP_VIDEOS[step] ?? STEP_VIDEOS[0];
  return (
    <div className="hiw-visual">
      <video
        className="pointer-events-none block aspect-[4/3] w-full select-none rounded-[1.15rem] bg-black object-cover sm:aspect-video"
        src={video.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={video.label}
      />
    </div>
  );
}

function SetupHeader({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? 'mb-7 text-center md:mb-9' : 'mb-14 text-center'}>
      <span className="jt-tag">Simple setup</span>
      <h2 className="mt-5 text-[clamp(1.95rem,4.3vw,3.9rem)] font-black leading-[0.96] tracking-[-0.045em] text-[#141414] md:mt-6">
        Up and running in minutes
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-[16px] leading-7 font-semibold text-[#2d2933] md:text-[19px] md:leading-8">
        Three simple steps to bring your whole school online.
      </p>
    </div>
  );
}

function StepCard({ step, index }: { step: (typeof STEPS)[number]; index: number }) {
  const Icon = step.icon;
  return (
    <article className="hiw-card group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#e5e4e7] bg-white p-5 sm:p-6 md:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="hiw-icon">
          <Icon size={20} strokeWidth={2.2} />
        </span>
        <span className="hiw-step-pill">{step.n}</span>
      </div>

      <h3 className="mt-5 text-[22px] font-extrabold leading-tight tracking-[-0.025em] text-[#19171c] md:mt-6">
        {step.t}
      </h3>
      <p className="mt-2.5 text-[15px] leading-7 font-medium text-[#2d2933]">{step.d}</p>

      <div className="mt-auto pt-7">
        <StepVisual step={index} />
      </div>
    </article>
  );
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function StaticHowItWorks() {
  return (
    <section id="how-it-works" className="hiw-section relative overflow-hidden py-16 md:py-24 px-4 lg:px-5">
      <div className="relative z-10 max-w-[1280px] mx-auto">
        <SetupHeader />
        <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
          {STEPS.map((step, i) => (
            <Reveal key={step.t} delay={i * 0.08} className="relative h-full">
              <StepCard step={step} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection({ staticMode = false }: { staticMode?: boolean } = {}) {
  if (staticMode) return <StaticHowItWorks />;
  return <ScrollHowItWorks />;
}

function ScrollHowItWorks() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [metric, setMetric] = useState({ card: 390, gap: 24 });
  const [compact, setCompact] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactQuery = window.matchMedia('(max-width: 1023px)');
    const sync = () => {
      setReducedMotion(motionQuery.matches);
      setCompact(compactQuery.matches);
    };
    sync();
    motionQuery.addEventListener('change', sync);
    compactQuery.addEventListener('change', sync);
    return () => {
      motionQuery.removeEventListener('change', sync);
      compactQuery.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    const measure = () => {
      const first = track.children[0] as HTMLElement | undefined;
      if (!first) return;
      const styles = window.getComputedStyle(track);
      const rawGap = parseFloat(styles.getPropertyValue('column-gap') || styles.getPropertyValue('gap') || '24');
      const gap = Number.isFinite(rawGap) ? rawGap : 24;
      const card = first.offsetWidth;
      setMetric(prev => (prev.card === card && prev.gap === gap ? prev : { card, gap }));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = wrap.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const next = scrollable > 0 ? clamp(-rect.top / scrollable) : 0;
      setProgress(next);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section id="how-it-works" className="hiw-section relative overflow-hidden py-24 md:py-32 px-4 lg:px-5">
        <div className="relative z-10 max-w-[1280px] mx-auto">
          <SetupHeader />
          <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
            {STEPS.map((step, i) => (
              <Reveal key={step.t} delay={i * 0.08} className="relative h-full">
                <StepCard step={step} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const stepDistance = metric.card + metric.gap;
  const p = progress;
  const activeStage = p < 0.24 ? 0 : p < 0.64 ? 1 : 2;
  const trackShift = compact
    ? stepDistance * (1 - activeStage)
    : stepDistance * ((STEPS.length - 1 - activeStage) / (STEPS.length - 1));

  const slideStyle = (index: number): CSSProperties => {
    const visible = index <= activeStage;
    if (compact) {
      return {
        opacity: visible ? 1 : 0,
        transform: `scale(${visible ? 1 : 0.96})`,
        pointerEvents: visible ? 'auto' : 'none',
      };
    }
    if (index === 0) return { opacity: 1 };
    return {
      opacity: visible ? 1 : 0,
      transform: visible
        ? 'translate3d(0, 0, 0) scale(1)'
        : `translate3d(${stepDistance * 0.28}px, 0, 0) scale(0.94)`,
      pointerEvents: visible ? 'auto' : 'none',
    };
  };

  const arrowOpacity = (index: number) => {
    if (compact) {
      if (index === 0) return activeStage === 1 ? 1 : 0;
      return activeStage === 2 ? 1 : 0;
    }
    if (index === 0) return activeStage >= 1 ? 1 : 0;
    return activeStage >= 2 ? 1 : 0;
  };

  return (
    <section id="how-it-works" className="hiw-section relative">
      <div ref={wrapRef} className="hiw-scroll">
        <div className="hiw-sticky">
          <div className="hiw-stage-shell">
            <SetupHeader compact />

            <div className="hiw-stage">
              <div
                ref={trackRef}
                className="hiw-track"
                style={{ transform: `translate3d(${trackShift}px, 0, 0)` }}
              >
                {STEPS.map((step, i) => (
                  <div key={step.t} className="hiw-slide" style={slideStyle(i)}>
                    <StepCard step={step} index={i} />
                    {i < STEPS.length - 1 && (
                      <span aria-hidden className="hiw-arrow" style={{ opacity: arrowOpacity(i) }}>
                        <ArrowRight size={16} />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="hiw-scroll-status">
              <span>{activeStage >= STEPS.length - 1 ? 'All steps ready' : 'Scroll to continue'}</span>
              <span className="hiw-progress-track" aria-hidden="true">
                <span style={{ width: `${Math.max(8, p * 100)}%` }} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
