'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  MonitorCheck,
  Newspaper,
  PencilLine,
  Sparkles,
} from 'lucide-react';
import { studentAuth } from '@/lib/studentAuth';
import { studentAuthApi, studentProfileApi } from '@/lib/studentApi';
import { CLASS_LEVEL_LABELS } from '@/lib/nigeriaStates';

type Profile = {
  firstName: string;
  lastName: string;
  schoolName: string;
  classLevel: string;
  state: string;
};

const MODULES = [
  { href: '/hub/cbt', icon: MonitorCheck, title: 'CBT practice', desc: 'Subject drills and full mock exams with instant marking.' },
  { href: '/hub/past-questions', icon: BookOpen, title: 'Past questions', desc: 'Questions by exam, subject, year and topic with explanations.' },
  { href: '/hub/institutions', icon: Building2, title: 'Institutions', desc: 'Universities, polytechnics and colleges with courses and directions.' },
  { href: '/hub/exams', icon: ClipboardCheck, title: 'Exam updates', desc: 'JAMB, WAEC, NECO and NABTEB updates from verified sources.' },
  { href: '/hub/news', icon: Newspaper, title: 'Education news', desc: 'Admissions, campus news and scholarship updates.' },
  { href: '/hub/premium', icon: Sparkles, title: 'Hub Premium', desc: 'Higher allowances, expanded library and advanced analytics.' },
];

export default function HubDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(() => {
    const u = studentAuth.getUser();
    return u
      ? {
          firstName: u.firstName,
          lastName: u.lastName,
          schoolName: u.schoolName,
          classLevel: u.classLevel,
          state: u.state,
        }
      : null;
  });
  const [email, setEmail] = useState(() => studentAuth.getUser()?.email ?? '');
  const [loading, setLoading] = useState(!profile);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await studentProfileApi.get();
        if (!alive) return;
        const data = res.data?.data;
        if (data?.profile) setProfile(data.profile);
        if (data?.email) setEmail(data.email);
      } catch {
        /* 401 handling is done by the api interceptor */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await studentAuthApi.logout(studentAuth.getRefreshToken());
    } catch {
      /* ignore — clearing cookies is enough */
    }
    studentAuth.clear();
    router.push('/hub');
  }

  const firstName = profile?.firstName || 'Student';
  const initials = profile
    ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
    : 'SH';

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#2563eb]">Dashboard</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.75rem)] font-black leading-[1.02] tracking-[-0.04em] text-[#19171c]">
            Welcome back, {firstName} 👋
          </h1>
          <p className="mt-2 text-[15px] font-medium text-[#6e6e73]">
            Pick up where you left off — practise, revise or explore institutions.
          </p>
        </div>
        <Link href="/hub/cbt" className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm">
          Start CBT practice <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main */}
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {MODULES.map(({ href, icon: Icon, title, desc }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d7d7db] hover:shadow-[0_24px_54px_-32px_rgba(25,23,28,0.35)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb]">
                    <Icon size={18} />
                  </span>
                  <ArrowUpRight
                    size={17}
                    className="text-[#c3c3c6] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563eb]"
                  />
                </div>
                <h2 className="mt-4 text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c] transition-colors group-hover:text-[#2563eb]">
                  {title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-6 font-medium text-[#2d2933]">{desc}</p>
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5">
            <div>
              <p className="text-[14px] font-extrabold tracking-[-0.01em] text-[#19171c]">Quick 5-question drill</p>
              <p className="mt-1 text-[13px] font-medium text-[#6e6e73]">
                A timed Mathematics practice session takes under 10 minutes.
              </p>
            </div>
            <Link href="/hub/cbt" className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm">
              Open CBT practice
            </Link>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2563eb] text-[15px] font-black text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">
                  {loading && !profile ? 'Loading…' : `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim() || 'Student'}
                </p>
                <p className="truncate text-[13px] font-medium text-[#6e6e73]">{email}</p>
              </div>
            </div>

            {profile && (
              <dl className="mt-5 space-y-3 border-t border-[#f2f1f3] pt-5 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-[#6e6e73]">Level</dt>
                  <dd className="font-bold text-[#19171c]">
                    {CLASS_LEVEL_LABELS[profile.classLevel] ?? (profile.classLevel || '—')}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-[#6e6e73]">State</dt>
                  <dd className="truncate font-bold text-[#19171c]">{profile.state || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-[#6e6e73]">School</dt>
                  <dd className="truncate text-right font-bold text-[#19171c]">{profile.schoolName || '—'}</dd>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-[13px] font-bold text-emerald-600">
                  <CheckCircle2 size={14} /> Email verified
                </div>
              </dl>
            )}

            <Link
              href="/hub/dashboard/profile"
              className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm mt-5 w-full justify-center"
            >
              <PencilLine size={14} /> Edit profile
            </Link>
          </div>

          <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold tracking-[-0.01em] text-[#19171c]">Your plan</p>
              <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#6e6e73]">
                Free
              </span>
            </div>
            <p className="mt-2 text-[13px] leading-6 font-medium text-[#6e6e73]">
              You are on the Free plan. Hub Premium adds higher AI and mock-exam allowances.
            </p>
            <Link href="/hub/premium" className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm mt-4 w-full justify-center">
              <Sparkles size={14} /> Explore Hub Premium
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="jt-btn jt-btn-bold jt-btn-sm w-full justify-center border border-[#e5e4e7] bg-white text-[#19171c] hover:bg-[#f2f1f3] disabled:opacity-60"
          >
            <LogOut size={14} /> {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </aside>
      </div>
    </div>
  );
}
