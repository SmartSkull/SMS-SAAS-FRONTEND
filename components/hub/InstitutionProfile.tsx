'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import {
  directionsUrl,
  type Institution,
  type InstitutionReview,
} from '@/lib/hubInstitutions';
import { StarRating } from './StarRating';

type TabKey = 'about' | 'courses' | 'admission' | 'reviews';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'about', label: 'About' },
  { key: 'courses', label: 'Courses & cut-off' },
  { key: 'admission', label: 'Admission' },
  { key: 'reviews', label: 'Student reviews' },
];

const CATEGORY_LABELS: { key: keyof InstitutionReview['ratings']; label: string }[] = [
  { key: 'academics', label: 'Academics' },
  { key: 'facilities', label: 'Facilities' },
  { key: 'support', label: 'Student support' },
  { key: 'value', label: 'Value for money' },
];

export function InstitutionProfile({ institution: inst }: { institution: Institution }) {
  const [tab, setTab] = useState<TabKey>('about');
  const [saved, setSaved] = useState(false);

  const avgRating = (key: keyof InstitutionReview['ratings']) => {
    if (!inst.reviews.length) return 0;
    const total = inst.reviews.reduce((sum, r) => sum + r.ratings[key], 0);
    return Math.round((total / inst.reviews.length) * 10) / 10;
  };

  return (
    <div className="px-4 py-10 sm:py-12 lg:px-5">
      <div className="mx-auto max-w-[1100px]">
        <Link
          href="/hub/institutions"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <ArrowLeft size={14} /> All institutions
        </Link>

        {/* Header card */}
        <div className="mt-5 rounded-[2rem] border border-[#e5e4e7] bg-white p-6 sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${inst.tint} text-[20px] font-black text-white`}>
                {inst.initials}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold text-[#2563eb]">{inst.type}</span>
                  <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#2d2933]">{inst.state} State</span>
                </div>
                <h1 className="mt-3 text-[clamp(1.7rem,4vw,2.5rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#19171c]">
                  {inst.name}
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-[#6e6e73]">
                  <span>{inst.shortName}</span>
                  <span>·</span>
                  <span>Established {inst.established}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} className="text-[#2563eb]" /> {inst.city}, {inst.state}
                  </span>
                </p>
                <div className="mt-3 flex items-center gap-2 text-[13px] font-bold text-[#19171c]">
                  <StarRating value={inst.rating} size={15} />
                  <span>{inst.rating.toFixed(1)}</span>
                  <span className="font-semibold text-[#6e6e73]">
                    ({inst.reviewsCount} review{inst.reviewsCount === 1 ? '' : 's'})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
              <a
                href={directionsUrl(inst)}
                target="_blank"
                rel="noopener noreferrer"
                className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm justify-center"
              >
                <Navigation size={14} /> Get directions
              </a>
              <a
                href={inst.website}
                target="_blank"
                rel="noopener noreferrer"
                className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm justify-center"
              >
                <ExternalLink size={14} /> Official website
              </a>
              <button
                type="button"
                onClick={() => setSaved(v => !v)}
                className={`jt-btn jt-btn-bold jt-btn-sm justify-center ${
                  saved
                    ? 'bg-[#dbeafe] text-[#2563eb] hover:bg-[#bfdbfe]'
                    : 'border border-[#e5e4e7] bg-white text-[#19171c] hover:bg-[#f2f1f3]'
                }`}
              >
                {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {saved ? 'Saved' : 'Save institution'}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-8 flex gap-2 overflow-x-auto border-t border-[#f2f1f3] pt-5">
            {TABS.map(t => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                  tab === t.key
                    ? 'bg-[#19171c] text-white'
                    : 'bg-[#f2f1f3] text-[#2d2933] hover:bg-[#e9e8ea]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Panels */}
        <div className="mt-5">
          {tab === 'about' && (
            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
                <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">About {inst.shortName}</h2>
                <p className="mt-3 text-[15px] leading-8 font-medium text-[#2d2933]">{inst.description}</p>
              </div>
              <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
                <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">Quick facts</h2>
                <dl className="mt-4 space-y-3 text-[14px]">
                  {[
                    ['Type', inst.type],
                    ['State', inst.state],
                    ['City', inst.city],
                    ['Established', String(inst.established)],
                    ['Address', inst.address],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 border-b border-[#f2f1f3] pb-3">
                      <dt className="shrink-0 font-semibold text-[#6e6e73]">{label}</dt>
                      <dd className="text-right font-bold text-[#19171c]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {tab === 'courses' && (
            <div className="space-y-4">
              <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">Courses</h2>
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-emerald-600">
                    <ShieldCheck size={14} /> Requirements sourced
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {inst.courses.map(course => (
                    <div key={course.name} className="rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-4">
                      <p className="text-[14px] font-extrabold tracking-[-0.01em] text-[#19171c]">{course.name}</p>
                      {course.cutoff ? (
                        <p className="mt-1.5 inline-flex rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold text-[#2563eb]">
                          Cut-off info: {course.cutoff}
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[12px] font-medium text-[#6e6e73]">Check official cut-off for your cycle</p>
                      )}
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[12px] font-medium text-[#97979b]">
                  Sample cut-off figures — always confirm the current cycle on the institution&apos;s official website.
                </p>
              </div>

              {inst.fees.length > 0 && (
                <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
                  <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">Published fee information</h2>
                  <div className="mt-4 space-y-3">
                    {inst.fees.map(fee => (
                      <div key={fee.label} className="rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">{fee.label}</p>
                        <p className="mt-1 text-[15px] font-extrabold text-[#19171c]">{fee.amount}</p>
                        <p className="mt-1.5 text-[12px] font-semibold text-[#6e6e73]">
                          {fee.session} · Source: {fee.source} · {fee.verifiedAt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'admission' && (
            <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#19171c]">Admission requirements</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck size={13} /> Verified Dec 2026
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {inst.admission.map(a => (
                  <div key={a.exam} className="rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-4">
                    <p className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#2563eb]">{a.exam}</p>
                    <p className="mt-1.5 text-[14px] leading-7 font-medium text-[#2d2933]">{a.requirement}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] font-medium text-[#97979b]">
                Admission requirements are set by the institution and can change per session. Always confirm on the official website before you apply.
              </p>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-4">
              <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Student rating</p>
                    <div className="mt-2 flex items-end gap-3">
                      <span className="text-[44px] leading-none font-black tracking-[-0.04em] text-[#19171c]">
                        {inst.rating.toFixed(1)}
                      </span>
                      <div className="pb-1">
                        <StarRating value={inst.rating} size={16} />
                        <p className="mt-1 text-[12px] font-semibold text-[#6e6e73]">
                          Based on {inst.reviewsCount} verified review{inst.reviewsCount === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {inst.reviews.length > 0 && (
                    <div className="w-full max-w-xs space-y-2.5">
                      {CATEGORY_LABELS.map(({ key, label }) => {
                        const value = avgRating(key);
                        return (
                          <div key={key}>
                            <div className="flex items-center justify-between text-[12px] font-bold text-[#19171c]">
                              <span>{label}</span>
                              <span className="tabular-nums text-[#6e6e73]">{value.toFixed(1)}</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#f2f1f3]">
                              <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${(value / 5) * 100}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {inst.reviews.length === 0 ? (
                <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-white p-8 text-center">
                  <p className="text-[15px] font-semibold text-[#6e6e73]">
                    No verified student reviews yet for {inst.shortName}.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {inst.reviews.map(review => (
                    <div key={review.id} className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[15px] font-extrabold tracking-[-0.01em] text-[#19171c]">{review.title}</p>
                          <p className="mt-1 text-[12px] font-semibold text-[#6e6e73]">
                            {review.author} · {review.program} · {review.date}
                          </p>
                        </div>
                        <div className="text-right">
                          <StarRating value={review.rating} size={14} />
                          {review.verified && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                              <CheckCircle2 size={12} /> Verified student
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="mt-3 text-[14px] leading-7 font-medium text-[#2d2933]">{review.text}</p>
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#f2f1f3] pt-4 sm:grid-cols-4">
                        {CATEGORY_LABELS.map(({ key, label }) => (
                          <div key={key} className="rounded-lg bg-[#fbfbfb] px-3 py-2">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6e6e73]">{label}</p>
                            <p className="text-[13px] font-black text-[#19171c]">{review.ratings[key].toFixed(1)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-[#fbfbfb] p-6 text-center">
                <p className="text-[14px] font-bold text-[#19171c]">Share your experience</p>
                <p className="mx-auto mt-1 max-w-md text-[13px] leading-6 font-medium text-[#6e6e73]">
                  Only verified students can publish reviews. Student identity is never shown publicly.
                </p>
                <button
                  type="button"
                  disabled
                  className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm mx-auto mt-4 cursor-not-allowed opacity-60"
                >
                  Write a review — verification required
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
