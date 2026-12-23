'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, BookmarkCheck, MapPin, Search } from 'lucide-react';
import {
  INSTITUTIONS,
  INSTITUTION_TYPES,
  type InstitutionType,
} from '@/lib/hubInstitutions';
import { StarRating } from './StarRating';

export function InstitutionsDirectory() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'All' | InstitutionType>('All');
  const [state, setState] = useState('All');
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const states = useMemo(
    () => Array.from(new Set(INSTITUTIONS.map(i => i.state))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INSTITUTIONS.filter(inst => {
      if (type !== 'All' && inst.type !== type) return false;
      if (state !== 'All' && inst.state !== state) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.shortName.toLowerCase().includes(q) ||
        inst.city.toLowerCase().includes(q) ||
        inst.state.toLowerCase().includes(q) ||
        inst.courses.some(c => c.name.toLowerCase().includes(q))
      );
    });
  }, [query, type, state]);

  const toggleSaved = (slug: string) => {
    setSaved(prev => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#97979b]" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search institution, city or course…"
                className="w-full rounded-full border border-[#e5e4e7] bg-[#fbfbfb] py-3 pl-11 pr-4 text-[14px] font-medium text-[#19171c] placeholder-[#97979b] outline-none transition-all focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-[#2563eb]/10"
              />
            </div>
            <select
              value={state}
              onChange={e => setState(e.target.value)}
              aria-label="Filter by state"
              className="rounded-full border border-[#e5e4e7] bg-[#fbfbfb] px-5 py-3 text-[14px] font-bold text-[#19171c] outline-none focus:border-[#2563eb]"
            >
              <option value="All">All states</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', ...INSTITUTION_TYPES] as Array<'All' | InstitutionType>).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                  type === t
                    ? 'bg-[#19171c] text-white'
                    : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db] hover:bg-[#fbfbfb]'
                }`}
              >
                {t === 'All' ? 'All types' : t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[13px] font-semibold text-[#6e6e73]">
        Showing <span className="font-bold text-[#19171c]">{filtered.length}</span> of {INSTITUTIONS.length} institutions
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-white p-10 text-center">
          <p className="text-[15px] font-semibold text-[#6e6e73]">
            No institutions match those filters. Try another course, type or state.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(inst => (
            <Link
              key={inst.slug}
              href={`/hub/institutions/${inst.slug}`}
              className="group relative flex flex-col rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d7d7db] hover:shadow-[0_28px_60px_-34px_rgba(25,23,28,0.4)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${inst.tint} text-[15px] font-black text-white`}>
                  {inst.initials}
                </span>
                <button
                  type="button"
                  aria-label={saved.has(inst.slug) ? 'Remove saved institution' : 'Save institution'}
                  onClick={e => {
                    e.preventDefault();
                    toggleSaved(inst.slug);
                  }}
                  className={`relative z-10 rounded-lg p-1.5 transition-colors ${
                    saved.has(inst.slug)
                      ? 'bg-[#dbeafe] text-[#2563eb]'
                      : 'text-[#97979b] hover:bg-[#f2f1f3] hover:text-[#19171c]'
                  }`}
                >
                  {saved.has(inst.slug) ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                </button>
              </div>

              <h3 className="mt-4 text-[17px] font-extrabold leading-[1.25] tracking-[-0.02em] text-[#19171c] transition-colors group-hover:text-[#2563eb]">
                {inst.name}
              </h3>
              <p className="mt-1 text-[12px] font-bold text-[#6e6e73]">{inst.shortName}</p>

              <p className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-[#2d2933]">
                <MapPin size={14} className="shrink-0 text-[#2563eb]" />
                {inst.city}, {inst.state}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#2d2933]">
                  {inst.type}
                </span>
              </div>

              <p className="mt-3 flex-1 text-[13px] leading-6 font-medium text-[#6e6e73] line-clamp-2">
                {inst.description}
              </p>

              <div className="mt-4 flex items-center gap-2 text-[12px] font-bold text-[#19171c]">
                <StarRating value={inst.rating} size={13} />
                <span>{inst.rating.toFixed(1)}</span>
                <span className="font-semibold text-[#6e6e73]">
                  ({inst.reviewsCount} review{inst.reviewsCount === 1 ? '' : 's'})
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {inst.courses.slice(0, 2).map(c => (
                  <span key={c.name} className="rounded-full bg-[#eff6ff] px-2.5 py-1 text-[11px] font-semibold text-[#1d4ed8]">
                    {c.name}
                  </span>
                ))}
                {inst.courses.length > 2 && (
                  <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#6e6e73]">
                    +{inst.courses.length - 2} more
                  </span>
                )}
              </div>

              <span className="mt-5 inline-flex items-center gap-1 border-t border-[#f2f1f3] pt-4 text-[13px] font-bold text-[#2563eb]">
                View profile
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
