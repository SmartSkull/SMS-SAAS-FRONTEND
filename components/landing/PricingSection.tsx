'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

type Tier = {
  id: string;
  key: string;
  name: string;
  description: string;
  price: number | null;
  priceUnit: string;
  period: string;
  popular: boolean;
  features: string[];
};

const FALLBACK: Tier[] = [
  {
    id: 'starter', key: 'starter', name: 'Starter',
    description: 'For smaller schools getting their everyday operations online.',
    price: null, priceUnit: 'student', period: 'per term', popular: false,
    features: ['Academic management', 'CBT exams', 'Online fee payments'],
  },
  {
    id: 'professional', key: 'professional', name: 'Professional',
    description: 'For growing nursery, primary and secondary schools.',
    price: null, priceUnit: 'student', period: 'per term', popular: true,
    features: ['Academic management', 'CBT exams', 'Online fee payments', 'Staff & payroll', 'Library system', 'Finance reports', 'Smart transport'],
  },
  {
    id: 'enterprise', key: 'enterprise', name: 'Enterprise',
    description: 'For larger schools with more complex requirements.',
    price: null, priceUnit: 'student', period: 'per term', popular: false,
    features: ['Academic management', 'CBT exams', 'Online fee payments', 'Staff & payroll', 'Library system', 'Finance reports', 'Smart transport', 'Live GPS tracking', 'Hostel management', 'Multi-campus management', 'Custom integrations & API', 'Priority onboarding & training'],
  },
];

export function PricingSection() {
  const [tiers, setTiers] = useState<Tier[]>(FALLBACK);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${BACKEND}/public/pricing`);
        if (!res.ok) return;
        const json = await res.json();
        if (alive && json?.success && Array.isArray(json.data) && json.data.length) {
          setTiers(json.data);
        }
      } catch {
        /* keep fallback tiers */
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <section id="pricing" className="py-20 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1240px] mx-auto">
        <SectionHeader
          eyebrow="Pricing"
          title={<>Plans that <span className="text-[#2563eb]">fit your school</span></>}
          subtitle="Three simple packages — from smaller schools to large campuses with complex needs. Every plan includes the core Smart Campus portal."
        />

        <div className="grid gap-6 md:grid-cols-3 md:items-stretch">
          {tiers.map((t, i) => (
            <Reveal key={t.key} delay={i * 0.08} className="h-full">
              <div
                className={`relative flex h-full flex-col rounded-[2rem] border p-7 md:p-8 ${
                  t.popular
                    ? 'border-transparent bg-[#19171c] text-white shadow-[0_40px_90px_-40px_rgba(25,23,28,0.6)]'
                    : 'border-[#e5e4e7] bg-[#fbfbfb]'
                }`}
              >
                {t.popular && (
                  <span className="absolute right-6 top-6 rounded-full bg-[#2563eb] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    Most popular
                  </span>
                )}

                <p className={`text-[13px] font-bold uppercase tracking-[0.18em] ${t.popular ? 'text-[#bfdbfe]' : 'text-[#2563eb]'}`}>
                  {t.name}
                </p>
                <p className={`mt-3 min-h-[48px] text-[15px] leading-6 font-medium ${t.popular ? 'text-white/70' : 'text-[#6e6e73]'}`}>
                  {t.description}
                </p>

                <div className="mt-6 flex flex-wrap items-end gap-x-1.5 gap-y-1">
                  {t.price != null ? (
                    <>
                      <span className="text-[clamp(2rem,3.4vw,2.5rem)] leading-none font-black tracking-[-0.04em]">
                        ₦{t.price.toLocaleString('en-NG')}
                      </span>
                      <span className={`pb-1 text-[13px] font-semibold ${t.popular ? 'text-white/60' : 'text-[#6e6e73]'}`}>
                        / {t.priceUnit === 'school' ? 'school' : 'student'}
                        {t.period ? ` · ${t.period}` : ''}
                      </span>
                    </>
                  ) : (
                    <span className="text-[clamp(2rem,3.4vw,2.5rem)] leading-none font-black tracking-[-0.04em]">
                      Custom pricing
                    </span>
                  )}
                </div>
                {t.price != null && t.priceUnit !== 'school' && (
                  <p className={`mt-2 text-[13px] font-medium ${t.popular ? 'text-white/60' : 'text-[#6e6e73]'}`}>
                    200 students ≈ ₦{(t.price * 200).toLocaleString('en-NG')} {t.period || 'per term'}
                  </p>
                )}
                {t.price == null && (
                  <p className={`mt-2 text-[13px] font-medium ${t.popular ? 'text-white/60' : 'text-[#6e6e73]'}`}>
                    Tailored to your school size — {t.period || 'request a quote'}.
                  </p>
                )}

                <Link
                  href="/school/register"
                  className={`jt-btn jt-btn-bold mt-6 w-full justify-center ${
                    t.popular ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]' : 'jt-btn-violet'
                  }`}
                >
                  Register your school
                </Link>

                <div className={`mt-7 border-t pt-6 ${t.popular ? 'border-white/10' : 'border-[#e5e4e7]'}`}>
                  <p className={`text-[11px] font-bold uppercase tracking-[0.16em] ${t.popular ? 'text-white/50' : 'text-[#97979b]'}`}>
                    What's included
                  </p>
                  <ul className="mt-4 space-y-3">
                    {t.features.map(f => (
                      <li
                        key={f}
                        className={`flex items-start gap-2.5 text-[14px] leading-5 font-semibold ${t.popular ? 'text-white/90' : 'text-[#19171c]'}`}
                      >
                        <CheckCircle2 size={16} className={`mt-0.5 shrink-0 ${t.popular ? 'text-[#60a5fa]' : 'text-[#2563eb]'}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                    {t.features.length === 0 && (
                      <li className={`text-[14px] font-medium ${t.popular ? 'text-white/50' : 'text-[#6e6e73]'}`}>
                        Features coming soon.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2} className="mt-10 text-center">
          <p className="text-[14px] font-semibold text-[#6e6e73]">
            Not sure which plan fits?{' '}
            <a href="/reach-us" className="text-[#2563eb] hover:text-[#1d4ed8] underline-offset-4 hover:underline">
              Talk to our team
            </a>{' '}
            and we'll help you choose.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
