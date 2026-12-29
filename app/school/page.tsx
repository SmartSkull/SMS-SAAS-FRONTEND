'use client';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { normalizeSchoolLogo, saveSelectedSchool, searchSchools, useSelectedSchool } from '@/hooks/useSelectedSchool';
import { AuthIllustration } from '@/components/ui/AuthIllustration';
import type { SchoolProfile } from '@/types';
import { ArrowLeft, Building2, MapPin, Phone, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(249,250,251,0.8)',
  border: '1px solid rgba(229,231,235,0.8)',
};

export default function SchoolSearchPage() {
  const router = useRouter();
  const { school: currentSchool, loading: schoolLoading } = useSelectedSchool();
  // Follow the school's selected brand colour (indigo fallback until a school is chosen).
  const primary = currentSchool?.primaryColor || '#4f46e5';
  const gradient = `linear-gradient(135deg, ${primary} 0%, ${primary}b3 100%)`;
  const heroGradient = `linear-gradient(160deg, ${primary} 0%, color-mix(in srgb, ${primary} 62%, #000) 100%)`;
  const gradientShadow = `0 4px 20px ${primary}73`;
  const [query, setQuery] = useState('');
  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        setSchools(await searchSchools(query));
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const selectSchool = (school: SchoolProfile) => {
    saveSelectedSchool(school);
    router.push('/login');
  };

  if (schoolLoading) {
    return (
      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: 'var(--school-primary, #ffffff)' }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left panel — school search */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col lg:p-8 lg:overflow-y-auto relative overflow-hidden">
        {/* Mobile hero — dark brand background above the form */}
        <div
          className="lg:hidden relative px-5 pt-6 pb-8 overflow-hidden"
          style={{ backgroundImage: heroGradient }}
        >
          <Link
            href="/login"
            className="flex items-center gap-1.5 text-sm text-white/80 hover:text-white mb-6 transition-colors w-fit"
          >
            <ArrowLeft size={15} /> Back to login
          </Link>

          <div className="mb-5">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo2.png"
                alt="Smart Campus logo"
                className="w-10 h-10 rounded-xl object-cover flex-shrink-0 bg-white"
              />
              <div>
                <p className="text-white font-extrabold text-sm">Smart Campus</p>
                <p className="text-white/80 text-xs font-medium">School Portal</p>
              </div>
            </div>
          </div>

          <h1 className="text-white text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">Find your school</h1>
          <p className="text-white/85 text-sm font-medium">
            Search and select your school before signing in.
          </p>
        </div>

        <div className="w-full max-w-lg mx-auto lg:my-auto px-5 pt-5 pb-8 lg:p-0 lg:py-10 relative z-10">
          <Link
            href="/login"
            className="hidden lg:flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors w-fit"
          >
            <ArrowLeft size={15} /> Back to login
          </Link>

          {/* Header (desktop) */}
          <div className="hidden lg:block mb-8">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/images/logo2.png"
                alt="Smart Campus logo"
                className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
              />
              <div>
                <p className="text-[#141414] font-extrabold text-sm">Smart Campus</p>
                <p className="text-[#2d2933] text-xs font-medium">School Portal</p>
              </div>
            </div>
          </div>

          <h1 className="hidden lg:block text-[#141414] text-3xl font-black leading-[1.02] tracking-[-0.03em] mb-2">Find your school</h1>
          <p className="hidden lg:block text-[#2d2933] text-sm font-medium mb-8">
            Search and select your school before signing in. The portal will use the selected school information from the database.
          </p>

          <div className="relative mb-5 lg:mb-6">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by school name, city, state, or address"
              className="w-full rounded-3xl pl-12 pr-4 py-3.5 text-gray-900 text-sm placeholder-gray-400 focus:outline-none transition-all"
              style={INPUT_STYLE}
              onFocus={(event) => {
                event.currentTarget.style.borderColor = primary;
                event.currentTarget.style.background = 'rgba(241, 245, 249, 0.8)';
              }}
              onBlur={(event) => {
                event.currentTarget.style.borderColor = 'rgba(229, 231, 235, 0.8)';
                event.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)';
              }}
              autoFocus
            />
          </div>

          <div className="grid gap-3 max-h-[55vh] overflow-y-auto pr-1">
            {loading && (
              <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-gray-200 bg-white px-5 py-6">
                <DotLottieReact
                  src="https://lottie.host/2841ad02-f65d-4660-855b-5b4c22d6f88a/Ry3vJ3j6At.lottie"
                  loop
                  autoplay
                  className="h-28 w-28"
                />
                <p className="text-sm text-gray-500">Searching schools…</p>
              </div>
            )}

            {!loading && schools.length === 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500 lg:p-6">
                <p>No school found. Try a different name or location.</p>
                <Link
                  href="/school/register"
                  className="mt-4 inline-flex w-full justify-center rounded-3xl px-4 py-3 text-sm font-bold text-white transition-all lg:w-auto"
                  style={{ background: gradient, boxShadow: gradientShadow }}
                >
                  Register your school
                </Link>
              </div>
            )}

            {schools.map((school) => {
              const logo = normalizeSchoolLogo(school.logo);
              return (
                <button
                  key={school.slug}
                  type="button"
                  onClick={() => selectSchool(school)}
                  className="flex flex-col gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition-all hover:shadow-md lg:flex-row lg:items-center"
                  style={{ borderColor: 'rgba(229,231,235,0.8)' }}
                  onMouseEnter={(event) => { event.currentTarget.style.borderColor = primary; }}
                  onMouseLeave={(event) => { event.currentTarget.style.borderColor = 'rgba(229,231,235,0.8)'; }}
                >
                  <div className="flex w-full items-start gap-3 lg:w-auto lg:items-center lg:gap-4">
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-white lg:h-16 lg:w-16"
                      style={{ backgroundColor: school.primaryColor || primary }}
                    >
                      {logo ? <img src={logo} alt="" className="h-full w-full rounded-xl object-cover" /> : <Building2 size={26} />}
                    </div>
                    <div className="min-w-0 flex-1 lg:hidden">
                      <h2 className="break-words text-base font-extrabold leading-snug text-[#141414]">{school.name}</h2>
                      {school.slogan && <p className="mt-1 text-sm leading-5 text-[#2d2933] font-medium">{school.slogan}</p>}
                    </div>
                  </div>

                  <div className="hidden min-w-0 flex-1 lg:block">
                    <h2 className="truncate text-base font-extrabold text-[#141414]">{school.name}</h2>
                    {school.slogan && <p className="mt-1 truncate text-sm text-[#2d2933] font-medium">{school.slogan}</p>}
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#2d2933]">
                      {school.location && <span className="inline-flex min-w-0 items-center gap-1"><MapPin size={13} className="shrink-0" /><span className="truncate">{school.location}</span></span>}
                      {school.telephone && <span className="inline-flex items-center gap-1"><Phone size={13} />{school.telephone}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-[#2d2933] lg:hidden">
                    {school.location && <span className="inline-flex min-w-0 items-center gap-1"><MapPin size={13} className="shrink-0" /><span className="break-words">{school.location}</span></span>}
                    {school.telephone && <span className="inline-flex items-center gap-1"><Phone size={13} />{school.telephone}</span>}
                  </div>

                  <span
                    className="inline-flex w-full justify-center rounded-full px-4 py-2 text-xs font-bold text-white cursor-pointer lg:w-auto lg:shrink-0"
                    style={{ backgroundColor: school.primaryColor || primary }}
                  >
                    Select
                  </span>
                </button>
              );
            })}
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
            <h2 className="text-4xl xl:text-5xl font-black leading-[0.98] tracking-[-0.04em]">Welcome to Smart Campus</h2>
            <p className="mt-4 text-lg xl:text-xl text-white/85">Find your school to open its portal.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
