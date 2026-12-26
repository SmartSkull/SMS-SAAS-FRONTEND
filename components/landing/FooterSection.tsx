'use client';
import Link from 'next/link';
import { Reveal } from './Reveal';

export function PhotoBreak() {
  return (
    <section className="relative h-[50vh] overflow-hidden">
      <img src="/images/studentgroup2.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-[#19171c]/70" />
      <div className="relative z-10 h-full flex items-center justify-center text-center px-6">
        <Reveal>
          <p className="text-white/60 text-[13px] font-medium tracking-[0.08em] uppercase mb-4">Trusted by schools across Nigeria</p>
          <h2 className="text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.0] tracking-[-0.04em] text-white">
            Built for students<br />
            <span className="text-white/60">who deserve the best.</span>
          </h2>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="py-24 md:py-32 px-4 lg:px-5 bg-white">
      <div className="max-w-[1100px] mx-auto text-center">
        <Reveal>
          <h2 className="text-[clamp(2.5rem,6vw,4.5rem)] font-black leading-[0.97] tracking-[-0.04em] text-[#19171c]">
            Join Smart Campus today
          </h2>
          <p className="mt-5 text-[17px] leading-7 text-[#2d2933] font-medium max-w-lg mx-auto">
            Your school must be registered before staff and students can log in.
          </p>
          <div className="mt-9 flex flex-wrap gap-3 justify-center">
            <Link href="/school/register" className="jt-btn jt-btn-violet jt-btn-bold">
              Register your school
            </Link>
            <Link href="/school" className="jt-btn jt-btn-dark">
              Access existing portal
            </Link>
            <a
              href="https://drive.google.com/uc?export=download&id=17d-QLydS0545Pu6cg0WpSgfjmyVTsAQU"
              target="_blank"
              rel="noreferrer"
              className="jt-btn jt-btn-outline"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Android app
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-white px-4 lg:px-5 pt-16 pb-10 border-t border-[#e5e4e7]">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row justify-between gap-12 mb-14">
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/images/logo2.png" alt="Smart Campus" className="h-10 w-10 rounded-lg object-cover" />
              <span className="text-[17px] font-extrabold tracking-[-0.02em] text-[#19171c]">Smart Campus</span>
            </Link>
            <p className="mt-4 text-[14px] leading-6 text-[#2d2933] font-medium">
              Complete school management platform for Nigerian schools.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 text-[14px]">
            <div>
              <p className="text-[#19171c] font-extrabold mb-4">Platform</p>
              {[['Features', '/features'], ['Pricing', '/pricing'], ['How it works', '/how-it-works'], ['Student Hub', '/hub'], ['Register', '/school/register']].map(([l, h]) => (
                <Link key={l} href={h} className="block py-1.5 text-[#6e6e73] hover:text-[#19171c] transition-colors">{l}</Link>
              ))}
            </div>
            <div>
              <p className="text-[#19171c] font-extrabold mb-4">Portal</p>
              {[['Log in', '/school'], ['Student portal', '/login'], ['Staff portal', '/login']].map(([l, h]) => (
                <Link key={l} href={h} className="block py-1.5 text-[#6e6e73] hover:text-[#19171c] transition-colors">{l}</Link>
              ))}
            </div>
            <div>
              <p className="text-[#19171c] font-extrabold mb-4">Contact</p>
              <a href="mailto:enquiries@smartcampusglobal.com.ng" className="block py-1.5 text-[#6e6e73] hover:text-[#19171c] transition-colors">Email us</a>
              <a href="https://wa.me/2347031882197" className="block py-1.5 text-[#6e6e73] hover:text-[#19171c] transition-colors">WhatsApp</a>
              <a href="tel:+2348000000000" className="block py-1.5 text-[#6e6e73] hover:text-[#19171c] transition-colors">Call us</a>
              <a
                href="https://drive.google.com/uc?export=download&id=17d-QLydS0545Pu6cg0WpSgfjmyVTsAQU"
                target="_blank"
                rel="noreferrer"
                className="block py-1.5 text-[#2563eb] hover:text-[#1d4ed8] transition-colors"
              >
                ↓ Download app
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#e5e4e7] pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#97979b]">
          <p>© {new Date().getFullYear()} Smart Campus.</p>
          <p>All rights reserved</p>
        </div>
      </div>
    </footer>
  );
}
