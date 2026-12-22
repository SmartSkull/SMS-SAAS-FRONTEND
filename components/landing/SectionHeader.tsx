'use client';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  /** Dark section styling (light text) */
  dark?: boolean;
  /** Left-aligned (for side-by-side layouts) or centered (default) */
  align?: 'center' | 'left';
}

export function SectionHeader({ eyebrow, title, subtitle, dark, align = 'center' }: SectionHeaderProps) {
  const centered = align === 'center';
  return (
    <Reveal className={`mb-14 ${centered ? 'text-center' : 'text-left'}`}>
      <div className={centered ? 'flex justify-center' : ''}>
        <span className={`jt-tag ${dark ? 'jt-tag-dark' : ''}`}>{eyebrow}</span>
      </div>

      <h2 className={`mt-6 text-[clamp(2.75rem,5.8vw,4.75rem)] font-black leading-[0.95] tracking-[-0.045em] ${dark ? 'text-white' : 'text-[#141414]'}`}>
        {title}
      </h2>

      {subtitle && (
        <p className={`mt-6 text-[18px] md:text-[20px] leading-8 font-semibold ${dark ? 'text-white/85' : 'text-[#2d2933]'} ${centered ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
