import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CalendarDays, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ANNOUNCEMENTS, EXAMS } from '@/lib/hubData';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ANNOUNCEMENTS.map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = ANNOUNCEMENTS.find(a => a.slug === slug);
  return { title: item ? `${item.title} — Student Hub` : 'Exam update — Student Hub' };
}

export default async function ExamUpdatePage({ params }: Props) {
  const { slug } = await params;
  const item = ANNOUNCEMENTS.find(a => a.slug === slug);
  if (!item) notFound();

  const examInfo = EXAMS.find(e => e.code === item.exam);
  const related = ANNOUNCEMENTS.filter(a => a.slug !== item.slug && a.exam === item.exam).slice(0, 2);

  return (
    <div className="bg-[#fbfbfb] px-4 py-10 sm:py-14 lg:px-5">
      <div className="mx-auto max-w-[820px]">
        <Link
          href="/hub/exams"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <ArrowLeft size={14} /> All exam updates
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${examInfo?.badgeClass ?? 'bg-[#f2f1f3] text-[#2d2933]'}`}>
            {item.exam}
          </span>
          <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#2d2933]">{item.type}</span>
          {item.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck size={13} /> Verified source
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
              <ShieldAlert size={13} /> Unverified
            </span>
          )}
        </div>

        <h1 className="mt-4 text-[clamp(1.9rem,4.6vw,2.8rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#19171c]">
          {item.title}
        </h1>
        <p className="mt-4 text-[14px] font-semibold text-[#6e6e73]">{item.date}</p>

        <article className="mt-8 space-y-4 rounded-[1.75rem] border border-[#e5e4e7] bg-white p-6 sm:p-9">
          {item.body.map((paragraph, i) => (
            <p key={i} className="text-[16px] leading-8 font-medium text-[#2d2933]">
              {paragraph}
            </p>
          ))}

          {item.keyDates && item.keyDates.length > 0 && (
            <div className="!mt-8 rounded-2xl border border-[#e5e4e7] bg-[#fbfbfb] p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6e6e73]">Key dates</p>
              <ul className="mt-3 space-y-2.5">
                {item.keyDates.map(d => (
                  <li key={d.label} className="flex items-start justify-between gap-4 text-[14px]">
                    <span className="font-semibold text-[#2d2933]">{d.label}</span>
                    <span className="flex shrink-0 items-center gap-1.5 text-right font-bold text-[#19171c]">
                      <CalendarDays size={14} className="text-[#2563eb]" /> {d.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="!mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#f2f1f3] pt-5 text-[13px]">
            <span className="font-semibold text-[#6e6e73]">
              Source: <span className="font-bold text-[#19171c]">{item.sourceName}</span>
            </span>
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm"
            >
              Visit official source <ArrowUpRight size={14} />
            </a>
          </div>
        </article>

        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#6e6e73]">
              More {item.exam} updates
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map(r => (
                <Link
                  key={r.slug}
                  href={`/hub/exams/${r.slug}`}
                  className="rounded-[1.25rem] border border-[#e5e4e7] bg-white p-5 transition-colors hover:border-[#bfdbfe]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">{r.type}</p>
                  <p className="mt-1.5 text-[15px] font-extrabold leading-6 tracking-[-0.01em] text-[#19171c]">{r.title}</p>
                  <p className="mt-2 text-[12px] font-semibold text-[#6e6e73]">{r.date}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
