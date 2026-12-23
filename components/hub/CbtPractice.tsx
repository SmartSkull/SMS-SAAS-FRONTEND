'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  MonitorCheck,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {
  DIFFICULTIES,
  FULL_MOCK_COMPOSITION,
  FULL_MOCK_DURATION_MIN,
  PAST_QUESTIONS,
  SUBJECTS,
  questionsForSubject,
  subjectName,
  type PastQuestion,
  type QuestionDifficulty,
} from '@/lib/hubData';

type Mode = 'practice' | 'mock';
type Stage = 'setup' | 'exam' | 'result';
type DifficultySetting = 'MIXED' | QuestionDifficulty;

interface SessionQuestion extends PastQuestion {
  sectionSubject: string;
}

interface ResultData {
  total: number;
  correct: number;
  score: number;
  timeUsedSec: number;
  questions: SessionQuestion[];
  answers: Record<string, number | null>;
  bySubject: { subject: string; correct: number; total: number }[];
  byTopic: { topic: string; correct: number; total: number }[];
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const PRACTICE_SUBJECTS = SUBJECTS.filter(s => PAST_QUESTIONS.some(q => q.subject === s.slug));
const COUNT_OPTIONS = [3, 5, 10];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function CbtPractice() {
  const [stage, setStage] = useState<Stage>('setup');
  const [mode, setMode] = useState<Mode>('practice');
  const [subject, setSubject] = useState('mathematics');
  const [topics, setTopics] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultySetting>('MIXED');
  const [questionCount, setQuestionCount] = useState(5);
  const [timed, setTimed] = useState(true);
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [instantFeedback, setInstantFeedback] = useState(true);

  // Exam state
  const [questions, setQuestions] = useState<SessionQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const startedAtRef = useRef<number>(0);
  const [result, setResult] = useState<ResultData | null>(null);

  const subjectQuestions = useMemo(() => questionsForSubject(subject), [subject]);
  const subjectTopics = useMemo(
    () => Array.from(new Set(subjectQuestions.map(q => q.topic))),
    [subjectQuestions],
  );
  const practicePool = useMemo(() => {
    let pool = subjectQuestions;
    if (topics.length) pool = pool.filter(q => topics.includes(q.topic));
    if (difficulty !== 'MIXED') pool = pool.filter(q => q.difficulty === difficulty);
    return pool;
  }, [subjectQuestions, topics, difficulty]);

  const activeQuestions = questions;
  const examTitle =
    mode === 'practice' ? `Subject practice · ${subjectName(subject)}` : 'Full mock exam';
  const answeredCount = activeQuestions.filter(q => answers[q.id] !== null && answers[q.id] !== undefined).length;
  const currentQuestion = activeQuestions[current];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] ?? null : null;
  const showInstantFeedback =
    mode === 'practice' && instantFeedback && currentAnswer !== null;

  const resetSetupDefaultsForSubject = (slug: string) => {
    setSubject(slug);
    setTopics([]);
    setDifficulty('MIXED');
  };

