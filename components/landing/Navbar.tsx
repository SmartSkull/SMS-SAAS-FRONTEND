'use client';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';

interface NavbarProps {
  scrolled: boolean;
  menu: boolean;
  setMenu: (v: boolean | ((p: boolean) => boolean)) => void;
  overHero?: boolean;
}

const NAV: [string, string][] = [
  ['Campus Explorer', '/campus'],
  ['Features', '/features'],
  ['Pricing', '/#pricing'],
  ['How it works', '/how-it-works'],
  ['Contact', '/reach-us'],
];

export function Navbar({ scrolled, menu, setMenu, overHero = false }: NavbarProps) {
  // Over a dark/image hero the bar stays transparent until the page scrolls,
  // so its text has to be white until the white bar appears.
  const light = overHero && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/85 backdrop-blur-xl border-b border-[#e5e4e7]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 lg:px-5 h-[68px] flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 select-none shrink-0">
          <img src="/images/logo2.png" alt="Smart Campus" className="h-9 w-9 rounded-lg object-cover" />
          <span className={`text-[17px] font-extrabold tracking-[-0.02em] transition-colors ${light ? 'text-white' : 'text-[#19171c]'}`}>Smart Campus</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          {NAV.map(([l, h]) => (
            <a
              key={l}
              href={h}
              className={`px-3.5 py-2 text-[14px] font-medium rounded-full transition-colors ${
                light
                  ? 'text-white/85 hover:text-white hover:bg-white/10'
                  : 'text-[#2d2933] hover:text-[#19171c] hover:bg-[#f2f1f3]'
              }`}
            >
              {l}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/school"
            className={`px-3 py-2 text-[14px] font-medium transition-colors ${
              light ? 'text-white/85 hover:text-white' : 'text-[#2d2933] hover:text-[#19171c]'
            }`}
          >
            Log in
          </Link>
          <a
            href="/get-a-demo"
            className={`jt-btn jt-btn-sm ${light ? 'bg-white/10 text-white border border-white/40 backdrop-blur hover:bg-white/20' : 'jt-btn-outline'}`}
          >
            Get a demo
          </a>
          <Link
            href="/school/register"
            className={`jt-btn jt-btn-sm jt-btn-bold ${light ? 'bg-white text-[#19171c] hover:bg-white/90' : 'jt-btn-dark'}`}
          >
            Register
          </Link>
        </div>

        <button
          type="button"
          className={`md:hidden p-2 -mr-2 transition-colors ${light ? 'text-white' : 'text-[#19171c]'}`}
          onClick={() => setMenu(v => !v)}
          aria-label="Toggle navigation"
        >
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div
        className="md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white"
        style={{
          maxHeight: menu ? '380px' : '0px',
          opacity: menu ? 1 : 0,
          borderBottom: menu ? '1px solid #e5e4e7' : 'none',
        }}
      >
        <div className="px-6 pb-6 pt-1 flex flex-col">
          {NAV.map(([l, h]) => (
            <a
              key={l}
              href={h}
              onClick={() => setMenu(false)}
              className="py-3.5 text-[15px] font-medium text-[#2d2933] border-b border-[#f2f1f3]"
            >
              {l}
            </a>
          ))}
          <div className="flex gap-2 pt-5">
            <Link href="/school" onClick={() => setMenu(false)} className="jt-btn jt-btn-sm jt-btn-outline flex-1">
              Log in
            </Link>
            <Link href="/school/register" onClick={() => setMenu(false)} className="jt-btn jt-btn-sm jt-btn-violet flex-1">
              Register
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
