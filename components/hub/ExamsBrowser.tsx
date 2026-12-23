'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  ANNOUNCEMENTS,
  EXAMS,
  type AnnouncementType,
  type ExamCode,
} from '@/lib/hubData';

const TYPES: Array<'All' | AnnouncementType> = [
  'All',
  'Registration',
  'Timetable',
  'Results',
  'Admission',
  'Announcement',
];

const TYPE_STYLES: Record<AnnouncementType, string> = {
  Announcement: 'bg-[#f2f1f3] text-[#2d2933]',
  Registration: 'bg-[#dbeafe] text-[#2563eb]',
  Timetable: 'bg-violet-100 text-violet-700',
  Results: 'bg-emerald-100 text-emerald-700',
  Admission: 'bg-amber-100 text-amber-700',
};

export function ExamsBrowser() {
  const [exam, setExam] = useState<'All' | ExamCode>('All');
  const [type, setType] = useState<'All' | AnnouncementType>('All');

  const filtered = useMemo(
    () =>
      ANNOUNCEMENTS.filter(
        a => (exam === 'All' || a.exam === exam) && (type === 'All' || a.type === type),
      ),
    [exam, type],
  );

  return (
    <div className="space-y-10">
      {/* Upcoming key dates */}
      <div>
        <h2 className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#6e6e73]">
          Upcoming examination windows
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMS.map(info => (
            <div key={info.code} className="rounded-[1.5rem] border border-[#e5e4e7] bg-[#fbfbfb] p-5">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${info.dotClass}`} />
                <p className="text-[15px] font-extrabold tracking-[-0.02em] text-[#19171c]">{info.name}</p>
                <span className="text-[11px] font-semibold text-[#6e6e73]">{info.full}</span>
              </div>
              <ul className="mt-4 space-y-3">
                {info.upcoming.map(u => (
                  <li key={u.label} className="flex items-start gap-2 text-[13px] leading-5">
                    <CalendarDays size={14} className="mt-0.5 shrink-0 text-[#2563eb]" />
                    <span>
                      <span className="block font-bold text-[#19171c]">{u.date}</span>
                      <span className="font-medium text-[#6e6e73]">{u.label}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...EXAMS.map(e => e.code)] as Array<'All' | ExamCode>).map(code => (
            <button
              key={code}
              type="button"
              onClick={() => setExam(code)}
              className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                exam === code
                  ? 'bg-[#19171c] text-white'
                  : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db] hover:bg-[#fbfbfb]'
              }`}
            >
              {code === 'All' ? 'All exams' : code}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors ${
                type === t
                  ? 'bg-[#dbeafe] text-[#2563eb]'
                  : 'bg-[#f2f1f3] text-[#6e6e73] hover:text-[#19171c]'
              }`}
            >
              {t === 'All' ? 'All types' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements */}
      {filtered.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-[#fbfbfb] p-10 text-center">
          <p className="text-[15px] font-semibold text-[#6e6e73]">
            No updates match those filters yet. Try a different exam or type.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map(a => {
            const examInfo = EXAMS.find(e => e.code === a.exam);
            return (
              <Link
                key={a.slug}
                href={`/hub/exams/${a.slug}`}
                className="group flex flex-col rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d7d7db] hover:shadow-[0_28px_60px_-34px_rgba(25,23,28,0.4)]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${examInfo?.badgeClass ?? 'bg-[#f2f1f3] text-[#2d2933]'}`}>
                    {a.exam}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${TYPE_STYLES[a.type]}`}>
                    {a.type}
                  </span>
                  {a.verified ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <ShieldCheck size={13} /> Verified source
                    </span>
                  ) : (
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-amber-600">
                      <ShieldAlert size={13} /> Unverified
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-[19px] font-extrabold leading-[1.25] tracking-[-0.02em] text-[#19171c] group-hover:text-[#2563eb] transition-colors">
                  {a.title}
                </h3>
                <p className="mt-2 flex-1 text-[14px] leading-6 font-medium text-[#2d2933]">{a.summary}</p>

                <div className="mt-5 flex items-center justify-between border-t border-[#f2f1f3] pt-4 text-[12px] font-semibold text-[#6e6e73]">
                  <span>{a.date} · {a.sourceName}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#2563eb]">
                    Read update
                    <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
