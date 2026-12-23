'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Clock, Search } from 'lucide-react';
import { NEWS_ARTICLES, NEWS_CATEGORIES, type NewsCategory } from '@/lib/hubData';

export function NewsBrowser() {
  const [category, setCategory] = useState<'All' | NewsCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_ARTICLES.filter(a => {
      const matchesCat = category === 'All' || a.category === category;
      const matchesQuery =
        !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  const [featured, ...rest] = filtered;

  return (
    <div className="space-y-8">
      {/* Search + categories */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#97979b]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search education news…"
            className="w-full rounded-full border border-[#e5e4e7] bg-white py-3 pl-11 pr-4 text-[14px] font-medium text-[#19171c] placeholder-[#97979b] outline-none transition-all focus:border-[#2563eb] focus:ring-4 focus:ring-[#2563eb]/10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['All', ...NEWS_CATEGORIES] as Array<'All' | NewsCategory>).map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                category === cat
                  ? 'bg-[#19171c] text-white'
                  : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db] hover:bg-[#fbfbfb]'
              }`}
            >
              {cat === 'All' ? 'All news' : cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-white p-10 text-center">
          <p className="text-[15px] font-semibold text-[#6e6e73]">
            No articles found. Try a different search or category.
          </p>
        </div>
      ) : (
        <>
          {featured && (
            <Link
              href={`/hub/news/${featured.slug}`}
              className="group block overflow-hidden rounded-[2rem] bg-[#19171c] p-7 text-white transition-all duration-300 hover:-translate-y-0.5 sm:p-10"
            >
              <span className="rounded-full bg-[#2563eb] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                {featured.category}
              </span>
              <h2 className="mt-5 max-w-3xl text-[clamp(1.6rem,3.4vw,2.5rem)] font-black leading-[1.06] tracking-[-0.03em] text-white">
                {featured.title}
              </h2>
              <p className="mt-4 max-w-2xl text-[15px] leading-7 font-medium text-white/70">{featured.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-semibold text-white/60">
                <span>{featured.author}</span>
                <span>{featured.date}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} /> {featured.readTime}
                </span>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 text-[13px] font-bold text-[#bfdbfe]">
                Read article
                <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          )}

          {rest.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map(article => (
                <Link
                  key={article.slug}
                  href={`/hub/news/${article.slug}`}
                  className="group flex flex-col rounded-[1.5rem] border border-[#e5e4e7] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d7d7db] hover:shadow-[0_28px_60px_-34px_rgba(25,23,28,0.4)]"
                >
                  <span className="self-start rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold text-[#2563eb]">
                    {article.category}
                  </span>
                  <h3 className="mt-4 text-[17px] font-extrabold leading-[1.3] tracking-[-0.02em] text-[#19171c] transition-colors group-hover:text-[#2563eb]">
                    {article.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[14px] leading-6 font-medium text-[#2d2933]">{article.excerpt}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#f2f1f3] pt-4 text-[12px] font-semibold text-[#6e6e73]">
                    <span>{article.date}</span>
                    <span>{article.readTime}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
