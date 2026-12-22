'use client';
import { CheckCircle } from 'lucide-react';
import { Reveal } from './Reveal';
import type { DemoForm } from '@/types/landing';

interface ContactSectionProps {
  sent: boolean;
  form: DemoForm;
  setForm: React.Dispatch<React.SetStateAction<DemoForm>>;
  submit: (e: React.FormEvent) => void;
}

export function ContactSection({ sent, form, setForm, submit }: ContactSectionProps) {
  return (
    <section id="contact" className="py-24 md:py-32 px-4 lg:px-5 bg-[#fbfbfb] border-y border-[#e5e4e7]">
      <div className="max-w-[1360px] mx-auto grid md:grid-cols-2 gap-12 items-start">
        <Reveal variant="left">
          <span className="jt-tag">Free demo</span>
          <h2 className="mt-5 text-[clamp(2.1rem,4vw,3.5rem)] font-extrabold leading-[1.0] tracking-[-0.04em] text-[#19171c]">
            See Smart Campus<br />in action
          </h2>
          <p className="mt-5 text-[17px] leading-8 text-[#2d2933] font-medium max-w-md">
            We&apos;ll set up a live walkthrough tailored to your school — free, no commitment.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 max-w-md">
            <img src="/images/sc1.avif" alt="" className="col-span-2 h-44 w-full rounded-2xl object-cover border border-[#e5e4e7]" />
            <img src="/images/sc4.avif" alt="" className="h-28 w-full rounded-2xl object-cover border border-[#e5e4e7]" />
            <img src="/images/sc8.avif" alt="" className="h-28 w-full rounded-2xl object-cover border border-[#e5e4e7]" />
          </div>
        </Reveal>

        <Reveal variant="right" delay={0.08} className="w-full">
          {sent ? (
            <div className="rounded-[1.75rem] border border-[#e5e4e7] bg-white p-12 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#dbeafe] flex items-center justify-center">
                <CheckCircle size={26} className="text-[#2563eb]" />
              </div>
              <p className="font-extrabold text-xl tracking-[-0.02em] text-[#19171c]">Request sent!</p>
              <p className="text-[#2d2933] font-medium text-[15px]">We&apos;ll be in touch within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-[1.75rem] border border-[#e5e4e7] bg-white p-7 md:p-9 space-y-4">
              <div>
                <h3 className="font-extrabold text-[21px] tracking-[-0.02em] text-[#19171c]">Request a free demo</h3>
                <p className="mt-1 text-[14px] text-[#2d2933] font-medium">Fill in your details and we&apos;ll reach out.</p>
              </div>
              {([
                { k: 'name',   p: 'Your name',      r: true,  t: 'text' },
                { k: 'school', p: 'School name',    r: true,  t: 'text' },
                { k: 'email',  p: 'Email address',  r: true,  t: 'email' },
                { k: 'phone',  p: 'Phone number',   r: false, t: 'tel' },
              ] as const).map(({ k, p, r, t }) => (
                <input
                  key={k}
                  type={t}
                  required={r}
                  placeholder={`${p}${r ? ' *' : ''}`}
                  value={form[k]}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                  className="w-full rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3.5 text-[15px] text-[#19171c] placeholder-[#97979b] focus:outline-none focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-[#2563eb]/10 transition-all"
                />
              ))}
              <button type="submit" className="jt-btn jt-btn-violet w-full">
                Request free demo
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