  const toggleTopic = (topic: string) => {
    setTopics(prev => (prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]));
  };

  const effectiveCount = Math.min(questionCount, practicePool.length);

  const startSession = () => {
    if (mode === 'practice') {
      const picked = shuffle(practicePool)
        .slice(0, questionCount)
        .map(q => ({ ...q, sectionSubject: q.subject }));
      if (!picked.length) return;
      setQuestions(picked);
      setSecondsLeft(timed ? durationMinutes * 60 : null);
    } else {
      const out: SessionQuestion[] = [];
      for (const section of FULL_MOCK_COMPOSITION) {
        const pool = shuffle(questionsForSubject(section.subject));
        if (!pool.length) continue;
        for (let i = 0; i < section.questionCount; i++) {
          const base = pool[i % pool.length];
          out.push({ ...base, id: `${base.id}-mock-${i}`, sectionSubject: section.subject });
        }
      }
      setQuestions(out);
      setSecondsLeft(FULL_MOCK_DURATION_MIN * 60);
    }
    setAnswers({});
    setFlagged(new Set());
    setCurrent(0);
    setConfirmOpen(false);
    setResult(null);
    startedAtRef.current = Date.now();
    setStage('exam');
  };

  const submitSession = useCallback(() => {
    if (!questions.length) return;
    const bySubjectMap = new Map<string, { correct: number; total: number }>();
    const byTopicMap = new Map<string, { correct: number; total: number }>();
    let correctCount = 0;

    for (const q of questions) {
      const given = answers[q.id] ?? null;
      const isEmpty = given === null || given === undefined;
      const isCorrect = !isEmpty && given === q.answer;
      if (isCorrect) correctCount++;
      const s = bySubjectMap.get(q.sectionSubject) ?? { correct: 0, total: 0 };
      s.total++;
      if (isCorrect) s.correct++;
      bySubjectMap.set(q.sectionSubject, s);
      const t = byTopicMap.get(q.topic) ?? { correct: 0, total: 0 };
      t.total++;
      if (isCorrect) t.correct++;
      byTopicMap.set(q.topic, t);
    }

    const elapsed = Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000));
    const resultData: ResultData = {
      total: questions.length,
      correct: correctCount,
      score: Math.round((correctCount / questions.length) * 100),
      timeUsedSec: elapsed,
      questions,
      answers,
      bySubject: Array.from(bySubjectMap.entries()).map(([s, v]) => ({ subject: s, ...v })),
      byTopic: Array.from(byTopicMap.entries()).map(([t, v]) => ({ topic: t, ...v })),
    };
    setResult(resultData);
    setConfirmOpen(false);
    setStage('result');
  }, [questions, answers]);

  // Countdown timer
  useEffect(() => {
    if (stage !== 'exam' || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      submitSession();
      return;
    }
    const id = setTimeout(() => setSecondsLeft(prev => (prev === null ? null : prev - 1)), 1000);
    return () => clearTimeout(id);
  }, [stage, secondsLeft, submitSession]);

  const selectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    if (showInstantFeedback) return; // locked once answered in instant feedback mode
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlagged(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const restart = () => {
    setStage('setup');
    setResult(null);
    setQuestions([]);
    setAnswers({});
    setFlagged(new Set());
    setSecondsLeft(null);
    setCurrent(0);
  };

  const retrySame = () => {
    startSession();
  };

  // ── Setup ────────────────────────────────────────────────────────────────
  if (stage === 'setup') {
    const canStart = mode === 'mock' ? true : practicePool.length > 0;

    return (
      <div className="space-y-6">
        {/* Mode */}
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode('practice')}
            className={`rounded-[1.5rem] border p-5 text-left transition-all ${
              mode === 'practice'
                ? 'border-[#2563eb] bg-[#eff6ff] ring-4 ring-[#2563eb]/10'
                : 'border-[#e5e4e7] bg-white hover:border-[#d7d7db]'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb]">
              <Target size={18} />
            </span>
            <h2 className="mt-4 text-[17px] font-extrabold tracking-[-0.02em] text-[#19171c]">Subject practice</h2>
            <p className="mt-1.5 text-[13px] leading-6 font-medium text-[#2d2933]">
              Pick one subject and optional topics, choose difficulty and duration, and get instant marking.
            </p>
          </button>
          <button
            type="button"
            onClick={() => setMode('mock')}
            className={`rounded-[1.5rem] border p-5 text-left transition-all ${
              mode === 'mock'
                ? 'border-[#2563eb] bg-[#eff6ff] ring-4 ring-[#2563eb]/10'
                : 'border-[#e5e4e7] bg-white hover:border-[#d7d7db]'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb]">
              <MonitorCheck size={18} />
            </span>
            <h2 className="mt-4 text-[17px] font-extrabold tracking-[-0.02em] text-[#19171c]">Full mock exam</h2>
            <p className="mt-1.5 text-[13px] leading-6 font-medium text-[#2d2933]">
              A multi-subject timed test with a question palette, review flags and result analysis at the end.
            </p>
          </button>
        </div>

        {mode === 'practice' ? (
          <div className="space-y-6 rounded-[1.75rem] border border-[#e5e4e7] bg-white p-5 sm:p-7">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Subject</p>
              <div className="flex flex-wrap gap-2">
                {PRACTICE_SUBJECTS.map(s => (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => resetSetupDefaultsForSubject(s.slug)}
                    className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                      subject === s.slug
                        ? 'bg-[#19171c] text-white'
                        : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db] hover:bg-[#fbfbfb]'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">
                Topics <span className="normal-case tracking-normal font-semibold">(leave empty for all topics)</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {subjectTopics.map(topic => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                      topics.includes(topic)
                        ? 'bg-[#dbeafe] text-[#2563eb]'
                        : 'bg-[#f2f1f3] text-[#6e6e73] hover:text-[#19171c]'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Difficulty</p>
                <div className="flex flex-wrap gap-2">
                  {(['MIXED', ...DIFFICULTIES] as DifficultySetting[]).map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold capitalize transition-colors ${
                        difficulty === d
                          ? 'bg-[#19171c] text-white'
                          : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db]'
                      }`}
                    >
                      {d.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">
                  Number of questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {COUNT_OPTIONS.map(n => (
                    <button
                      key={n}
                      type="button"
                      disabled={practicePool.length === 0 || n > practicePool.length}
                      onClick={() => setQuestionCount(n)}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        questionCount === n
                          ? 'bg-[#19171c] text-white'
                          : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#d7d7db]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[12px] font-medium text-[#6e6e73]">
                  {practicePool.length === 0
                    ? 'No sample questions match these filters.'
                    : `Preview bank: ${practicePool.length} matching question${practicePool.length === 1 ? '' : 's'} — the session will use ${effectiveCount}.`}
                </p>
              </div>
            </div>

            <div className="grid gap-4 border-t border-[#f2f1f3] pt-5 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3 text-[13px] font-bold text-[#19171c]">
                <input
                  type="checkbox"
                  checked={timed}
                  onChange={e => setTimed(e.target.checked)}
                  className="h-4 w-4 accent-[#2563eb]"
                />
                Timed session
                {timed && (
                  <select
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(Number(e.target.value))}
                    className="ml-auto rounded-lg border border-[#e5e4e7] bg-white px-2 py-1 text-[12px] font-bold text-[#19171c] outline-none"
                  >
                    {[5, 10, 15, 20].map(m => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                )}
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3 text-[13px] font-bold text-[#19171c]">
                <input
                  type="checkbox"
                  checked={instantFeedback}
                  onChange={e => setInstantFeedback(e.target.checked)}
                  className="h-4 w-4 accent-[#2563eb]"
                />
                Mark each question immediately
              </label>
            </div>
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-[#e5e4e7] bg-white p-5 sm:p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Sample exam composition</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {FULL_MOCK_COMPOSITION.map(section => (
                <div
                  key={section.subject}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] px-4 py-3 text-[14px]"
                >
                  <span className="font-bold text-[#19171c]">{subjectName(section.subject)}</span>
                  <span className="rounded-full bg-[#dbeafe] px-2.5 py-1 text-[11px] font-bold text-[#2563eb]">
                    {section.questionCount} questions
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#6e6e73]">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} className="text-[#2563eb]" /> {FULL_MOCK_DURATION_MIN} minutes
              </span>
              <span>
                {FULL_MOCK_COMPOSITION.reduce((sum, s) => sum + s.questionCount, 0)} questions in total
              </span>
              <span>No feedback until submission</span>
            </div>
            <p className="mt-3 text-[12px] font-medium text-[#97979b]">
              The exam bodies configure the real composition — this preview mix is for demonstration.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={startSession}
          disabled={!canStart}
          className="jt-btn jt-btn-violet jt-btn-bold jt-btn-lg w-full justify-center disabled:opacity-50 sm:w-auto"
        >
          Start {mode === 'practice' ? 'practice' : 'mock exam'} <ChevronRight size={17} />
        </button>
      </div>
    );
  }

  // ── Exam runner ───────────────────────────────────────────────────────────
  if (stage === 'exam' && currentQuestion) {
    const q = currentQuestion;
    const total = activeQuestions.length;
    const isLast = current === total - 1;
    const lowTime = secondsLeft !== null && secondsLeft <= 60;

    return (
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-[#e5e4e7] bg-white px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
              {mode === 'practice' ? 'Subject practice' : 'Full mock exam'}
            </p>
            <p className="mt-0.5 truncate text-[15px] font-extrabold tracking-[-0.02em] text-[#19171c]">
              {mode === 'practice' ? subjectName(subject) : `${total} questions · ${FULL_MOCK_DURATION_MIN} min`}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {secondsLeft !== null && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-black tabular-nums ${
                  lowTime ? 'bg-red-50 text-red-600' : 'bg-[#f2f1f3] text-[#19171c]'
                }`}
              >
                <Clock size={14} /> {formatTime(secondsLeft)}
              </span>
            )}
            <span className="rounded-full bg-[#dbeafe] px-3 py-1.5 text-[12px] font-bold text-[#2563eb]">
              Q{current + 1} / {total}
            </span>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
          {/* Question */}
          <div className="rounded-[1.75rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#2d2933]">
                {subjectName(q.sectionSubject)}
              </span>
              <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#6e6e73]">
                {q.topic}
              </span>
              <span className="rounded-full bg-[#f2f1f3] px-2.5 py-1 text-[11px] font-bold text-[#6e6e73]">
                {q.difficulty}
              </span>
              {mode === 'mock' && <span className="ml-auto text-[11px] font-bold text-[#97979b]">Previously {q.exam} {q.year}</span>}
            </div>

            <h2 className="mt-4 text-[17px] leading-7 font-extrabold tracking-[-0.01em] text-[#19171c]">
              {q.question.replace(/<[^>]+>/g, '')}
            </h2>

            <div className="mt-5 grid gap-2.5">
              {q.options.map((option, i) => {
                const chosen = currentAnswer === i;
                let cls = 'border-[#e5e4e7] bg-[#fbfbfb] text-[#2d2933] hover:border-[#bfdbfe] hover:bg-white';
                let circle = 'bg-white text-[#2d2933] border border-[#e5e4e7]';
                if (showInstantFeedback) {
                  if (i === q.answer) {
                    cls = 'border-emerald-300 bg-emerald-50 text-emerald-900';
                    circle = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (chosen) {
                    cls = 'border-red-200 bg-red-50 text-red-800';
                    circle = 'bg-red-500 text-white border-red-500';
                  } else {
                    cls = 'border-[#f2f1f3] bg-white text-[#97979b]';
                  }
                } else if (chosen) {
                  cls = 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]';
                  circle = 'bg-[#2563eb] text-white border-[#2563eb]';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => selectOption(i)}
                    disabled={showInstantFeedback}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] leading-6 font-semibold transition-colors disabled:cursor-default ${cls}`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${circle}`}>
                      {LETTERS[i]}
                    </span>
                    <span className="min-w-0">{option}</span>
                    {showInstantFeedback && i === q.answer && (
                      <CheckCircle2 size={16} className="ml-auto mt-0.5 shrink-0 text-emerald-600" />
                    )}
                    {showInstantFeedback && chosen && i !== q.answer && (
                      <XCircle size={16} className="ml-auto mt-0.5 shrink-0 text-red-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {showInstantFeedback && (
              <div className="mt-4 rounded-xl border border-[#e5e4e7] bg-[#fbfbfb] p-4">
                <p className="text-[12px] font-black uppercase tracking-[0.14em] text-[#6e6e73]">
                  {currentAnswer === q.answer ? 'Correct — explanation' : 'Review the explanation'}
                </p>
                <p className="mt-2 text-[14px] leading-7 font-medium text-[#2d2933]">{q.explanation}</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#f2f1f3] pt-5">
              <button
                type="button"
                onClick={() => setCurrent(i => Math.max(0, i - 1))}
                disabled={current === 0}
                className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm disabled:opacity-40"
              >
                <ArrowLeft size={14} /> Previous
              </button>

              <button
                type="button"
                onClick={toggleFlag}
                className={`jt-btn jt-btn-sm jt-btn-bold ${
                  flagged.has(q.id)
                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                    : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:bg-[#f2f1f3]'
                }`}
              >
                <Flag size={14} /> {flagged.has(q.id) ? 'Flagged' : 'Flag for review'}
              </button>

              {isLast ? (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm"
                >
                  Submit exam
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrent(i => Math.min(total - 1, i + 1))}
                  className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm"
                >
                  Next <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Palette */}
          <aside className="h-fit rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 lg:sticky lg:top-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6e6e73]">Questions</p>
            <div className="mt-3 grid grid-cols-6 gap-2 lg:grid-cols-5">
              {activeQuestions.map((question, i) => {
                const answered = answers[question.id] !== null && answers[question.id] !== undefined;
                const isFlagged = flagged.has(question.id);
                const isCurrent = i === current;
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => setCurrent(i)}
                    className={`relative flex h-9 w-full items-center justify-center rounded-lg text-[12px] font-bold transition-colors ${
                      isCurrent
                        ? 'bg-[#19171c] text-white'
                        : answered
                          ? 'bg-[#2563eb] text-white'
                          : 'border border-[#e5e4e7] bg-white text-[#2d2933] hover:border-[#bfdbfe]'
                    }`}
                  >
                    {i + 1}
                    {isFlagged && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 text-[11px] font-semibold text-[#6e6e73]">
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-[#2563eb] align-middle" />Answered ({answeredCount})</p>
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm border border-[#e5e4e7] bg-white align-middle" />Unanswered</p>
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-amber-400 align-middle" />Flagged</p>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm mt-5 w-full justify-center"
            >
              Submit exam
            </button>
          </aside>
        </div>

        {confirmOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-[1.75rem] border border-[#e5e4e7] bg-white p-6">
              <h3 className="text-[18px] font-black tracking-[-0.02em] text-[#19171c]">Submit your exam?</h3>
              <p className="mt-2 text-[14px] leading-6 font-medium text-[#2d2933]">
                You have answered <span className="font-bold text-[#19171c]">{answeredCount}</span> of{' '}
                <span className="font-bold text-[#19171c]">{activeQuestions.length}</span> questions.
                {answeredCount < activeQuestions.length && ' Unanswered questions will be marked as not attempted.'}
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="jt-btn jt-btn-outline jt-btn-bold jt-btn-sm flex-1 justify-center"
                >
                  Keep going
                </button>
                <button
                  type="button"
                  onClick={submitSession}
                  className="jt-btn jt-btn-violet jt-btn-bold jt-btn-sm flex-1 justify-center"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Result ────────────────────────────────────────────────────────────────
  if (stage === 'result' && result) {
    const passed = result.score >= 50;
    return (
      <div className="space-y-6">
        <div className="rounded-[2rem] bg-[#19171c] p-6 text-white sm:p-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#bfdbfe]">Exam result</p>
          <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
            <div>
              <p className="text-[clamp(3.2rem,8vw,5rem)] font-black leading-none tracking-[-0.04em] text-white">
                {result.score}%
              </p>
              <p className="mt-1 text-[14px] font-semibold text-white/65">
                {result.correct} of {result.total} correct
              </p>
            </div>
            <div className="space-y-2 text-[13px] font-semibold text-white/70">
              <p className="inline-flex items-center gap-2">
                <Clock size={14} className="text-[#bfdbfe]" /> Time used: {formatDuration(result.timeUsedSec)}
              </p>
              <p className="inline-flex items-center gap-2">
                {passed ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Target size={14} className="text-amber-300" />}
                {result.score >= 70
                  ? 'Excellent — you are exam ready.'
                  : result.score >= 50
                    ? 'Good effort — keep drilling your weak topics.'
                    : 'Keep practising — focus on the explanations below.'}
              </p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={retrySame}
              className="jt-btn jt-btn-bold bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
            >
              <RotateCcw size={15} /> Retake
            </button>
            <button
              type="button"
              onClick={restart}
              className="jt-btn jt-btn-bold border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              New session
            </button>
          </div>
        </div>

        {/* Breakdown */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-[#19171c]">By subject</h2>
            <div className="mt-4 space-y-3">
              {result.bySubject.map(s => {
                const pct = Math.round((s.correct / s.total) * 100);
                return (
                  <div key={s.subject}>
                    <div className="flex items-center justify-between text-[13px] font-bold text-[#19171c]">
                      <span>{subjectName(s.subject)}</span>
                      <span className="tabular-nums text-[#6e6e73]">{s.correct}/{s.total} · {pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f2f1f3]">
                      <div
                        className={`h-full rounded-full ${pct >= 60 ? 'bg-[#2563eb]' : 'bg-amber-400'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-[#e5e4e7] bg-white p-5 sm:p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-[#19171c]">By topic</h2>
            <div className="mt-4 space-y-3">
              {result.byTopic.slice(0, 6).map(t => {
                const pct = Math.round((t.correct / t.total) * 100);
                return (
                  <div key={t.topic}>
                    <div className="flex items-center justify-between text-[13px] font-bold text-[#19171c]">
                      <span>{t.topic}</span>
                      <span className="tabular-nums text-[#6e6e73]">{t.correct}/{t.total} · {pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f2f1f3]">
                      <div
                        className={`h-full rounded-full ${pct >= 60 ? 'bg-[#2563eb]' : 'bg-amber-400'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Answer review */}
        <div>
          <h2 className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#6e6e73]">Answer review</h2>
          <div className="mt-4 grid gap-3">
            {result.questions.map((q, i) => {
              const given = result.answers[q.id] ?? null;
              const isCorrect = given !== null && given === q.answer;
              return (
                <details
                  key={q.id}
                  className="group rounded-[1.25rem] border border-[#e5e4e7] bg-white p-5 open:shadow-[0_20px_50px_-34px_rgba(25,23,28,0.35)]"
                >
                  <summary className="flex cursor-pointer list-none items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                        isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-[14px] leading-6 font-bold text-[#19171c]">
                      {q.question.replace(/<[^>]+>/g, '')}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-[#6e6e73]">
                      {isCorrect ? 'Correct' : given === null ? 'Not answered' : 'Wrong'}
                    </span>
                  </summary>
                  <div className="mt-4 space-y-3 border-t border-[#f2f1f3] pt-4">
                    <div className="space-y-1.5 text-[13px] font-semibold">
                      {q.options.map((opt, oi) => (
                        <p
                          key={oi}
                          className={`flex items-start gap-2 ${
                            oi === q.answer
                              ? 'text-emerald-700'
                              : oi === given
                                ? 'text-red-600'
                                : 'text-[#6e6e73]'
                          }`}
                        >
                          <span className="font-black">{LETTERS[oi]}.</span>
                          <span className="min-w-0">{opt}</span>
                          {oi === q.answer && <span className="ml-auto shrink-0 font-bold">✓ Correct answer</span>}
                          {oi === given && oi !== q.answer && <span className="ml-auto shrink-0 font-bold">Your answer</span>}
                        </p>
                      ))}
                    </div>
                    <div className="rounded-xl bg-[#fbfbfb] p-3.5 text-[13px] leading-6 font-medium text-[#2d2933]">
                      <span className="font-black text-[#19171c]">Explanation: </span>
                      {q.explanation}
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
