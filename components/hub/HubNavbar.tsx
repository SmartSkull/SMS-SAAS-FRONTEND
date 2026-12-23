'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { studentAuth } from '@/lib/studentAuth';

const NAV = [
  { label: 'Exams', href: '/hub/exams' },
  { label: 'Past questions', href: '/hub/past-questions' },
  { label: 'CBT', href: '/hub/cbt' },
  { label: 'Institutions', href: '/hub/institutions' },
  { label: 'News', href: '/hub/news' },
];

export function HubNavbar() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setLoggedIn(studentAuth.isLoggedIn());
  }, []);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e5e4e7] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-5">
        <Link href="/hub" className="flex min-w-0 items-center gap-2.5 select-none">
          <img src="/images/logo2.png" alt="Smart Campus" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
          <span className="truncate text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">
            Smart Campus
          </span>
          <span className="hidden shrink-0 rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#2563eb] sm:inline">
            Student Hub
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Student Hub sections">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-2 text-[14px] font-semibold transition-colors ${
                isActive(item.href)
                  ? 'bg-[#dbeafe] text-[#2563eb]'
                  : 'text-[#2d2933] hover:bg-[#f2f1f3] hover:text-[#19171c]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {loggedIn ? (
            <Link href="/hub/dashboard" className="jt-btn jt-btn-sm jt-btn-violet jt-btn-bold">
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/hub/login"
                className="hidden px-3 py-2 text-[14px] font-semibold text-[#2d2933] transition-colors hover:text-[#19171c] sm:inline"
              >
                Log in
              </Link>
              <Link href="/hub/register" className="jt-btn jt-btn-sm jt-btn-violet jt-btn-bold">
                <span className="hidden sm:inline">Create account</span>
                <span className="sm:hidden">Sign up</span>
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMenu(v => !v)}
            aria-label="Toggle navigation"
            aria-expanded={menu}
            className="-mr-1 rounded-lg p-2 text-[#19171c] transition-colors hover:bg-[#f2f1f3] lg:hidden"
          >
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div
        className="overflow-hidden border-b border-[#e5e4e7] bg-white transition-all duration-300 ease-in-out lg:hidden"
        style={{ maxHeight: menu ? '380px' : '0px', borderBottomWidth: menu ? '1px' : '0px', opacity: menu ? 1 : 0 }}
      >
        <nav className="px-4 pb-4 pt-1" aria-label="Student Hub sections mobile">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between border-b border-[#f2f1f3] py-3.5 text-[15px] font-semibold ${
                isActive(item.href) ? 'text-[#2563eb]' : 'text-[#2d2933]'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/hub/premium"
            className={`flex items-center justify-between border-b border-[#f2f1f3] py-3.5 text-[15px] font-semibold ${
              isActive('/hub/premium') ? 'text-[#2563eb]' : 'text-[#2d2933]'
            }`}
          >
            Hub Premium
          </Link>
        </nav>
      </div>
    </header>
  );
}
