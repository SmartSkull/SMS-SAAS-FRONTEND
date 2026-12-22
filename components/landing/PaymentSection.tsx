'use client';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';

export function PaymentSection() {
  return (
    <section className="py-12 md:py-16 px-4 lg:px-5 bg-white">
      <div className="max-w-[1360px] mx-auto rounded-[2rem] bg-[#19171c] overflow-hidden">
        <div className="grid md:grid-cols-2 items-center gap-10 p-8 md:p-16">
          <Reveal variant="right" className="md:order-2">
            <span className="jt-tag jt-tag-dark">Online payments</span>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.1rem)] font-extrabold leading-[1.0] tracking-[-0.04em] text-white">
              School fees paid in seconds
            </h2>
            <p className="mt-5 text-[17px] leading-8 text-white/85 font-medium">
              Students pay from their portal via Paystack. No queues. No manual records. QR-code receipts generated instantly.
            </p>
            <a href="#contact" className="jt-btn jt-btn-white mt-8">
              See it in action <ArrowRight size={16} />
            </a>
          </Reveal>

          <Reveal variant="left" delay={0.1} className="md:order-1 flex justify-center">
            <div className="rounded-[1.75rem] bg-white/5 p-8">
              <img src="/images/qrcode.svg" alt="QR code payment" className="w-full max-w-[250px] h-auto" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
