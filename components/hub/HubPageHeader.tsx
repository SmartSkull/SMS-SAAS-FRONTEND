import type { ReactNode } from 'react';

export function HubPageHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-[#e5e4e7] bg-white">
      <div className="mx-auto max-w-[1240px] px-4 pb-9 pt-10 sm:pt-12 lg:px-5">
        <span className="jt-tag">{eyebrow}</span>
        <h1 className="mt-4 max-w-3xl text-[clamp(2rem,5vw,3.3rem)] font-black leading-[1.02] tracking-[-0.04em] text-[#19171c]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-[16px] leading-7 font-medium text-[#2d2933]">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}

export function PreviewNote() {
  return (
    <p className="mx-auto mt-10 max-w-2xl text-center text-[12px] font-medium text-[#97979b]">
      Preview interface — the content shown here is sample data while the live Student Hub modules are being built.
    </p>
  );
}
