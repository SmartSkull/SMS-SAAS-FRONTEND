import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { NEWS_ARTICLES } from '@/lib/hubData';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return NEWS_ARTICLES.map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = NEWS_ARTICLES.find(a => a.slug === slug);
  return { title: article ? `${article.title} — Student Hub` : 'Education news — Student Hub' };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = NEWS_ARTICLES.find(a => a.slug === slug);
  if (!article) notFound();

  const related = NEWS_ARTICLES.filter(a => a.slug !== article.slug && a.category === article.category).slice(0, 2);
  const fallbackRelated =
    related.length > 0
      ? related
      : NEWS_ARTICLES.filter(a => a.slug !== article.slug).slice(0, 2);

  return (
    <div className="bg-[#fbfbfb] px-4 py-10 sm:py-14 lg:px-5">
      <div className="mx-auto max-w-[820px]">
        <Link
          href="/hub/news"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <ArrowLeft size={14} /> All education news
        </Link>

        <span className="mt-6 inline-block rounded-full bg-[#dbeafe] px-3 py-1 text-[11px] font-bold text-[#2563eb]">
          {article.category}
        </span>
        <h1 className="mt-4 text-[clamp(1.9rem,4.6vw,2.8rem)] font-black leading-[1.05] tracking-[-0.04em] text-[#19171c]">
          {article.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-[#6e6e73]">
          <span>{article.author}</span>
          <span>{article.date}</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {article.readTime}
          </span>
        </div>

        <article className="mt-8 space-y-4 rounded-[1.75rem] border border-[#e5e4e7] bg-white p-6 sm:p-9">
          <p className="text-[17px] leading-8 font-semibold text-[#19171c]">{article.excerpt}</p>
          {article.body.map((paragraph, i) => (
            <p key={i} className="text-[16px] leading-8 font-medium text-[#2d2933]">
              {paragraph}
            </p>
          ))}
          {article.sourceName && (
            <p className="!mt-8 border-t border-[#f2f1f3] pt-5 text-[13px] font-semibold text-[#6e6e73]">
              Source: <span className="font-bold text-[#19171c]">{article.sourceName}</span>
            </p>
          )}
        </article>

        <div className="mt-10">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#6e6e73]">Keep reading</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fallbackRelated.map(r => (
              <Link
                key={r.slug}
                href={`/hub/news/${r.slug}`}
                className="rounded-[1.25rem] border border-[#e5e4e7] bg-white p-5 transition-colors hover:border-[#bfdbfe]"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">{r.category}</p>
                <p className="mt-1.5 text-[15px] font-extrabold leading-6 tracking-[-0.01em] text-[#19171c]">{r.title}</p>
                <p className="mt-2 text-[12px] font-semibold text-[#6e6e73]">{r.date} · {r.readTime}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
