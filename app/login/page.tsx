'use client';
import { useLogin } from '@/hooks/useLogin';
import { normalizeSchoolLogo, useSelectedSchool } from '@/hooks/useSelectedSchool';
import { getImageUrl } from '@/lib/api';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { AuthIllustration } from '@/components/ui/AuthIllustration';
// Voice assistant login paused for now:
// import { VoiceLoginModal } from '@/components/login/VoiceLoginModal';
import type { Role } from '@/types';
import { ChevronDown, Download, Eye, EyeOff, GraduationCap, Info, Mic, Search, Users, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const CATEGORIES: { id: Role; label: string }[] = [
  { id: 'student', label: 'Student' },
  { id: 'staff', label: 'Staff' },
  { id: 'admin', label: 'Admin' },
];

const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(249,250,251,0.8)',
  border: '1px solid rgba(229,231,235,0.8)',
};

const PANELS: Record<Role, { title: string; subtitle: string }> = {
  student: { title: 'Student Portal', subtitle: 'Check your results, timetable, fees and attendance in one place.' },
  staff: { title: 'Staff Portal', subtitle: 'Manage results, attendance, timetables and assignments in one place.' },
  admin: { title: 'Admin Dashboard', subtitle: 'Manage your school from one place.' },
};
const DEFAULT_PANEL = { title: 'Welcome to Smart Campus', subtitle: 'Select your category and sign in to your portal.' };

