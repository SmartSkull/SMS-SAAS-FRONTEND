import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';

const COMPARISON: { feature: string; free: string | null; premium: string }[] = [
  { feature: 'Exam updates & alerts', free: 'Unlimited', premium: 'Unlimited + reminders' },
  { feature: 'Education news', free: 'Unlimited', premium: 'Unlimited' },
  { feature: 'Institution directory & directions', free: 'Unlimited', premium: 'Unlimited + saved lists' },
  { feature: 'Past questions', free: 'Selected sets', premium: 'Expanded licensed library' },
  { feature: 'Subject CBT practice', free: 'Limited per day', premium: 'Higher allowance' },
  { feature: 'Full mock examinations', free: 'Limited', premium: 'Unlimited mocks' },
  { feature: 'AI practice questions', free: 'Daily quota', premium: 'Higher quota' },
  { feature: 'AI answer explanations', free: 'Basic', premium: 'Expanded explanations' },
  { feature: 'Performance reports', free: 'Basic results', premium: 'Advanced analytics' },
  { feature: 'Extra revision tools', free: null, premium: 'Included' },
];

export const metadata = { title: 'Hub Premium — Student Hub' };

export default function HubPremiumPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="Hub Premium"
        title="Go further with Hub Premium"
        subtitle="Student Hub is free to use. Premium adds bigger AI and mock-exam allowances plus deeper performance analytics when you need more practice."
      />

      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1000px] space-y-8">
          {/* Plan cards */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col rounded-[2rem] border border-[#e5e4e7] bg-white p-7">
              <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#6e6e73]">Free</p>
              <p className="mt-4 text-[clamp(2rem,4vw,2.5rem)] leading-none font-black tracking-[-0.04em] text-[#19171c]">
                ₦0
              </p>
              <p className="mt-2 text-[13px] font-semibold text-[#6e6e73]">Always free for every student</p>
              <p className="mt-4 flex-1 text-[14px] leading-6 font-medium text-[#2d2933]">
                Exam updates, education news, the institution directory, selected past questions and basic CBT practice.
              </p>
              <Link href="/hub/register" className="jt-btn jt-btn-outline jt-btn-bold mt-6 w-full justify-center">
                Current plan
              </Link>
            </div>

            <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-[#19171c] p-7 text-white">
              <span className="absolute right-6 top-6 rounded-full bg-[#2563eb] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                Recommended
              </span>
              <p className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.18em] text-[#bfdbfe]">
                <Sparkles size={14} /> Premium
              </p>
              <p className="mt-4 text-[clamp(1.6rem,3.4vw,2.1rem)] leading-none font-black tracking-[-0.03em] text-white">
                Pricing coming soon
              </p>
              <p className="mt-2 text-[13px] font-semibold text-white/60">
                Flexible plans configured by Student Hub admins
              </p>
              <p className="mt-4 flex-1 text-[14px] leading-6 font-medium text-white/75">
                Higher AI and CBT allowances, unlimited mock exams, the expanded question library and advanced analytics.
              </p>
              <button
                type="button"
                disabled
                className="jt-btn jt-btn-bold mt-6 w-full cursor-not-allowed justify-center bg-white/15 text-white/70"
              >
                Upgrade — coming soon
              </button>
            </div>
          </div>

          {/* Comparison */}
          <div className="overflow-hidden rounded-[2rem] border border-[#e5e4e7] bg-white">
            <div className="grid grid-cols-[1fr_92px_110px] items-center gap-2 border-b border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3 text-[11px] font-black uppercase tracking-[0.1em] text-[#6e6e73] sm:grid-cols-[1fr_160px_200px] sm:px-6">
              <span>Feature</span>
              <span className="text-center">Free</span>
              <span className="text-center text-[#2563eb]">Premium</span>
            </div>
            {COMPARISON.map(row => (
              <div
                key={row.feature}
                className="grid grid-cols-[1fr_92px_110px] items-center gap-2 border-b border-[#f2f1f3] px-4 py-3.5 text-[13px] last:border-b-0 sm:grid-cols-[1fr_160px_200px] sm:px-6"
              >
                <span className="font-bold text-[#19171c]">{row.feature}</span>
                <span className="text-center font-semibold text-[#6e6e73]">
                  {row.free ?? <span className="text-[#c3c3c6]">—</span>}
                </span>
                <span className="flex items-center justify-center gap-1 text-center font-bold text-[#1d4ed8]">
                  <Check size={14} className="shrink-0 text-[#2563eb]" />
                  <span className="min-w-0">{row.premium}</span>
                </span>
              </div>
            ))}
          </div>

          <p className="text-center text-[13px] font-semibold text-[#6e6e73]">
            Already have an account?{' '}
            <Link href="/hub/dashboard" className="font-bold text-[#2563eb] hover:text-[#1d4ed8]">
              Manage your plan from your dashboard
            </Link>
          </p>

          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
