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
  ['Pricing', '/pricing'],
  ['How it works', '/how-it-works'],
  ['Contact', '/reach-us'],
];

export function Navbar({ scrolled, menu, setMenu }: NavbarProps) {
  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 bg-[#2563eb] transition-all duration-300 ${
        scrolled ? 'shadow-[0_2px_10px_rgba(11,20,26,0.22)]' : ''
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 lg:px-5 h-[68px] flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 select-none shrink-0">
          <img src="/images/logo2.png" alt="Smart Campus" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/25" />
          <span className="text-[17px] font-bold tracking-[-0.01em] text-white">Smart Campus</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          {NAV.map(([l, h]) => (
            <a
              key={l}
              href={h}
              className="px-3.5 py-2 text-[14px] font-medium text-white/90 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            >
              {l}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link href="/school" className="px-3 py-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors">
            Log in
          </Link>
          <a
            href="/get-a-demo"
            className="jt-btn jt-btn-sm border border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20"
          >
            Get a demo
          </a>
          <Link
            href="/school/register"
            className="jt-btn jt-btn-sm jt-btn-bold bg-white text-[#2563eb] hover:bg-white/90"
          >
            Register
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden text-white p-2 -mr-2 rounded-full hover:bg-white/10 transition-colors"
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
          borderBottom: menu ? '1px solid #e9edef' : 'none',
        }}
      >
        <div className="px-6 pb-6 pt-1 flex flex-col">
          {NAV.map(([l, h]) => (
            <a
              key={l}
              href={h}
              onClick={() => setMenu(false)}
              className="py-3.5 text-[15px] font-medium text-[#111b21] border-b border-[#e9edef]"
            >
              {l}
            </a>
          ))}
          <div className="flex gap-2 pt-5">
            <Link href="/school" onClick={() => setMenu(false)} className="jt-btn jt-btn-sm jt-btn-outline flex-1">
              Log in
            </Link>
            <Link href="/school/register" onClick={() => setMenu(false)} className="jt-btn jt-btn-sm jt-btn-violet jt-btn-bold flex-1">
              Register
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
