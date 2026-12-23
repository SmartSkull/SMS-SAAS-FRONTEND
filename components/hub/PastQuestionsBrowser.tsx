'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, CheckCircle2, Flag, RotateCcw, XCircle } from 'lucide-react';
import {
  EXAM_YEARS,
  PAST_QUESTIONS,
  SUBJECTS,
  subjectName,
  type PastQuestion,
  type QuestionExam,
} from '@/lib/hubData';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const EXAM_FILTERS: Array<'All' | QuestionExam> = ['All', 'JAMB', 'WAEC', 'NECO'];

function QuestionCard({
  question,
  bookmarked,
  onToggleBookmark,
}: {
  question: PastQuestion;
  bookmarked: boolean;
  onToggleBookmark: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(false);

  const answered = selected !== null;
  const correct = answered && selected === question.answer;
  const showExplanation = answered || revealed;

  return (
    <article className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold text-[#2563eb]">
          {question.exam} {question.year}
        </span>
        <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#2d2933]">
          {question.topic}
        </span>
        <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#6e6e73]">
          {question.difficulty}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
            className={`rounded-lg p-1.5 transition-colors ${
              bookmarked ? 'bg-[#dbeafe] text-[#2563eb]' : 'text-[#97979b] hover:bg-[#f2f1f3] hover:text-[#19171c]'
            }`}
          >
            {bookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          </button>
          <button
            type="button"
            onClick={() => setReported(true)}
            disabled={reported}
            aria-label="Report question"
            className="rounded-lg p-1.5 text-[#97979b] transition-colors hover:bg-[#f2f1f3] hover:text-[#19171c] disabled:text-emerald-600"
            title={reported ? 'Reported — thank you' : 'Report incorrect question'}
          >
            <Flag size={16} />
          </button>
        </div>
      </div>

      <h3 className="mt-4 text-[16px] leading-7 font-extrabold tracking-[-0.01em] text-[#19171c]">
        {question.question.replace(/<[^>]+>/g, '')}
      </h3>

      <div className="mt-4 grid gap-2">
        {question.options.map((option, i) => {
          const isCorrectOption = i === question.answer;
          const isSelected = selected === i;
          let cls = 'border-[#e5e4e7] bg-[#fbfbfb] text-[#2d2933] hover:border-[#bfdbfe] hover:bg-white';
          let circle = 'bg-white text-[#2d2933] border border-[#e5e4e7]';
          if (showExplanation) {
            if (isCorrectOption) {
              cls = 'border-emerald-300 bg-emerald-50 text-emerald-900';
              circle = 'bg-emerald-600 text-white border-emerald-600';
            } else if (isSelected) {
              cls = 'border-red-200 bg-red-50 text-red-800';
              circle = 'bg-red-500 text-white border-red-500';
            } else {
              cls = 'border-[#f2f1f3] bg-white text-[#97979b]';
              circle = 'bg-[#f2f1f3] text-[#97979b] border-[#f2f1f3]';
            }
          } else if (isSelected) {
            cls = 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]';
            circle = 'bg-[#2563eb] text-white border-[#2563eb]';
          }
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSelected(i);
                setRevealed(true);
              }}
              className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] leading-6 font-semibold transition-colors ${cls}`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${circle}`}>
                {LETTERS[i]}
              </span>
              <span className="min-w-0">{option}</span>
              {showExplanation && isCorrectOption && (
                <CheckCircle2 size={16} className="ml-auto mt-0.5 shrink-0 text-emerald-600" />
              )}
              {showExplanation && isSelected && !isCorrectOption && (
                <XCircle size={16} className="ml-auto mt-0.5 shrink-0 text-red-500" />
              )}
            </button>
          );
        })}
      </div>

      {!answered && (
        <button
          type="button"
          onClick={() => setRevealed(v => !v)}
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2563eb] hover:text-[#1d4ed8]"
        >
          <RotateCcw size={13} /> {revealed ? 'Hide answer' : 'Show answer'}
        </button>
      )}

      {showExplanation && (
        <div className="mt-4 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-4">
          <p className="text-[12px] font-black uppercase tracking-[0.14em] text-[#6e6e73]">
            {answered ? (correct ? 'Correct — explanation' : 'Review the explanation') : 'Answer and explanation'}
          </p>
          <p className="mt-2 text-[14px] leading-7 font-medium text-[#2d2933]">{question.explanation}</p>
        </div>
      )}
    </article>
  );
}

export function PastQuestionsBrowser() {
  const [subject, setSubject] = useState<string>('all');
  const [exam, setExam] = useState<'All' | QuestionExam>('All');
  const [year, setYear] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAST_QUESTIONS.filter(question => {
      if (subject !== 'all' && question.subject !== subject) return false;
      if (exam !== 'All' && question.exam !== exam) return false;
      if (year !== 'All' && question.year !== year) return false;
      if (q && !`${question.question} ${question.topic}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [subject, exam, year, query]);

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search questions or topics…"
            className="w-full rounded-full border border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3 text-[14px] font-medium text-[#19171c] placeholder-[#97979b] outline-none transition-all focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-[#2563eb]/10 sm:max-w-md"
          />

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Exam</p>
            <div className="flex flex-wrap gap-2">
              {EXAM_FILTERS.map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setExam(e)}
                  className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                    exam === e
                      ? 'bg-[#19171c] text-white'
                      : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db] hover:bg-[#fbfbfb]'
                  }`}
                >
                  {e === 'All' ? 'All exams' : e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Year</p>
            <div className="flex flex-wrap gap-2">
              {['All', ...EXAM_YEARS].map(y => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                    year === y
                      ? 'bg-[#dbeafe] text-[#2563eb]'
                      : 'bg-[#f2f1f3] text-[#6e6e73] hover:text-[#19171c]'
                  }`}
                >
                  {y === 'All' ? 'Any year' : y}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Subject</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubject('all')}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                  subject === 'all'
                    ? 'bg-[#19171c] text-white'
                    : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db]'
                }`}
              >
                All subjects
              </button>
              {SUBJECTS.map(s => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => setSubject(s.slug)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                    subject === s.slug
                      ? 'bg-[#19171c] text-white'
                      : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-[#6e6e73]">
          Showing <span className="font-bold text-[#19171c]">{filtered.length}</span> of {PAST_QUESTIONS.length} questions
          {subject !== 'all' && <> · {subjectName(subject)}</>}
        </p>
        <Link href="/hub/cbt" className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm">
          Practise these questions in CBT
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-[#d7d7db] bg-white p-10 text-center">
          <p className="text-[15px] font-semibold text-[#6e6e73]">
            No questions match those filters. Try resetting the subject, exam or year.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(question => (
            <QuestionCard
              key={question.id}
              question={question}
              bookmarked={bookmarks.has(question.id)}
              onToggleBookmark={() => toggleBookmark(question.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