export default function LoginPage() {
  const { tab, switchTab, loading, form, setForm, loginId, setLoginId, suggestions, showSug, setShowSug, handleIdChange, handleSubmit } = useLogin();
  const { school, loading: schoolLoading } = useSelectedSchool();
  const { state: pwaState, install: pwaInstall } = usePWAInstall();
  // Follow the school's selected brand colour (indigo fallback until a school is chosen).
  const primary = school?.primaryColor || '#4f46e5';
  const gradient = `linear-gradient(135deg, ${primary} 0%, ${primary}b3 100%)`;
  const heroGradient = `linear-gradient(160deg, ${primary} 0%, color-mix(in srgb, ${primary} 62%, #000) 100%)`;
  const gradientShadow = `0 4px 20px ${primary}73`;
  const [showPw, setShowPw] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [idHintOpen, setIdHintOpen] = useState(false);
  // Voice assistant login paused for now:
  // const [voiceOpen, setVoiceOpen] = useState(false);
  // const [voicePrompted, setVoicePrompted] = useState(false);
  const sugRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/null/dashboard') {
      document.cookie = 'gka_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = 'gka_refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = 'gka_user=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = 'gka_role=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      window.location.replace('/login');
    }
  }, [pathname]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (sugRef.current && !sugRef.current.contains(event.target as Node)) setShowSug(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [setShowSug]);

  // Offer the install prompt as a modal as soon as the page loads and the
  // browser has made it installable (or on iOS, where the steps are manual).
  useEffect(() => {
    setInstallModalOpen(pwaState === 'ready' || pwaState === 'ios');
  }, [pwaState]);

  // Voice assistant login paused for now:
  // useEffect(() => {
  //   if (school && !installModalOpen && !voicePrompted) {
  //     setVoicePrompted(true);
  //     setVoiceOpen(true);
  //   }
  // }, [school, installModalOpen, voicePrompted]);

  const installModal = installModalOpen && (pwaState === 'ready' || pwaState === 'ios') ? (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Install Smart Campus app"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <img
            src="/images/logo2.png"
            alt="Smart Campus icon"
            className="w-12 h-12 rounded-xl object-cover border border-purple-100 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[#141414] font-extrabold text-base">Install Smart Campus</p>
            <p className="text-[#2d2933] text-sm font-medium mt-0.5">
              {pwaState === 'ios'
                ? 'Add it to your home screen for a faster, full-screen experience.'
                : 'Install for quick access — works offline, no app store required.'}
            </p>
          </div>
        </div>

        {pwaState === 'ios' && (
          <ol className="mt-4 space-y-1.5 text-sm text-gray-600">
            <li>1. Tap the <strong>Share</strong> button (⎋) in Safari&apos;s toolbar.</li>
            <li>2. Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong>.</li>
            <li>3. Tap <strong>&quot;Add&quot;</strong> to confirm.</li>
          </ol>
        )}

        <div className="mt-5 space-y-2">
          {pwaState === 'ready' && (
            <button
              type="button"
              onClick={() => { pwaInstall(); setInstallModalOpen(false); }}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all"
              style={{ background: gradient, boxShadow: gradientShadow }}
            >
              <Download size={16} />
              Install App
            </button>
          )}
          <button
            type="button"
            onClick={() => setInstallModalOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-bold text-sm transition-all border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <X size={16} />
            Remove
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (schoolLoading) {
    return (
      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: 'var(--school-primary, #ffffff)' }}
      />
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen w-full flex bg-white">
        {/* Left panel — choose a school */}
        <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col lg:p-8 lg:overflow-y-auto relative overflow-hidden">
          {/* Mobile hero — dark brand background above the form */}
          <div
            className="lg:hidden relative px-5 pt-6 pb-8 overflow-hidden"
            style={{ backgroundImage: heroGradient }}
          >
            <div className="mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-white/15">
                  <Search size={18} />
                </div>
                <div>
                  <p className="text-white font-extrabold text-sm">Smart Campus</p>
                  <p className="text-white/80 text-xs font-medium">School Portal</p>
                </div>
              </div>
            </div>

            <h1 className="text-white text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">Choose your school first</h1>
            <p className="text-white/85 text-sm font-medium">
              Your portal branding and login access are loaded from the selected school profile.
            </p>
          </div>

          <div className="w-full max-w-md mx-auto lg:my-auto px-5 pt-5 pb-8 lg:p-0 lg:py-10 relative z-10">
            <div className="hidden lg:block text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl text-white" style={{ background: gradient }}>
                <Search size={24} />
              </div>
              <h1 className="text-[#141414] text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">Choose your school first</h1>
              <p className="text-[#2d2933] text-sm font-medium">
                Your portal branding and login access are loaded from the selected school profile.
              </p>
            </div>

            <div className="mt-4 lg:mt-6 space-y-3">
              <Link
                href="/school"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all"
                style={{ background: gradient, boxShadow: gradientShadow }}
              >
                <Search size={16} />
                Search for school
              </Link>
            </div>
          </div>
        </div>

        {/* Right panel — gradient */}
        <div
          className="hidden lg:block lg:w-1/2 min-h-screen relative overflow-hidden rounded-l-[200px] border-y-[22px] border-transparent bg-clip-padding"
          style={{ backgroundImage: gradient }}
        >
          <AuthIllustration />
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="max-w-md text-center text-white">
              <h2 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-[-0.04em]">Smart Campus</h2>
              <p className="mt-4 text-lg xl:text-xl text-white/85">Find your school to open its portal.</p>
            </div>
          </div>
        </div>

        {installModal}
      </div>
    );
  }

  const logo = normalizeSchoolLogo(school.logo);
  const idLabel = tab === 'student' ? 'Student Name or ID' : tab === 'staff' ? 'Staff Name or ID' : tab === 'admin' ? 'Admin ID' : 'Name or ID';
  const idPlaceholder = tab === 'student' ? 'e.g. David Emmanuel' : tab === 'staff' ? 'e.g. John Smith or STF001' : tab === 'admin' ? 'e.g. ADM001' : 'Select a category first';
  const idHint = tab === 'student'
    ? 'Start typing at least 2 letters of the student’s name (or their ID) and pick your name from the list that appears.'
    : tab === 'staff'
    ? 'Start typing at least 2 letters of the staff member’s name (or their staff ID) and pick your account from the list that appears.'
    : tab === 'admin'
    ? 'Enter the Admin ID given to you by the school, e.g. ADM001.'
    : 'Select a category above first, then type a name or ID.';
  const panel = tab ? PANELS[tab] : DEFAULT_PANEL;

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left panel — login form */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col lg:p-8 lg:overflow-y-auto relative overflow-hidden">
        {/* Mobile hero — dark brand background above the form */}
        <div
          className="lg:hidden relative px-5 pt-6 pb-8 overflow-hidden"
          style={{ backgroundImage: heroGradient }}
        >
          {/* School header */}
          <div className="mb-5">
            <div className="flex items-center gap-3">
              {logo ? (
                <img src={logo} alt={`${school.name} logo`} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-white/15">
                  <GraduationCap size={18} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-white font-extrabold text-sm truncate">{school.name}</p>
                {school.slogan && <p className="text-white/80 text-xs font-medium truncate">{school.slogan}</p>}
              </div>
            </div>
          </div>

          <h1 className="text-white text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">
            Welcome back <span className="animate-wave">👋</span>
          </h1>
          <p className="text-white/85 text-sm font-medium">Enter your details to login</p>
        </div>

        <div className="w-full max-w-md mx-auto lg:my-auto px-5 pt-5 pb-8 lg:p-0 lg:py-10 relative z-10">
          {/* School header (desktop) */}
          <div className="hidden lg:block mb-8">
            <div className="flex items-center gap-3 mb-4">
              {logo ? (
                <img src={logo} alt={`${school.name} logo`} className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style={{ background: gradient }}>
                  <GraduationCap size={18} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[#141414] font-extrabold text-sm truncate">{school.name}</p>
                {school.slogan && <p className="text-[#2d2933] text-xs font-medium truncate">{school.slogan}</p>}
              </div>
            </div>
          </div>

          <h1 className="hidden lg:block text-[#141414] text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">
            Welcome back <span className="animate-wave">👋</span>
          </h1>
          <p className="hidden lg:block text-[#2d2933] text-sm font-medium mb-8">Enter your details to login</p>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category selector */}
            <div>
              <label htmlFor="login-category" className="text-xs font-bold uppercase tracking-wider block mb-2" style={{ color: primary }}>
                Select Category
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-white z-10"
                  style={{ background: gradient }}
                >
                  <Users size={16} />
                </span>
                <select
                  id="login-category"
                  value={tab}
                  onChange={(event) => switchTab(event.target.value as Role)}
                  required
                  className="w-full rounded-3xl pl-[3.75rem] pr-12 py-3.5 text-sm font-semibold appearance-none cursor-pointer focus:outline-none transition-all"
                  style={{
                    background: '#ffffff',
                    border: `2px solid ${tab ? primary : primary + '73'}`,
                    color: tab ? '#111827' : '#6b7280',
                    boxShadow: `0 4px 15px ${primary}33`,
                  }}
                  onFocus={(event) => {
                    event.currentTarget.style.borderColor = primary;
                    event.currentTarget.style.background = '#ffffff';
                    event.currentTarget.style.boxShadow = `0 0 0 4px ${primary}2e`;
                  }}
                  onBlur={(event) => {
                    event.currentTarget.style.borderColor = tab ? primary : primary + '73';
                    event.currentTarget.style.boxShadow = `0 4px 15px ${primary}33`;
                  }}
                >
                  <option value="" disabled>Select a category</option>
                  {CATEGORIES.map(({ id, label }) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
                <ChevronDown
                  size={18}
                  strokeWidth={2.5}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: primary }}
                />
              </div>
            </div>

            {/* ID Input */}
            <div>
              <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block mb-2">{idLabel}</label>
              <div className="relative" ref={sugRef}>
                <input
                  type="text"
                  placeholder={idPlaceholder}
                  value={form.id}
                  onChange={(event) => handleIdChange(event.target.value)}
                  onFocus={(event) => {
                    event.currentTarget.style.borderColor = primary;
                    event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
                    setIdHintOpen(true);
                    if (suggestions.length > 0) setShowSug(true);
                  }}
                  onBlur={(event) => {
                    event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                    event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
                    setIdHintOpen(false);
                  }}
                  required
                  autoComplete="off"
                  className="w-full rounded-3xl px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                  style={INPUT_STYLE}
                />
                {showSug && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 z-50 mt-2 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-xl">
                    {suggestions.map((s) => {
                      const isStaff = tab === 'staff';
                      const fullName = [s.firstname, s.lastname].filter(Boolean).join(' ');
                      const id = isStaff ? s.staff_id : s.student_id;
                      const subtitle = isStaff ? s.role : s.class;
                      const imgUrl = getImageUrl(s.image);
                      return (
                        <button
                          key={id}
                          type="button"
                          onMouseDown={() => {
                            // preserve the entered name for display, but store the selected unique ID for login
                            setForm((prev) => ({ ...prev, id: fullName }));
                            setLoginId(id);
                            setShowSug(false);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-indigo-50"
                        >
                          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                            {imgUrl ? (
                              <img src={imgUrl} alt={fullName} className="h-full w-full object-cover" />
                            ) : (
                              fullName.charAt(0).toUpperCase()
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-gray-900">{fullName}</span>
                            {subtitle && <span className="block truncate text-xs text-[#2d2933]">{subtitle}</span>}
                            <span className="block truncate text-xs font-mono text-gray-400">ID: {id}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {idHintOpen && (
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-snug text-[#2d2933]">
                  <Info size={13} className="mt-0.5 shrink-0" style={{ color: primary }} />
                  <span>{idHint}</span>
                </p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="text-[#2d2933] text-xs font-bold uppercase tracking-wider block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  required
                  className="w-full rounded-3xl px-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
                  style={INPUT_STYLE}
                  onFocus={(event) => {
                    event.currentTarget.style.borderColor = primary;
                    event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
                  }}
                  onBlur={(event) => {
                    event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                    event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((value) => !value)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Keep logged in & Forgot Password */}
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border border-gray-300 bg-white cursor-pointer"
                  style={{ accentColor: primary }}
                />
                <span className="text-gray-600 text-sm">Keep me logged in</span>
              </label>
              <button
                type="button"
                onClick={() => window.location.href = '/forgot-password'}
                className="text-sm font-semibold transition-colors hover:opacity-80"
                style={{ color: primary }}
              >
                Forgot Password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-3xl text-white font-extrabold text-sm transition-all disabled:opacity-50 mt-4"
              style={{ background: gradient, boxShadow: loading ? 'none' : gradientShadow }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying…
                  </span>
                : tab ? `Sign in as ${tab.charAt(0).toUpperCase() + tab.slice(1)}` : 'Sign in'}
            </button>

            {/* Voice assistant login paused for now:
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-bold text-sm transition-all border mt-2"
              style={{
                borderColor: `${primary}40`,
                color: primary,
                backgroundColor: `${primary}0a`,
              }}
            >
              <Mic size={16} />
              Login with voice assistant
            </button>
            */}

            {/* Change School Button */}
            <Link
              href="/school"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-bold text-sm transition-all border mt-2"
              style={{
                borderColor: `${primary}40`,
                color: primary,
                backgroundColor: `${primary}0a`,
              }}
            >
              <Search size={16} />
              Change School
            </Link>
          </form>
        </div>
      </div>

      {/* Right panel — gradient */}
      <div
        className="hidden lg:block lg:w-1/2 min-h-screen relative overflow-hidden rounded-l-[200px] border-y-[22px] border-transparent bg-clip-padding"
        style={{ backgroundImage: gradient }}
      >
        <AuthIllustration />
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="max-w-md text-center text-white">
            <h2 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-[-0.04em]">{panel.title}</h2>
            <p className="mt-4 text-lg xl:text-xl text-white/85">{panel.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Voice assistant login paused for now:
      <VoiceLoginModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        schoolSlug={school.slug}
        primary={primary}
        gradient={gradient}
        shadow={gradientShadow}
      />
      */}

      {installModal}
    </div>
  );
}
