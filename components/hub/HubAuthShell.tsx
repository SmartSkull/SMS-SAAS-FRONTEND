import type { ReactNode } from 'react';

export function HubAuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#fbfbfb] px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[460px]">
        <div className="rounded-[2rem] border border-[#e5e4e7] bg-white p-6 shadow-[0_28px_70px_-44px_rgba(25,23,28,0.4)] sm:p-9">
          <span className="jt-tag text-[12px]">Student Hub</span>
          <h1 className="mt-4 text-[clamp(1.7rem,4vw,2.1rem)] font-black leading-[1.05] tracking-[-0.03em] text-[#19171c]">
            {title}
          </h1>
          {subtitle && <p className="mt-2 text-[14px] leading-6 font-medium text-[#6e6e73]">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
        {footer && (
          <div className="mt-5 text-center text-[14px] font-medium text-[#6e6e73]">{footer}</div>
        )}
      </div>
    </div>
  );
}
