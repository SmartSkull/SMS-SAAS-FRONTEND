'use client';
import RichTextEditor from '@/components/ui/RichTextEditor';
import { EmptyState } from '@/components/ui/StateDisplay';
import { useToast } from '@/components/ui/Toast';
import { useSchoolData } from '@/hooks/useSchoolData';
import { normalizeSchoolLogo, useSelectedSchool } from '@/hooks/useSelectedSchool';
import { api, endpoints, getImageUrl } from '@/lib/api';
import type { CbtQuestion, Student } from '@/types';
import clsx from 'clsx';
import { AlertCircle, BarChart2, Calendar, CheckCircle2, CheckSquare, Clock, Download, FileText, HelpCircle, Pencil, Play, Plus, Printer, Search, Square, Trash2, Upload, UserCircle2, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Resolve the image upload URL relative to the current origin (through the Next.js proxy)
const CBT_IMAGE_UPLOAD_URL = '/api' + (endpoints.staff.cbtUploadImage);

interface CbtResult {
  id: string; score: string; percentage: string; submittedAt: string;
  firstname: string; lastname: string;
  student?: { user?: { uniqueId?: string } };
  test_title?: string;
  class?: string;
  subject?: string;
  session?: string;
  term?: string;
  teachers?: string[];
}

interface CbtTest {
  id: string;
  title: string;
  class: string;
  course: string;
  duration: number;
  questionCount: number;
  startTime: string | null;
  endTime: string | null;
}

interface ParsedQuestion {
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  answer: string;
  sectionLabel: string;
  sectionOrder: number;
}

const EMPTY_META = { course: '', class: '', session: '', term: '', duration: '30' };
const EMPTY_Q = { question: '', option_a: '', option_b: '', option_c: '', option_d: '', answer: 'A', sectionLabel: '', sectionOrder: 0 };
const EMPTY = { ...EMPTY_Q, ...EMPTY_META };
const SEL_CLS = "border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500";

// Renders a value that may be plain text or HTML from the rich-text editor.
function HtmlText({ html, className }: { html: string; className?: string }) {
  // Strip single wrapping <p>…</p> that Tiptap adds so content stays inline.
  const inlineHtml = (html ?? '').replace(/^<p>([\s\S]*)<\/p>$/, '$1');
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: inlineHtml }}
    />
  );
}

// Renders a section label stored as plain text with \n line breaks.
// Converts \n → <br> at render time so the DB never stores raw HTML.
function SectionLabel({ text, className }: { text: string; className?: string }) {
  const html = (text ?? '').replace(/\n/g, '<br>');
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

type ManualQ = typeof EMPTY_Q & { savedId?: string }; // savedId = DB id once persisted

const DRAFT_KEY = 'cbt_manual_draft';

function saveDraft(meta: typeof EMPTY_META, qs: ManualQ[], step: string) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ meta, qs, step })); } catch {}
}
function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
}
function loadDraft(): { meta: typeof EMPTY_META; qs: ManualQ[]; step: string } | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export default function StaffCbt() {
  const [tab, setTab] = useState<'questions' | 'results' | 'tests' | 'schedules' | 'omr' | 'manual'>('questions');
  const [questions, setQuestions] = useState<CbtQuestion[]>([]);
  const [results, setResults] = useState<CbtResult[]>([]);
  const [selectedResultIds, setSelectedResultIds] = useState<Set<string>>(new Set());
  const [bulkDeletingResults, setBulkDeletingResults] = useState(false);
  const [tests, setTests] = useState<CbtTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ class: '', course: '', session: '', term: '', search: '' });
  const [resultsFilter, setResultsFilter] = useState({ class: '', course: '', session: '', term: '', teacher: '', student: '' });
  // studentInput is the live value in the search box; student is committed on Enter
  const [studentInput, setStudentInput] = useState('');

  const resultsTeachers = useMemo(() => {
    const set = new Set<string>();
    results.forEach(r => (r.teachers ?? []).forEach(t => set.add(t)));
    return Array.from(set);
  }, [results]);

  // Client-side student name filter applied on top of the server-filtered results
  const filteredResults = useMemo(() => {
    const q = resultsFilter.student.trim().toLowerCase();
    if (!q) return results;
    return results.filter(r =>
      `${r.firstname} ${r.lastname}`.toLowerCase().includes(q) ||
      (r.student?.user?.uniqueId ?? '').toLowerCase().includes(q)
    );
  }, [results, resultsFilter.student]);
  const [omrStudents, setOmrStudents] = useState<Student[]>([]);
  const [omrClass, setOmrClass] = useState('');
  const [omrSubject, setOmrSubject] = useState('');
  const [omrSession, setOmrSession] = useState('');
  const [omrTerm, setOmrTerm] = useState('');
  const [omrDate, setOmrDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedOmrIds, setSelectedOmrIds] = useState<Set<string>>(new Set());
  const [omrPrintSide, setOmrPrintSide] = useState<'front' | 'back' | null>(null);
  const toast = useToast();
  const { classes, subjects, sessions, terms } = useSchoolData();
  const { school } = useSelectedSchool();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // ── Schedule modal ────────────────────────────────────────────────────────
  const [scheduleModal, setScheduleModal] = useState<{ open: boolean; test?: CbtTest }>({ open: false });
  const [scheduleForm, setScheduleForm] = useState({ startTime: '', endTime: '' });
  const [scheduleSaving, setScheduleSaving] = useState(false);

  const [subjectModal, setSubjectModal] = useState<{ open: boolean; test?: CbtTest }>({ open: false });
  const [subjectForm, setSubjectForm] = useState({ course: '' });
  const [subjectSaving, setSubjectSaving] = useState(false);

  // ── Edit single question ──────────────────────────────────────────────────
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // ── Manual multi-question entry ───────────────────────────────────────────
  // step: null = hidden, 'setup' = pick meta+count, 'entry' = fill questions
  const [manualStep, setManualStep] = useState<null | 'setup' | 'entry'>(null);
  const [manualMeta, setManualMeta] = useState(EMPTY_META);
  const [questionCount, setQuestionCount] = useState(10);
  const [manualQs, setManualQs] = useState<ManualQ[]>([]);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [hasDraft, setHasDraft] = useState<boolean>(() => !!loadDraft()); // true when a saved draft exists but hasn't been resumed yet

  // ── Manual Results state ──────────────────────────────────────────────────
  const MANUAL_DRAFT_KEY = 'cbt_manual_results_draft';
  const [manualResultsMeta, setManualResultsMeta] = useState({ class: '', course: '', session: '', term: '', totalQuestions: '40' });
  const [manualResultsStudents, setManualResultsStudents] = useState<{ studentUniqueId: string; firstname: string; lastname: string; score: string }[]>([]);
  const [manualResultsLoading, setManualResultsLoading] = useState(false);
  const [manualResultsSaving, setManualResultsSaving] = useState(false);

  // Load draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(MANUAL_DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft.meta) setManualResultsMeta(draft.meta);
        if (draft.students?.length) setManualResultsStudents(draft.students);
      }
    } catch {}
  }, []);

  // Autosave whenever meta or scores change
  useEffect(() => {
    if (!manualResultsMeta.class && !manualResultsStudents.length) return;
    try { localStorage.setItem(MANUAL_DRAFT_KEY, JSON.stringify({ meta: manualResultsMeta, students: manualResultsStudents })); } catch {}
  }, [manualResultsMeta, manualResultsStudents]);

  const loadManualStudents = useCallback(async (meta: typeof manualResultsMeta) => {
    if (!meta.class) return;
    setManualResultsLoading(true);
    try {
      const r = await api.get<any>(endpoints.staff.students, { class: meta.class, limit: 200 });
      const list: any[] = r.data ?? [];
      // Preserve any scores already entered for students that were already loaded
      setManualResultsStudents(prev => {
        const prevMap = new Map(prev.map(s => [s.studentUniqueId, s.score]));
        return list.map(s => ({
          studentUniqueId: String(s.student_id),
          firstname: s.firstname ?? '',
          lastname: s.lastname ?? '',
          score: prevMap.get(String(s.student_id)) ?? '',
        }));
      });
    } catch { toast.error('Failed to load students'); }
    finally { setManualResultsLoading(false); }
  }, [toast]);

  const handleManualResultsSave = async () => {
    if (!manualResultsMeta.class || !manualResultsMeta.course || !manualResultsMeta.session || !manualResultsMeta.term) {
      toast.error('Please fill in all fields'); return;
    }
    const filled = manualResultsStudents.filter(s => s.score !== '' && s.score !== null && s.score !== undefined);
    if (!filled.length) { toast.error('Enter at least one score'); return; }
    setManualResultsSaving(true);
    try {
      const res = await api.post<any>(endpoints.staff.cbtResultsManual, {
        class: manualResultsMeta.class,
        course: manualResultsMeta.course,
        session: manualResultsMeta.session,
        term: manualResultsMeta.term,
        results: filled.map(s => ({
          studentUniqueId: s.studentUniqueId,
          score: Number(s.score),
          totalQuestions: Number(manualResultsMeta.totalQuestions) || 0,
        })),
      });
      const { saved, skipped } = res?.data ?? {};
      toast.success(`Saved ${saved ?? filled.length} result${saved !== 1 ? 's' : ''}${skipped ? `, ${skipped} skipped` : ''}`);
      // Clear draft after successful save
      try { localStorage.removeItem(MANUAL_DRAFT_KEY); } catch {}
    } catch (e: any) { toast.error(e?.message ?? 'Failed to save'); }
    finally { setManualResultsSaving(false); }
  };

  // OCR / Bulk upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState<ParsedQuestion[]>([]);
  const [ocrWarnings, setOcrWarnings] = useState<string[]>([]);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [ocrMeta, setOcrMeta] = useState(EMPTY_META);

  const loadQuestions = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filter.class) params.class = filter.class;
    if (filter.course) params.course = filter.course;
    if (filter.session) params.session = filter.session;
    if (filter.term) params.term = filter.term;
    api.get<{ data: CbtQuestion[] }>(endpoints.staff.cbtQuestions, params)
      .then((r) => setQuestions(r.data ?? []))
      .catch(() => toast.error('Failed to load questions'))
      .finally(() => setLoading(false));
  }, [filter.class, filter.course, filter.session, filter.term, toast]);

  const loadResults = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (resultsFilter.class) params.class = resultsFilter.class;
    if (resultsFilter.course) params.course = resultsFilter.course;
    if (resultsFilter.session) params.session = resultsFilter.session;
    if (resultsFilter.term) params.term = resultsFilter.term;
    if (resultsFilter.teacher) params.teacher = resultsFilter.teacher;
    api.get<{ data: CbtResult[] }>(endpoints.staff.cbtResults, params)
      .then((r) => setResults(r.data ?? []))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [resultsFilter, toast]);

  const handleDeleteResult = useCallback(async (result: CbtResult) => {
    if (!window.confirm(`Delete result for ${result.firstname} ${result.lastname}?`)) return;
    try {
      await api.delete(endpoints.staff.cbtResult(result.id));
      setResults(prev => prev.filter(r => r.id !== result.id));
      setSelectedResultIds(prev => { const n = new Set(prev); n.delete(result.id); return n; });
      toast.success('Result deleted');
    } catch {
      toast.error('Failed to delete result');
    }
  }, [toast]);

  const handleBulkDeleteResults = useCallback(async () => {
    if (selectedResultIds.size === 0) return;
    if (!window.confirm(`Delete ${selectedResultIds.size} selected result(s)? This cannot be undone.`)) return;
    setBulkDeletingResults(true);
    try {
      await Promise.all([...selectedResultIds].map(id => api.delete(endpoints.staff.cbtResult(id))));
      setResults(prev => prev.filter(r => !selectedResultIds.has(r.id)));
      setSelectedResultIds(new Set());
      toast.success(`Deleted ${selectedResultIds.size} result(s)`);
    } catch {
      toast.error('Failed to delete some results');
    } finally {
      setBulkDeletingResults(false);
    }
  }, [selectedResultIds, toast]);

  const loadTests = useCallback(() => {
    setLoading(true);
    api.get<{ data: CbtTest[] }>(endpoints.staff.cbt)
      .then((r) => setTests(r.data ?? []))
      .catch(() => toast.error('Failed to load tests'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    if (tab === 'questions') loadQuestions();
    else if (tab === 'results') loadResults();
    else if (tab === 'tests' || tab === 'schedules') loadTests();
    setSelectedIds(new Set());
  }, [tab, filter.class, filter.course, filter.session, filter.term, filter.search, resultsFilter.class, resultsFilter.course, resultsFilter.session, resultsFilter.term, resultsFilter.teacher, loadQuestions, loadResults, loadTests]);

  useEffect(() => {
    api.get<{ data: Student[] }>(endpoints.staff.students, { page: 1, limit: 200 })
      .then((r) => setOmrStudents(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  const omrClassStudents = useMemo(
    () => omrStudents.filter((s) => s.class === omrClass),
    [omrStudents, omrClass],
  );

  const selectedOmrStudents = useMemo(
    () => omrClassStudents.filter((s) => selectedOmrIds.has(String(s.student_id))),
    [omrClassStudents, selectedOmrIds],
  );

  const handleOmrClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cls = e.target.value;
    setOmrClass(cls);
    setSelectedOmrIds(new Set(omrStudents.filter((s) => s.class === cls).map((s) => String(s.student_id))));
  };

  const toggleOmrStudent = (id: string) => {
    setSelectedOmrIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllOmr = () => setSelectedOmrIds(new Set(omrClassStudents.map((s) => String(s.student_id))));
  const clearAllOmr = () => setSelectedOmrIds(new Set());

  const handlePrintOmrSide = (side: 'front' | 'back') => {
    if (!selectedOmrStudents.length) return;
    setOmrPrintSide(side);
    setTimeout(() => window.print(), 60);
  };

  useEffect(() => {
    const reset = () => setOmrPrintSide(null);
    window.addEventListener('afterprint', reset);
    return () => window.removeEventListener('afterprint', reset);
  }, []);

  const renderOmrSheet = (student: Student) => {
    const studentName = `${student.firstname ?? ''} ${student.lastname ?? ''}`.trim();
    const studentId = String(student.student_id ?? '');
    const sideClass = omrPrintSide === 'front' ? 'print-front-only' : omrPrintSide === 'back' ? 'print-back-only' : '';
    return (
      <div className={`bg-white rounded-2xl card shadow-sm p-5 border border-gray-100 print-sheet omr-landscape ${sideClass}`}>
        {/* FRONT */}
        <div className="omr-page omr-front">
          <div className="omr-columns">
            {/* LEFT: Section B */}
            <div className="omr-half">
              <div className="omr-half-title">Section B — Theory / Essay</div>
              <div className="omr-rules" />
            </div>

            {/* RIGHT: instructions + school + student info + Section A (right half) */}
            <div>
              {/* Letterhead */}
              <div className="avoid-break bg-gradient-to-r from-slate-900 to-slate-700 text-white px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {school?.logo ? (
                    <img src={normalizeSchoolLogo(school.logo) ?? '/student.png'} alt={school?.name ?? 'School Logo'} className="h-12 w-12 object-contain bg-white rounded-lg p-1 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center text-white font-extrabold text-lg shrink-0">
                      {(school?.name ?? 'S').charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xl font-extrabold leading-tight truncate">{school?.name ?? 'Your Institute Name'}</div>
                    <div className="text-[11px] text-slate-300 truncate">{school?.slogan ?? ''}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-block px-3 py-1 text-[11px] font-bold tracking-widest bg-amber-400 text-slate-900 rounded-full">OMR ANSWER SHEET</div>
                  <div className="text-[10px] text-slate-300 mt-1">{omrSession || '—'} · {omrTerm || '—'}</div>
                </div>
              </div>

              <div className="omr-strip mb-3 mt-3">
                <div className="flex items-center gap-2">
                  {student.image ? (
                    <img src={getImageUrl(student.image) ?? '/student.png'} alt="Student" width={48} height={48} className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400">
                      <UserCircle2 size={30} />
                    </div>
                  )}
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Candidate</div>
                    <div className="font-bold text-slate-900 text-sm">{studentName || '________________________'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Class</div>
                  <div className="font-semibold text-slate-900">{student.class || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Subject</div>
                  <div className="font-semibold text-slate-900">{omrSubject || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Date</div>
                  <div className="font-semibold text-slate-900">{omrDate || '____/__/__'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Roll No.</div>
                  <div className="flex items-center flex-wrap">
                    {Array.from({ length: Math.max(studentId.length, 12) }).map((_, i) => (
                      <div key={i} className="roll-box flex items-center justify-center text-[11px] font-bold text-slate-700" style={{ borderWidth: 2 }}>
                        {studentId[i] ?? ''}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="avoid-break mb-3 rounded-md bg-blue-50 border border-blue-100 px-3 py-2 text-[10px] text-blue-800 flex items-start gap-2">
                <AlertCircle size={12} className="mt-0.5 shrink-0" />
                <span>Use a blue or black pen. Shade the bubble <strong>completely</strong> for your answer and avoid stray marks. If you change an answer, erase it cleanly.</span>
              </div>

              {/* Section A — Objective (50 Questions) */}
              <div className="omr-half-title">Section A — Objective (50 Questions)</div>
              <div className="omr-container grid gap-x-4 gap-y-1 text-[11px]" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                {Array.from({ length: 2 }).map((_, col) => (
                  <div key={col} className="space-y-1">
                    {Array.from({ length: 25 }).map((_, row) => {
                      const q = col * 25 + row + 1;
                      if (q > 50) return null;
                      return (
                        <div key={q} className="flex items-center gap-1.5">
                          <div className="w-5 text-right text-[10px] font-bold text-slate-400 tabular-nums">{q}</div>
                          <div className="flex-1 grid grid-cols-4 gap-1">
                            {['A', 'B', 'C', 'D'].map((opt) => (
                              <label key={opt} className="flex items-center justify-center gap-1 cursor-pointer">
                                <span className="text-[10px] font-bold text-slate-500">{opt}</span>
                                <span className="bubble" style={{ borderWidth: 2 }} />
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section B-only sheet with candidate details (for Section B-only exams) */}
        <div className="omr-page omr-front">
          <div className="omr-columns">
            {/* LEFT: Section B theory */}
            <div className="omr-half">
              <div className="omr-half-title">Section B — Theory / Essay</div>
              <div className="omr-rules" />
            </div>

            {/* RIGHT: school + student info + Section B theory + signatures */}
            <div className="flex flex-col">
              {/* Letterhead */}
              <div className="avoid-break bg-gradient-to-r from-slate-900 to-slate-700 text-white px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {school?.logo ? (
                    <img src={normalizeSchoolLogo(school.logo) ?? '/student.png'} alt={school?.name ?? 'School Logo'} className="h-12 w-12 object-contain bg-white rounded-lg p-1 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center text-white font-extrabold text-lg shrink-0">
                      {(school?.name ?? 'S').charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xl font-extrabold leading-tight truncate">{school?.name ?? 'Your Institute Name'}</div>
                    <div className="text-[11px] text-slate-300 truncate">{school?.slogan ?? ''}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-block px-3 py-1 text-[11px] font-bold tracking-widest bg-amber-400 text-slate-900 rounded-full">SECTION B SHEET</div>
                  <div className="text-[10px] text-slate-300 mt-1">{omrSession || '—'} · {omrTerm || '—'}</div>
                </div>
              </div>

              <div className="omr-strip mb-3 mt-3">
                <div className="flex items-center gap-2">
                  {student.image ? (
                    <img src={getImageUrl(student.image) ?? '/student.png'} alt="Student" width={48} height={48} className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400">
                      <UserCircle2 size={30} />
                    </div>
                  )}
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Candidate</div>
                    <div className="font-bold text-slate-900 text-sm">{studentName || '________________________'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Class</div>
                  <div className="font-semibold text-slate-900">{student.class || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Subject</div>
                  <div className="font-semibold text-slate-900">{omrSubject || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Date</div>
                  <div className="font-semibold text-slate-900">{omrDate || '____/__/__'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Roll No.</div>
                  <div className="flex items-center flex-wrap">
                    {Array.from({ length: Math.max(studentId.length, 12) }).map((_, i) => (
                      <div key={i} className="roll-box flex items-center justify-center text-[11px] font-bold text-slate-700" style={{ borderWidth: 2 }}>
                        {studentId[i] ?? ''}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="omr-half-title">Section B — Theory / Essay</div>
              <div className="omr-rules" />

              <div className="mt-4 grid grid-cols-2 gap-8 border-t border-slate-200 pt-2">
                <div>
                  <div className="h-7 border-b border-slate-400" />
                  <div className="text-[10px] text-slate-500 mt-1">Candidate&apos;s Signature</div>
                </div>
                <div>
                  <div className="h-7 border-b border-slate-400" />
                  <div className="text-[10px] text-slate-500 mt-1">Invigilator&apos;s Signature</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BACK: info on LEFT, Section B on RIGHT */}
        <div className="omr-page omr-back">
          <div className="omr-columns">
            {/* LEFT: school + student info */}
            <div className="flex flex-col">
              <div className="avoid-break bg-gradient-to-r from-slate-900 to-slate-700 text-white px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {school?.logo ? (
                    <img src={normalizeSchoolLogo(school.logo) ?? '/student.png'} alt={school?.name ?? 'School Logo'} className="h-12 w-12 object-contain bg-white rounded-lg p-1 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-white/10 flex items-center justify-center text-white font-extrabold text-lg shrink-0">
                      {(school?.name ?? 'S').charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xl font-extrabold leading-tight truncate">{school?.name ?? 'Your Institute Name'}</div>
                    <div className="text-[11px] text-slate-300 truncate">{school?.slogan ?? ''}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-block px-3 py-1 text-[11px] font-bold tracking-widest bg-amber-400 text-slate-900 rounded-full">OMR ANSWER SHEET</div>
                  <div className="text-[10px] text-slate-300 mt-1">{omrSession || '—'} · {omrTerm || '—'}</div>
                </div>
              </div>

              <div className="omr-strip mb-3 mt-3">
                <div className="flex items-center gap-2">
                  {student.image ? (
                    <img src={getImageUrl(student.image) ?? '/student.png'} alt="Student" width={48} height={48} className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400">
                      <UserCircle2 size={30} />
                    </div>
                  )}
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Candidate</div>
                    <div className="font-bold text-slate-900 text-sm">{studentName || '________________________'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Class</div>
                  <div className="font-semibold text-slate-900">{student.class || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Subject</div>
                  <div className="font-semibold text-slate-900">{omrSubject || '________'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Date</div>
                  <div className="font-semibold text-slate-900">{omrDate || '____/__/__'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Roll No.</div>
                  <div className="flex items-center flex-wrap">
                    {Array.from({ length: Math.max(studentId.length, 12) }).map((_, i) => (
                      <div key={i} className="roll-box flex items-center justify-center text-[11px] font-bold text-slate-700" style={{ borderWidth: 2 }}>
                        {studentId[i] ?? ''}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="omr-rules" />
            </div>

            {/* RIGHT: Section B continued */}
            <div className="omr-half">
              <div className="omr-half-title">Section B — Theory / Essay (continued)</div>
              <div className="omr-rules" />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-8 border-t border-slate-200 pt-2">
            <div>
              <div className="h-7 border-b border-slate-400" />
              <div className="text-[10px] text-slate-500 mt-1">Candidate&apos;s Signature</div>
            </div>
            <div>
              <div className="h-7 border-b border-slate-400" />
              <div className="text-[10px] text-slate-500 mt-1">Invigilator&apos;s Signature</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── Schedule helpers ──────────────────────────────────────────────────────
  const openScheduleModal = (test: CbtTest) => {
    // Convert ISO strings to datetime-local format (YYYY-MM-DDTHH:mm)
    const toLocal = (iso: string | null) => {
      if (!iso) return '';
      const d = new Date(iso);
      // format to YYYY-MM-DDTHH:mm in local time
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    setScheduleForm({ startTime: toLocal(test.startTime), endTime: toLocal(test.endTime) });
    setScheduleModal({ open: true, test });
  };

  const handleSaveSchedule = async () => {
    if (!scheduleModal.test) return;
    if (!scheduleForm.startTime || !scheduleForm.endTime) {
      toast.error('Both start and end times are required');
      return;
    }
    if (new Date(scheduleForm.startTime) >= new Date(scheduleForm.endTime)) {
      toast.error('Start time must be before end time');
      return;
    }
    setScheduleSaving(true);
    try {
      await api.put(endpoints.staff.cbtTestSchedule(scheduleModal.test.id), {
        startTime: new Date(scheduleForm.startTime).toISOString(),
        endTime: new Date(scheduleForm.endTime).toISOString(),
      });
      toast.success('Schedule saved successfully');
      setScheduleModal({ open: false });
      loadTests();
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to save schedule');
    } finally {
      setScheduleSaving(false);
    }
  };

  const openSubjectModal = (test: CbtTest) => {
    setSubjectForm({ course: test.course });
    setSubjectModal({ open: true, test });
  };

  const handleSaveSubject = async () => {
    if (!subjectModal.test) return;
    if (!subjectForm.course.trim()) {
      toast.error('Please select a valid subject');
      return;
    }
    setSubjectSaving(true);
    try {
      await api.put(endpoints.staff.cbtTest(subjectModal.test.id), {
        course: subjectForm.course,
      });
      toast.success('Subject updated successfully');
      setSubjectModal({ open: false });
      loadTests();
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to update subject');
    } finally {
      setSubjectSaving(false);
    }
  };

  const handleClearSchedule = async () => {
    if (!scheduleModal.test) return;
    setScheduleSaving(true);
    try {
      await api.put(endpoints.staff.cbtTestSchedule(scheduleModal.test.id), {
        startTime: null,
        endTime: null,
      });
      toast.success('Schedule cleared — students can no longer access this test');
      setScheduleModal({ open: false });
      loadTests();
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to clear schedule');
    } finally {
      setScheduleSaving(false);
    }
  };

  // ── Persist draft whenever manual state changes (skip on first mount) ──────
  const persistMounted = useRef(false);
  useEffect(() => {
    if (!persistMounted.current) { persistMounted.current = true; return; } // skip initial mount
    if (manualStep === null) {
      // Only wipe the saved draft if there isn't a separate pending one waiting
      // (hasDraft=true means user hasn't resumed yet — don't touch it)
      if (!hasDraft) clearDraft();
      return;
    }
    // Only overwrite the stored draft once the user has actual content
    // (hasDraft=true + manualQs empty = new batch just started, keep old draft safe)
    const hasContent = manualQs.some(q => q.question.trim());
    if (hasDraft && !hasContent) return; // protect old draft until new batch has content
    saveDraft(manualMeta, manualQs, manualStep);
  }, [manualStep, manualMeta, manualQs, hasDraft]);

  const openEdit = (q: any) => {
    setEditingId(q.id);
    setEditForm({ question: q.question, option_a: q.optionA, option_b: q.optionB, option_c: q.optionC, option_d: q.optionD, answer: q.answer, course: '', class: '', session: '', term: '', duration: '30', sectionLabel: q.sectionLabel ?? '', sectionOrder: q.sectionOrder ?? 0 });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setEditSubmitting(true);
    try {
      await api.put(`${endpoints.staff.cbtQuestions}/${editingId}`, {
        question: editForm.question, optionA: editForm.option_a, optionB: editForm.option_b,
        optionC: editForm.option_c, optionD: editForm.option_d, answer: editForm.answer,
        sectionLabel: (editForm as any).sectionLabel || null,
        sectionOrder: (editForm as any).sectionOrder ?? 0,
      });
      toast.success('Question updated');
      setEditingId(null);
      loadQuestions();
    } catch { toast.error('Failed to update question'); }
    finally { setEditSubmitting(false); }
  };

  // ── Bulk selection ────────────────────────────────────────────────────────
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (ids: string[]) => {
    if (ids.every(id => selectedIds.has(id))) {
      // all visible are selected → deselect all
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(ids));
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} selected question${ids.length !== 1 ? 's' : ''}? This cannot be undone.`)) return;
    setBulkDeleting(true);
    try {
      await api.post(`${endpoints.staff.cbtBulkDeleteQuestions}`, { ids });
      toast.success(`Deleted ${ids.length} question${ids.length !== 1 ? 's' : ''}`);
      setSelectedIds(new Set());
      loadQuestions();
    } catch {
      toast.error('Failed to delete questions');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this question?')) return;
    try {
      await api.delete(`${endpoints.staff.cbtQuestions}/${id}`);
      toast.success('Question deleted'); loadQuestions();
    } catch { toast.error('Failed to delete question'); }
  };

  // ── Manual entry helpers ──────────────────────────────────────────────────
  const startManualEntry = () => {
    setManualMeta(EMPTY_META);
    setQuestionCount(10);
    setManualQs([]);
    setManualStep('setup');
  };

  const resumeDraft = () => {
    const draft = loadDraft();
    if (!draft) return;
    setManualMeta(draft.meta);
    setManualQs(draft.qs);
    setManualStep(draft.step === 'entry' ? 'entry' : 'setup');
    setHasDraft(false);
  };

  const discardDraft = () => {
    clearDraft();
    setHasDraft(false);
  };

  const cancelManual = () => {
    // If a saved draft exists in storage (user started a new batch without resuming),
    // don't wipe it — just close the form and let the banner reappear.
    const existingDraft = loadDraft();
    const hasNewContent = manualQs.some(q => q.question.trim());
    if (existingDraft && !hasNewContent) {
      // New batch had no content typed — safe to abandon without touching the draft
      setManualStep(null);
      setManualQs([]);
      setManualMeta(EMPTY_META);
      setHasDraft(true); // bring the banner back
      return;
    }
    clearDraft();
    setHasDraft(false);
    setManualStep(null);
    setManualQs([]);
    setManualMeta(EMPTY_META);
  };

  const confirmSetup = () => {
    if (!manualMeta.session || !manualMeta.term || !manualMeta.course || !manualMeta.class) {
      toast.error('Please fill in all fields before continuing');
      return;
    }
    setManualQs(Array.from({ length: questionCount }, () => ({ ...EMPTY_Q })));
    setManualStep('entry');
  };

  const updateManualQ = (i: number, field: keyof ManualQ, value: string) => {
    setManualQs(prev => prev.map((q, idx) => idx === i ? { ...q, [field]: value } : q));
  };

  const addManualQ = () => {
    setManualQs(prev => [...prev, { ...EMPTY_Q }]);
  };

  const removeManualQ = (i: number) => {
    setManualQs(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleManualSubmit = async () => {
    const unsaved = manualQs.filter(q => q.question.trim() && !q.savedId);
    if (!unsaved.length) {
      toast.error('All questions are already saved.');
      return;
    }
    setManualSubmitting(true);
    let count = 0;
    let failCount = 0;
    const updatedQs = [...manualQs];
    for (let i = 0; i < updatedQs.length; i++) {
      const q = updatedQs[i];
      if (!q.question.trim() || q.savedId) continue; // skip blank or already saved
      try {
        const res = await api.post<any>(endpoints.staff.cbtQuestions, {
          question: q.question,
          optionA: q.option_a || '',
          optionB: q.option_b || '',
          optionC: q.option_c || null,
          optionD: q.option_d || null,
          answer: q.answer || 'A',
          sectionLabel: q.sectionLabel || null,
          sectionOrder: parseInt(String(q.sectionOrder ?? 0), 10) || 0, // always send integer
          course: manualMeta.course, class: manualMeta.class,
          session: manualMeta.session, term: manualMeta.term,
          duration: manualMeta.duration,
        });
        updatedQs[i] = { ...q, savedId: res?.data?.id ?? 'saved' };
        count++;
      } catch (e: any) {
        failCount++;
        console.error(`Question ${i + 1} failed:`, e?.message ?? e);
      }
    }
    setManualQs(updatedQs);
    if (failCount > 0) {
      toast.error(`${failCount} question${failCount !== 1 ? 's' : ''} failed to save — check your entries`);
    }
    if (count > 0) {
      toast.success(`Saved ${count} question${count !== 1 ? 's' : ''}`);
    }
    const allSaved = updatedQs.filter(q => q.question.trim()).every(q => !!q.savedId);
    if (allSaved) {
      clearDraft();
      setManualStep(null);
      loadQuestions();
    }
    setManualSubmitting(false);
  };

  const sf = (k: keyof typeof filter) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setFilter(p => ({ ...p, [k]: e.target.value }));

  // --- OCR / Document Upload Logic ---

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['png', 'jpg', 'jpeg', 'pdf', 'docx', 'doc', 'txt'].includes(ext || '')) {
      toast.error('Unsupported file type. Use image, PDF, Word, or text files.');
      return;
    }
    setUploadFile(file);
    setParsedQuestions([]);
  };

  // The paper is read on the server by an AI provider. It used to be parsed in
  // the browser by a rules engine, which only understood four option layouts,
  // defaulted a missing answer to "A", and dropped anything it could not match
  // without telling anyone — and it fed PDFs to an image-only OCR engine, so
  // PDFs never worked at all.
  const processFile = async () => {
    if (!uploadFile) return;
    setUploading(true);
    setOcrWarnings([]);
    try {
      setUploadProgress('Reading the paper with AI — this can take a moment on a long paper…');

      const formData = new FormData();
      formData.append('file', uploadFile);

      // Send multipart directly to the Railway backend — bypassing the Next.js
      // proxy entirely. Every proxy layer (rewrite, route handler) buffers or
      // re-encodes the body in a way that corrupts the multipart boundary,
      // causing NestJS's FileInterceptor to see an empty upload.
      const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
      const token = (await import('@/lib/auth')).auth.getToken();

      const res = await fetch(
        `${backendUrl.replace(/\/+$/, '')}/staff/cbt/extract-questions`,
        {
          method: 'POST',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,   // browser sets Content-Type + boundary automatically
        },
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json?.message ?? `Upload failed (${res.status})`);

      const questions: ParsedQuestion[] = json?.data?.questions ?? [];
      setOcrWarnings(json?.data?.warnings ?? []);
      setParsedQuestions(questions);

      if (!questions.length) toast.error('No questions could be detected in the document');
      else toast.success(`Extracted ${questions.length} questions`);
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to process file');
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  const updateParsedQuestion = (index: number, field: keyof ParsedQuestion, value: string | number) => {
    setParsedQuestions(p => p.map((q, i) => i === index ? { ...q, [field]: value } : q));
  };

  const removeParsedQuestion = (index: number) => {
    setParsedQuestions(p => p.filter((_, i) => i !== index));
  };

  const handleBulkCreate = async () => {
    if (!parsedQuestions.length) return;
    if (!ocrMeta.session || !ocrMeta.term || !ocrMeta.course || !ocrMeta.class) {
      toast.error('Please fill in Session, Term, Course, and Class before bulk uploading');
      return;
    }
    setBulkSubmitting(true);
    try {
      const res = await api.post<any>(endpoints.staff.cbtBulkCreate, {
        data: parsedQuestions,
        course: ocrMeta.course,
        class: ocrMeta.class,
        session: ocrMeta.session,
        term: ocrMeta.term,
        duration: ocrMeta.duration,
      });
      const count = res?.data?.count ?? parsedQuestions.length;
      toast.success(`Successfully imported ${count} questions`);
      setParsedQuestions([]);
      setUploadFile(null);
      loadQuestions();
    } catch (e: any) {
      toast.error(e?.message ?? 'Bulk upload failed');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleExportResultsPDF = () => {
    if (!filteredResults.length) return;

    // ── Analytics ────────────────────────────────────────────────────────
    const scores = filteredResults.map(r => parseFloat(r.percentage) || 0);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);
    const passed = scores.filter(s => s >= 50).length;
    const failed = scores.length - passed;
    const passRate = ((passed / scores.length) * 100).toFixed(1);

    // Grade distribution
    const gradeCount = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    scores.forEach(s => {
      if (s >= 80) gradeCount.A++;
      else if (s >= 70) gradeCount.B++;
      else if (s >= 60) gradeCount.C++;
      else if (s >= 50) gradeCount.D++;
      else gradeCount.F++;
    });

    const gradeBar = (count: number, total: number, color: string) => {
      const pct = total ? (count / total) * 100 : 0;
      return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
        <div style="width:120px;height:10px;background:#e5e7eb;border-radius:99px;overflow:hidden;">
          <div style="width:${pct.toFixed(1)}%;height:100%;background:${color};border-radius:99px;"></div>
        </div>
        <span style="font-size:8.5pt;color:#374151;">${count} (${pct.toFixed(0)}%)</span>
      </div>`;
    };

    const scoreColor = (pct: number) =>
      pct >= 80 ? '#16a34a' : pct >= 70 ? '#2563eb' : pct >= 60 ? '#d97706' : pct >= 50 ? '#ea580c' : '#dc2626';

    const subjectMap: Record<string, number[]> = {};
    filteredResults.forEach(r => {
      const subj = r.subject ?? 'Unknown';
      if (!subjectMap[subj]) subjectMap[subj] = [];
      subjectMap[subj].push(parseFloat(r.percentage) || 0);
    });
    const subjects = Object.entries(subjectMap).map(([subj, vals]) => ({
      subj,
      avg: vals.reduce((a, b) => a + b, 0) / vals.length,
      count: vals.length,
    })).sort((a, b) => b.avg - a.avg);
    const showSubjectBreakdown = subjects.length > 1;

    const gradeBadge = (pct: number) => {
      const grade = pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';
      const bg = pct >= 80 ? '#dcfce7' : pct >= 70 ? '#dbeafe' : pct >= 60 ? '#fef9c3' : pct >= 50 ? '#ffedd5' : '#fee2e2';
      const color = pct >= 80 ? '#15803d' : pct >= 70 ? '#1d4ed8' : pct >= 60 ? '#a16207' : pct >= 50 ? '#c2410c' : '#b91c1c';
      return `<span style="display:inline-block;padding:1px 6px;border-radius:4px;background:${bg};color:${color};font-weight:700;font-size:8pt;">${grade}</span>`;
    };

    const schoolName = school?.name ?? 'School Portal';
    const printDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

    const activeFilters = [
      resultsFilter.class && `Class: <strong>${resultsFilter.class}</strong>`,
      resultsFilter.course && `Subject: <strong>${resultsFilter.course}</strong>`,
      resultsFilter.session && `Session: <strong>${resultsFilter.session}</strong>`,
      resultsFilter.term && `Term: <strong>${resultsFilter.term} Term</strong>`,
      resultsFilter.student && `Student: <strong>${resultsFilter.student}</strong>`,
    ].filter(Boolean).join(' &nbsp;·&nbsp; ');

    const rows = filteredResults.map((r, i) => {
      const pct = parseFloat(r.percentage) || 0;
      const rowBg = i % 2 === 0 ? '#ffffff' : '#f8fafc';
      return `<tr style="background:${rowBg};">
        <td style="color:#9ca3af;font-size:8pt;">${i + 1}</td>
        <td><strong style="color:#111827;">${r.firstname} ${r.lastname}</strong></td>
        <td style="font-family:monospace;font-size:8pt;color:#6b7280;">${r.student?.user?.uniqueId ?? '—'}</td>
        <td style="color:#374151;">${r.class ?? '—'}</td>
        <td style="color:#374151;">${r.subject ?? '—'}</td>
        <td style="color:#374151;">${r.session ?? '—'}</td>
        <td style="color:#374151;">${r.term ?? '—'}</td>
        <td>
          <span style="font-weight:700;color:${scoreColor(pct)};font-size:10pt;">${r.score}</span>
          <span style="color:#9ca3af;font-size:8pt;margin-left:3px;">${r.percentage}%</span>
        </td>
        <td>${gradeBadge(pct)}</td>
        <td style="color:#6b7280;font-size:8.5pt;">${new Date(r.submittedAt).toLocaleDateString('en-GB')}</td>
      </tr>`;
    }).join('');

    const subjectRows = subjects.map(s => {
      const barWidth = s.avg.toFixed(1);
      return `<tr>
        <td style="font-weight:600;color:#111827;">${s.subj}</td>
        <td style="color:#374151;">${s.count}</td>
        <td>
          <div style="display:flex;align-items:center;gap:6px;">
            <div style="width:80px;height:8px;background:#e5e7eb;border-radius:99px;overflow:hidden;">
              <div style="width:${barWidth}%;height:100%;background:${scoreColor(s.avg)};border-radius:99px;"></div>
            </div>
            <span style="font-weight:700;color:${scoreColor(s.avg)};">${s.avg.toFixed(1)}%</span>
          </div>
        </td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>CBT Results — ${schoolName}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10pt; color: #1f2937; background: #fff; }

    /* ── Header ── */
    .header {
      background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);
      color: white;
      padding: 18px 22px;
      border-radius: 10px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .header-left h1 { font-size: 18pt; font-weight: 800; letter-spacing: -0.02em; }
    .header-left p { font-size: 9pt; opacity: 0.8; margin-top: 3px; }
    .header-right { text-align: right; }
    .header-right .badge {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.3);
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 8.5pt;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .header-right .date { font-size: 8pt; opacity: 0.7; }

    /* ── Filter bar ── */
    .filter-bar {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 8.5pt;
      color: #475569;
      margin-bottom: 14px;
    }

    /* ── Analytics cards ── */
    .analytics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
    .card {
      border-radius: 8px;
      padding: 12px 14px;
      border: 1px solid #e2e8f0;
    }
    .card .label { font-size: 7.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 4px; }
    .card .value { font-size: 17pt; font-weight: 800; line-height: 1; }
    .card .sub { font-size: 8pt; color: #6b7280; margin-top: 3px; }
    .card.blue { background: #eff6ff; border-color: #bfdbfe; }
    .card.blue .value { color: #1d4ed8; }
    .card.green { background: #f0fdf4; border-color: #bbf7d0; }
    .card.green .value { color: #15803d; }
    .card.red { background: #fef2f2; border-color: #fecaca; }
    .card.red .value { color: #b91c1c; }
    .card.amber { background: #fffbeb; border-color: #fde68a; }
    .card.amber .value { color: #b45309; }

    /* ── Two-column section ── */
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
    .section-box {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
    }
    .section-box .section-title {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 7px 12px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #374151;
    }
    .section-box .section-body { padding: 10px 12px; }

    /* ── Grade distribution ── */
    .grade-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .grade-label { width: 16px; font-size: 8.5pt; font-weight: 700; }
    .grade-range { width: 60px; font-size: 7.5pt; color: #9ca3af; }
    .grade-bar-track { flex: 1; height: 9px; background: #e5e7eb; border-radius: 99px; overflow: hidden; }
    .grade-count { width: 30px; text-align: right; font-size: 8pt; color: #374151; font-weight: 600; }

    /* ── Performers ── */
    .performer-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #f1f5f9; }
    .performer-row:last-child { border-bottom: none; }
    .performer-rank { width: 20px; font-size: 8pt; font-weight: 700; color: #9ca3af; }
    .performer-name { flex: 1; font-size: 9pt; font-weight: 600; color: #111827; }
    .performer-score { font-size: 9pt; font-weight: 700; }

    /* ── Subject breakdown ── */
    .subj-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
    .subj-table th { padding: 6px 8px; text-align: left; font-size: 7.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
    .subj-table td { padding: 6px 8px; border-bottom: 1px solid #f1f5f9; }

    /* ── Main results table ── */
    .results-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
    .results-table thead tr {
      background: linear-gradient(90deg, #1e3a5f, #2563eb);
      color: white;
    }
    .results-table thead th { padding: 7px 9px; text-align: left; font-weight: 600; font-size: 8pt; }
    .results-table tbody td { padding: 6px 9px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .results-table tfoot td { padding: 8px 9px; border-top: 2px solid #1e3a5f; font-weight: 700; font-size: 9pt; color: #1e3a5f; background: #f0f4ff; }

    /* ── Footer ── */
    .footer { margin-top: 16px; border-top: 1px solid #e2e8f0; padding-top: 8px; display: flex; justify-content: space-between; font-size: 7.5pt; color: #9ca3af; }

    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .results-table thead tr { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>

  <!-- Header -->
  <div class="header">
    <div class="header-left">
      <h1>${schoolName}</h1>
      <p>Computer Based Test (CBT) — Results Report</p>
    </div>
    <div class="header-right">
      <div class="badge">📋 Official Results</div>
      <div class="date">Printed: ${printDate}</div>
    </div>
  </div>

  <!-- Filter summary -->
  ${activeFilters ? `<div class="filter-bar"><strong>Filters applied:</strong> &nbsp;${activeFilters}</div>` : ''}

  <!-- Results table first -->
  <div class="section-box" style="margin-bottom:14px;">
    <div class="section-title">📋 Full Results (${filteredResults.length} student${filteredResults.length !== 1 ? 's' : ''})</div>
    <table class="results-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Student Name</th>
          <th>Student ID</th>
          <th>Class</th>
          <th>Subject</th>
          <th>Session</th>
          <th>Term</th>
          <th>Score</th>
          <th>Grade</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr>
          <td colspan="7">Total Students: ${filteredResults.length}</td>
          <td colspan="3">Class Average: ${avg.toFixed(1)}% &nbsp;|&nbsp; Pass Rate: ${passRate}%</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <!-- Analytics cards -->
  <div class="analytics">
    <div class="card blue">
      <div class="label">Total Students</div>
      <div class="value">${filteredResults.length}</div>
      <div class="sub">Results in this report</div>
    </div>
    <div class="card blue">
      <div class="label">Average Score</div>
      <div class="value">${avg.toFixed(1)}%</div>
      <div class="sub">Class average</div>
    </div>
    <div class="card green">
      <div class="label">Pass Rate</div>
      <div class="value">${passRate}%</div>
      <div class="sub">${passed} passed · ${failed} failed</div>
    </div>
  </div>

    <!-- Grade distribution + Score summary -->
  <div class="two-col">
    <!-- Grade distribution -->
    <div class="section-box">
      <div class="section-title">📊 Grade Distribution</div>
      <div class="section-body">
        ${[
          { grade: 'A', range: '80–100%', count: gradeCount.A, color: '#16a34a' },
          { grade: 'B', range: '70–79%',  count: gradeCount.B, color: '#2563eb' },
          { grade: 'C', range: '60–69%',  count: gradeCount.C, color: '#d97706' },
          { grade: 'D', range: '50–59%',  count: gradeCount.D, color: '#ea580c' },
          { grade: 'F', range: '0–49%',   count: gradeCount.F, color: '#dc2626' },
        ].map(({ grade, range, count, color }) => {
          const pct = filteredResults.length ? (count / filteredResults.length * 100) : 0;
          return `<div class="grade-row">
            <span class="grade-label" style="color:${color};">${grade}</span>
            <span class="grade-range">${range}</span>
            <div class="grade-bar-track">
              <div style="width:${pct.toFixed(1)}%;height:100%;background:${color};border-radius:99px;"></div>
            </div>
            <span class="grade-count">${count}</span>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Score summary card -->
    <div class="section-box">
      <div class="section-title">📈 Score Summary</div>
      <div class="section-body">
        ${[
          { label: 'Highest Score', value: `${highest.toFixed(1)}%`, color: '#15803d' },
          { label: 'Lowest Score',  value: `${lowest.toFixed(1)}%`,  color: '#b91c1c' },
          { label: 'Class Average', value: `${avg.toFixed(1)}%`,     color: '#1d4ed8' },
          { label: 'Students Passed (≥50%)', value: `${passed} / ${filteredResults.length}`, color: '#15803d' },
          { label: 'Students Failed (<50%)', value: `${failed} / ${filteredResults.length}`, color: '#b91c1c' },
        ].map(({ label, value, color }) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;">
            <span style="font-size:8.5pt;color:#374151;">${label}</span>
            <span style="font-size:10pt;font-weight:700;color:${color};">${value}</span>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  ${showSubjectBreakdown ? `
  <!-- Subject breakdown -->
  <div class="section-box" style="margin-bottom:14px;">
    <div class="section-title">📚 Per-Subject Breakdown</div>
    <div style="padding:0 4px;">
      <table class="subj-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Students</th>
            <th>Average Score</th>
          </tr>
        </thead>
        <tbody>${subjectRows}</tbody>
      </table>
    </div>
  </div>` : ''}

  <!-- Footer -->
  <div class="footer">
    <span>${schoolName} — CBT Results Report</span>
    <span>Generated on ${printDate} &nbsp;|&nbsp; ${filteredResults.length} record${filteredResults.length !== 1 ? 's' : ''}</span>
  </div>

</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      toast.error('Pop-up blocked. Please allow pop-ups for this site and try again.');
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 300);
  };

  const sfLocal = (k: keyof typeof ocrMeta) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setOcrMeta(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @page { size: A4 landscape; margin: 6mm; }
        @media print {
          html, body { background: white !important; margin: 0 !important; padding: 0 !important; }
          .no-print { display: none !important; }

          /* ── Results PDF export ──────────────────────────────────────── */
          /* Hide sidebar (fixed aside) and sticky header navbar            */
          aside, header { display: none !important; }
          /* The content wrapper: reset margin so it fills the full width   */
          .portal-theme > div.flex-1 { margin-left: 0 !important; }
          /* Shrink padding so content fills the page */
          .portal-theme main { padding: 8px 12px !important; }
          /* Fit results table to page */
          #cbt-results-print-area { width: 100% !important; }
          #cbt-results-print-area table { font-size: 10pt !important; border-collapse: collapse !important; }
          #cbt-results-print-area th { font-size: 9pt !important; padding: 4px 6px !important; background: #f1f5f9 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          #cbt-results-print-area td { padding: 4px 6px !important; border-bottom: 1px solid #e2e8f0 !important; }

          /* Bulk OMR: hide non-selected sheets on screen, show all when printing; split front/back */
          .screen-hide { display: block !important; }
          .print-front-only .omr-back { display: none !important; }
          .print-back-only .omr-front { display: none !important; }
          /* Kill the space-y top gap and the sidebar's reserved left margin */
          [class*="space-y"] > * + * { margin-top: 0 !important; }
          .portal-theme > div { margin-left: 0 !important; }
          .print-sheet {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 auto !important;
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
            background: white !important;
            width: auto !important;
            max-width: 285mm !important;
            box-sizing: border-box !important;
            page-break-before: always;
          }
          .print-sheet * { box-sizing: border-box !important; }
          .print-sheet .bubble { border: 1px solid #222 !important; width: 9px !important; height: 9px !important; margin-right: 2px !important; }
          .roll-box { border: 1px solid #222 !important; width: 15px !important; height: 15px !important; margin-right: 2px !important; }
          .print-sheet .omr-container { width: 100% !important; column-gap: 4mm !important; row-gap: 1px !important; }
          .print-sheet .omr-container .flex { gap: 2px !important; }
          .print-sheet .omr-container .text-sm { font-size: 10px !important; }
          .print-sheet .omr-container .text-xs { font-size: 8px !important; }
          .print-sheet .omr-container .min-w-\[140px\] { min-width: 0 !important; }
          .print-sheet .omr-container .gap-3 { gap: 0.35rem !important; }
          .print-sheet .omr-container .gap-4 { gap: 0.4rem !important; }
          .print-sheet .grid-cols-12 > * { min-width: 0 !important; }
          .print-sheet .from-slate-900 { padding: 2.5mm 4mm !important; }
          .print-sheet .mt-3 { margin-top: 2mm !important; }
          .print-sheet .mb-3 { margin-bottom: 2mm !important; }
          .avoid-break { page-break-inside: avoid; }
          .omr-page { page-break-after: always; }
          .omr-page:last-child { page-break-after: auto; }
          .omr-columns { display: grid !important; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important; gap: 4mm !important; }
          .omr-columns > * { min-width: 0 !important; }
          .omr-page { min-height: 196mm !important; display: flex !important; flex-direction: column !important; }
          .omr-page > .omr-columns { flex: 1 1 auto !important; }
          .omr-half { border: 1px solid #94a3b8 !important; border-radius: 6px !important; padding: 2.5mm !important; display: flex !important; flex-direction: column !important; }
          .omr-half-title { font-size: 10px !important; font-weight: 800 !important; text-transform: uppercase !important; letter-spacing: .03em !important; color: #0f172a !important; border-bottom: 2px solid #0f172a !important; padding-bottom: 1px !important; margin-bottom: 2px !important; }
          .omr-back-head { font-size: 9px !important; font-weight: 700 !important; color: #334155 !important; border-bottom: 1px solid #94a3b8 !important; padding-bottom: 1px !important; margin-bottom: 2px !important; }
          .omr-strip { display: flex !important; flex-wrap: wrap !important; gap: 3mm !important; align-items: center !important; margin: 2mm 0 !important; }
        }
        /* non-print / screen fallback and consistent layout */
        .screen-hide { display: none; }
        .print-sheet { max-width: 1100px; margin: 0 auto; }
        .omr-landscape .omr-page { margin-bottom: 14px; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
        .omr-landscape .omr-columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; }
        .omr-landscape .omr-half { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; }
        .omr-rules {
          flex: 1 1 auto;
          min-height: 220px;
          border: 1px dashed #cbd5e1;
          border-radius: 6px;
          background-color: #fff;
          background-image: repeating-linear-gradient(to bottom, #ffffff 0, #ffffff 23px, #cbd5e1 23px, #cbd5e1 24px);
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .omr-landscape .omr-half-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .03em; color: #0f172a; border-bottom: 2px solid #0f172a; padding-bottom: 3px; margin-bottom: 6px; }
        .omr-landscape .omr-back-head { font-size: 11px; font-weight: 700; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; }
        .omr-landscape .omr-strip { display: flex; flex-wrap: wrap; gap: 18px; align-items: center; }
        .omr-sheet { background: #f8fafc; border: 1px solid #e2e8f0; }
        .omr-sheet .sheet-header { border-radius: 1rem; padding: 1.25rem 1.5rem; background: #ffffff; border: 1px solid #e2e8f0; }
        .omr-sheet .sheet-header .title { font-size: 1.15rem; letter-spacing: -0.02em; }
        .omr-sheet .sheet-header .subtitle { color: #4b5563; }
        .omr-sheet .sheet-tip { color: #475569; font-size: 0.9rem; }
        .omr-sheet .sheet-info { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 1rem; padding: 1rem; }
        .omr-sheet .sheet-info .info-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
        .omr-sheet .sheet-info .field-label { font-size: 0.75rem; font-weight: 700; color: #475569; letter-spacing: 0.01em; }
        .omr-sheet .sheet-info .field-value { font-size: 0.95rem; color: #111827; font-weight: 700; }
        .omr-sheet .omr-details { background: #ffffff; border-radius: 1rem; border: 1px solid #e5e7eb; padding: 1rem; }
        .omr-sheet .omr-details .bubble-row { padding: 0.65rem 0.8rem; border-radius: 0.85rem; background: #f8fafc; border: 1px solid #e5e7eb; }
        .omr-sheet .omr-details .bubble-label { display: inline-flex; align-items: center; gap: 0.35rem; color: #475569; font-weight: 700; font-size: 0.75rem; }
        .omr-sheet .omr-details .question-row { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.75rem 0.9rem; border-radius: 0.85rem; border: 1px solid #e5e7eb; background: #ffffff; }
        .omr-sheet .omr-details .question-row + .question-row { margin-top: 0.35rem; }
        .omr-sheet .omr-details .question-number { width: 2.2rem; min-width: 2.2rem; color: #111827; font-weight: 700; }
        .omr-sheet .omr-details .bubble { width: 18px; height: 18px; margin-right: 6px; }
        .omr-sheet .omr-details .roll-box { width: 26px; height: 26px; margin-right: 6px; }
        .omr-sheet .omr-details .photo-preview { border-radius: 1rem; }
        .omr-sheet .text-xs { font-size: 0.75rem; }
        .omr-sheet .text-sm { font-size: 0.95rem; }
        .omr-sheet .text-gray-600 { color: #4b5563 !important; }
        .omr-sheet .print-theory .rotate-90, .omr-sheet .print-theory .-rotate-90 { color: #6b7280; font-weight: 600; }
        .omr-sheet .print-theory .border-dashed { border-style: dashed !important; }
        .roll-box { width: 24px; height: 22px; border: 2px solid #334155; border-radius: 3px; display: inline-flex; align-items: center; justify-content: center; margin-right: 0; background: #fff; }
        .bubble { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #334155; display: inline-flex; align-items: center; justify-content: center; margin-right: 0; background: #fff; box-shadow: inset 0 0 0 2px #fff; }
        .omr-sheet .omr-details .bubble-row:hover { background: #eef2ff; }
        .omr-container .option-group { min-width: 150px; display: flex; gap: 10px; align-items: center; justify-content: space-between }
        .omr-container .text-xs { font-weight: 600; color: #111 }
        @media print {
          .print-theory .rotate-90, .print-theory .-rotate-90 { color: #666 !important }
          .print-theory .border-dashed { border-style: dashed !important }
        }
      `}</style>
      <div className="flex items-center justify-between no-print">
        <h1 className="text-2xl font-bold text-gray-800">CBT Management</h1>
        {tab === 'questions' && manualStep === null && (
          <button onClick={startManualEntry}
            className="flex items-center gap-2 btn-brand text-white px-4 py-2 rounded-xl text-sm font-medium">
            <Plus size={16} /> Add Questions
          </button>
        )}
      </div>

      <div className="flex gap-2 no-print overflow-x-auto sm:overflow-visible">
        <button onClick={() => setTab('questions')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'questions' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          Questions
        </button>
        <button onClick={() => setTab('tests')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'tests' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          <span className="flex items-center gap-1.5"><Calendar size={14} /> Tests</span>
        </button>
        <button onClick={() => setTab('schedules')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'schedules' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          <span className="flex items-center gap-1.5"><Clock size={14} /> Schedules</span>
        </button>
        <button onClick={() => setTab('results')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'results' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          <span className="flex items-center gap-1.5"><BarChart2 size={14} /> Results</span>
        </button>
        <button onClick={() => setTab('omr')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'omr' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          <span className="flex items-center gap-1.5"><Printer size={14} /> OMR Sheet</span>
        </button>
        <button onClick={() => setTab('manual')}
          className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors shrink-0 whitespace-nowrap ${
            tab === 'manual' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          <span className="flex items-center gap-1.5"><FileText size={14} /> Manual Results</span>
        </button>
      </div>

      {tab === 'questions' && (
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={filter.search}
              onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
              placeholder="Search question text…"
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select value={filter.session} onChange={sf('session')} className={SEL_CLS}>
            <option value="">All Sessions</option>
            {sessions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filter.term} onChange={sf('term')} className={SEL_CLS}>
            <option value="">All Terms</option>
            {terms.map(t => <option key={t} value={t}>{t} Term</option>)}
          </select>
          <select value={filter.class} onChange={sf('class')} className={SEL_CLS}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filter.course} onChange={sf('course')} className={SEL_CLS}>
            <option value="">All Subjects</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      {/* ── Manual entry: Setup step ─────────────────────────────────────── */}
      {tab === 'questions' && manualStep === 'setup' && (
        <div className="bg-white rounded-2xl card shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-800">Set Up Questions</h2>
            <button onClick={cancelManual} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Session</label>
              <select required value={manualMeta.session} onChange={e => setManualMeta(p => ({ ...p, session: e.target.value }))} className={`w-full ${SEL_CLS}`}>
                <option value="">Select session</option>
                {sessions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
              <select required value={manualMeta.term} onChange={e => setManualMeta(p => ({ ...p, term: e.target.value }))} className={`w-full ${SEL_CLS}`}>
                <option value="">Select term</option>
                {terms.map(t => <option key={t} value={t}>{t} Term</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <select required value={manualMeta.course} onChange={e => setManualMeta(p => ({ ...p, course: e.target.value }))} className={`w-full ${SEL_CLS}`}>
                <option value="">Select course</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select required value={manualMeta.class} onChange={e => setManualMeta(p => ({ ...p, class: e.target.value }))} className={`w-full ${SEL_CLS}`}>
                <option value="">Select class</option>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input type="number" min="1" max="300" value={manualMeta.duration}
                onChange={e => setManualMeta(p => ({ ...p, duration: e.target.value }))}
                className={`w-full ${SEL_CLS}`} placeholder="30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
              <input type="number" min="1" max="200" value={questionCount}
                onChange={e => setQuestionCount(Math.max(1, parseInt(e.target.value) || 1))}
                className={`w-full ${SEL_CLS}`} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={confirmSetup} className="btn-brand text-white px-5 py-2 rounded-xl text-sm font-medium">
              Continue — Enter {questionCount} Question{questionCount !== 1 ? 's' : ''}
            </button>
            <button onClick={cancelManual} className="border border-gray-200 px-5 py-2 rounded-xl text-sm font-medium hover:bg-gray-50">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Manual entry: Question entry step ────────────────────────────── */}
      {tab === 'questions' && manualStep === 'entry' && (
        <div className="bg-white rounded-2xl card shadow-sm p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Enter Questions</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {manualMeta.course} · {manualMeta.class} · {manualMeta.session} · {manualMeta.term} Term · {manualMeta.duration} min
              </p>
            </div>
            <button onClick={cancelManual} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>

          <div className="space-y-6 mt-5">
            {manualQs.map((q, i) => (
              <div key={i} className={clsx(
                'border rounded-xl p-4 relative',
                q.savedId ? 'border-green-200 bg-green-50/30' : 'border-gray-100 bg-gray-50/50'
              )}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-700">Question {i + 1}</span>
                    {q.savedId && (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full">
                        ✓ Saved
                      </span>
                    )}
                  </div>
                  {manualQs.length > 1 && !q.savedId && (
                    <button onClick={() => removeManualQ(i)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={14} /></button>
                  )}
                </div>
                <div className={clsx('space-y-3', q.savedId && 'opacity-60 pointer-events-none')}>
                  {/* Section label — optional heading/passage shown above this question group */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Section / Passage Heading <span className="text-gray-400 font-normal">(optional — leave blank for regular questions)</span>
                    </label>
                    <RichTextEditor
                      value={q.sectionLabel ?? ''}
                      onChange={val => updateManualQ(i, 'sectionLabel', val)}
                      placeholder="e.g. Read the passage below and answer questions 1–5…"
                      imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                    />
                    <p className="text-[11px] text-amber-600 mt-1">
                      ⚠ If set, this heading is shown above <strong>every question in this section</strong>. Assign the same <strong>Section Order</strong> number to all questions that belong together.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-sm font-medium text-gray-700 shrink-0">Section Order:</label>
                    <input
                      type="number" min="0" max="999"
                      value={q.sectionOrder ?? 0}
                      onChange={e => updateManualQ(i, 'sectionOrder', String(parseInt(e.target.value) || 0))}
                      className={`w-24 ${SEL_CLS}`}
                      title="Questions with the same Section Order are grouped together and shuffled only within their group. Use 0 for ungrouped questions."
                    />
                    <span className="text-xs text-gray-400">Questions with the same number stay grouped together</span>
                  </div>
                  <RichTextEditor
                    value={q.question}
                    onChange={val => updateManualQ(i, 'question', val)}
                    placeholder="Enter question text…"
                    imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['option_a', 'option_b', 'option_c', 'option_d'] as const).map((opt) => (
                      <RichTextEditor
                        key={opt}
                        value={q[opt]}
                        onChange={val => updateManualQ(i, opt, val)}
                        placeholder={`Option ${opt.split('_')[1].toUpperCase()}`}
                        imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-sm font-medium text-gray-700 shrink-0">Correct Answer:</label>
                    <select value={q.answer} onChange={e => updateManualQ(i, 'answer', e.target.value)} className={SEL_CLS}>
                      {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mt-5 pt-5 border-t border-gray-100">
            <button onClick={handleManualSubmit} disabled={manualSubmitting}
              className="btn-brand text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-50">
              {manualSubmitting ? 'Saving…' : `Save ${manualQs.filter(q => q.question.trim() && !q.savedId).length} Unsaved`}
            </button>
            <button onClick={addManualQ}
              className="flex items-center gap-1.5 border border-gray-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 text-gray-700">
              <Plus size={14} /> Add Another
            </button>
            <button onClick={cancelManual} className="ml-auto border border-gray-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 text-gray-600">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Draft resume banner — shown when a saved draft exists after login */}
      {tab === 'questions' && manualStep === null && hasDraft && (
        <div className="flex items-center justify-between gap-4 bg-amber-50 border border-amber-300 rounded-2xl px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <FileText size={18} className="text-amber-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-amber-900">You have an unsaved question draft</p>
              <p className="text-xs text-amber-700 mt-0.5">
                {(() => {
                  const d = loadDraft();
                  if (!d) return 'Draft found in local storage.';
                  const saved = d.qs.filter((q: any) => q.savedId).length;
                  const total = d.qs.length;
                  return `${d.meta.course || 'Unknown subject'} · ${d.meta.class || 'Unknown class'} · ${saved} of ${total} question${total !== 1 ? 's' : ''} saved`;
                })()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={resumeDraft}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors"
            >
              <Play size={14} /> Continue Draft
            </button>
            <button
              onClick={discardDraft}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 text-amber-700 hover:bg-amber-100 text-sm font-medium transition-colors"
            >
              <X size={14} /> Discard
            </button>
          </div>
        </div>
      )}

      {/* OCR / Bulk Upload Section */}
      {tab === 'questions' && manualStep === null && (
        <div className="bg-white rounded-2xl card shadow-sm p-6 border border-dashed border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Upload size={18} className="text-blue-500" /> Upload Questions (OCR / Document)
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Upload an image, PDF, Word document, or text file. An AI model reads the paper and returns the questions,
            their options and the answer you marked, whatever layout the paper uses.
            <span className="block mt-1 text-xs text-gray-400">
              Photographs and scans are read as images. Numbered options in any style (<em>A.</em>, <em>(a)</em>, <em>A)</em>),
              section headings and separate answer keys are all understood. Nothing is guessed — a question the paper does
              not answer comes back blank for you to fill in, and the table below lets you correct anything before importing.
            </span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Session</label>
              <select value={ocrMeta.session} onChange={sfLocal('session')} className={`w-full ${SEL_CLS}`}>
                <option value="">Select session</option>
                {sessions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
              <select value={ocrMeta.term} onChange={sfLocal('term')} className={`w-full ${SEL_CLS}`}>
                <option value="">Select term</option>
                {terms.map(t => <option key={t} value={t}>{t} Term</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <select value={ocrMeta.course} onChange={sfLocal('course')} className={`w-full ${SEL_CLS}`}>
                <option value="">Select course</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select value={ocrMeta.class} onChange={sfLocal('class')} className={`w-full ${SEL_CLS}`}>
                <option value="">Select class</option>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
              <input
                type="number" min="1" max="300" value={ocrMeta.duration}
                onChange={e => setOcrMeta(p => ({ ...p, duration: e.target.value }))}
                className={`w-full ${SEL_CLS}`} placeholder="30"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium cursor-pointer hover:bg-gray-200">
              <Upload size={16} /> Choose File
              <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.pdf,.docx,.doc,.txt" className="hidden" onChange={handleFileChange} />
            </label>
            {uploadFile && (
              <span className="text-sm text-gray-600 flex items-center gap-2">
                <FileText size={16} /> {uploadFile.name}
                <button onClick={() => { setUploadFile(null); setParsedQuestions([]); setOcrWarnings([]); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-red-500 hover:text-red-700"><X size={16} /></button>
              </span>
            )}
            {uploadFile && !uploading && parsedQuestions.length === 0 && (
              <button onClick={processFile} className="btn-brand text-white px-4 py-2 rounded-xl text-sm font-medium">
                Extract Questions
              </button>
            )}
          </div>

          {uploadProgress && (
            <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-xl text-sm">
              {uploadProgress}
            </div>
          )}

          {ocrWarnings.length > 0 && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-sm font-medium text-amber-800 flex items-center gap-2 mb-1">
                <AlertCircle size={15} /> Check these before importing
              </p>
              <ul className="list-disc pl-5 space-y-0.5">
                {ocrWarnings.map((warning, i) => (
                  <li key={i} className="text-xs text-amber-700">{warning}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Parsed Questions Preview */}
          {parsedQuestions.length > 0 && (
            <div className="border rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Extracted Questions ({parsedQuestions.length})</h3>
                <div className="flex gap-2">
                  <button onClick={handleBulkCreate} disabled={bulkSubmitting}
                    className="btn-brand text-white px-4 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50">
                    {bulkSubmitting ? 'Importing…' : 'Import All'}
                  </button>
                  <button onClick={() => { setParsedQuestions([]); setOcrWarnings([]); }} className="border border-gray-200 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-50">
                    Clear
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-gray-600 sticky top-0">
                    <tr>
                      <th className="p-2 text-left w-10">#</th>
                      <th className="p-2 text-left min-w-[180px]">Question</th>
                      <th className="p-2 text-left min-w-[100px]">Option A</th>
                      <th className="p-2 text-left min-w-[100px]">Option B</th>
                      <th className="p-2 text-left min-w-[100px]">Option C</th>
                      <th className="p-2 text-left min-w-[100px]">Option D</th>
                      <th className="p-2 text-left w-16">Answer</th>
                      <th className="p-2 text-left min-w-[180px]">Section Heading</th>
                      <th className="p-2 text-left w-20">Section Order</th>
                      <th className="p-2 text-center w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {parsedQuestions.map((q, i) => {
                      const isNewSection = q.sectionLabel && (i === 0 || parsedQuestions[i - 1].sectionOrder !== q.sectionOrder);
                      return (
                        <React.Fragment key={i}>
                          {isNewSection && (
                            <tr key={`section-${i}`} className="bg-amber-50">
                              <td colSpan={10} className="px-3 py-2">
                                <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wide mr-2">Section:</span>
                                <SectionLabel
                                  text={q.sectionLabel}
                                  className="inline text-xs text-amber-800"
                                />
                              </td>
                            </tr>
                          )}
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="p-2 text-gray-500">{i + 1}</td>
                            <td className="p-2">
                              <RichTextEditor
                                value={q.question}
                                onChange={val => updateParsedQuestion(i, 'question', val)}
                                placeholder="Question text"
                                imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                              />
                            </td>
                            <td className="p-2">
                              <RichTextEditor
                                value={q.option1}
                                onChange={val => updateParsedQuestion(i, 'option1', val)}
                                placeholder="Option A"
                                imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                              />
                            </td>
                            <td className="p-2">
                              <RichTextEditor
                                value={q.option2}
                                onChange={val => updateParsedQuestion(i, 'option2', val)}
                                placeholder="Option B"
                                imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                              />
                            </td>
                            <td className="p-2">
                              <RichTextEditor
                                value={q.option3}
                                onChange={val => updateParsedQuestion(i, 'option3', val)}
                                placeholder="Option C"
                                imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                              />
                            </td>
                            <td className="p-2">
                              <RichTextEditor
                                value={q.option4}
                                onChange={val => updateParsedQuestion(i, 'option4', val)}
                                placeholder="Option D"
                                imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                              />
                            </td>
                            <td className="p-2">
                              <select value={q.answer} onChange={(e) => updateParsedQuestion(i, 'answer', e.target.value)} className={SEL_CLS}>
                                {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
                              </select>
                            </td>
                            <td className="p-2">
                              <textarea
                                value={q.sectionLabel}
                                onChange={(e) => updateParsedQuestion(i, 'sectionLabel', e.target.value)}
                                placeholder="Section heading (optional)"
                                className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                                rows={2}
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number" min="0" max="999"
                                value={q.sectionOrder}
                                onChange={(e) => updateParsedQuestion(i, 'sectionOrder', parseInt(e.target.value) || 0)}
                                className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <button onClick={() => removeParsedQuestion(i)} className="text-red-500 hover:text-red-700"><Trash2 size={15} /></button>
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <div className={`bg-white rounded-2xl card shadow-sm p-6${tab === 'tests' || tab === 'schedules' ? ' hidden' : ''}`}>
        {loading ? (
          <div className="space-y-3 skeleton-stagger">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-start justify-between p-4 border border-gray-100 rounded-xl">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="shimmer h-4 w-3/4" />
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {[...Array(4)].map((_, j) => (
                      <div key={j} className="shimmer h-8 w-full" />
                    ))}
                  </div>
                </div>
                <div className="shimmer w-12 h-12 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        ) : tab === 'questions' ? (
          questions.length === 0 ? (
            <EmptyState icon={HelpCircle} message="No questions found. Use the filters above to load questions." card={false} />
          ) : (
            <div className="space-y-3">
              {(() => {
                const filtered = filter.search
                  ? questions.filter((q: any) =>
                      q.question?.toLowerCase().includes(filter.search.toLowerCase()) ||
                      q.course?.toLowerCase().includes(filter.search.toLowerCase()) ||
                      (q as any).class?.toLowerCase().includes(filter.search.toLowerCase())
                    )
                  : questions;
                if (filtered.length === 0) return (
                  <EmptyState icon={HelpCircle} message={`No questions match "${filter.search}".`} card={false} />
                );
                return (
                  <>
                    <p className="text-xs text-gray-400 px-1">
                      Showing {filtered.length} of {questions.length} question{questions.length !== 1 ? 's' : ''}
                      {filter.course && <span> · {filter.course}</span>}
                      {filter.class && <span> · {filter.class}</span>}
                    </p>

                    {/* Bulk action toolbar */}
                    <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                      <button
                        onClick={() => toggleSelectAll(filtered.map((q: any) => String(q.id)))}
                        className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 font-medium"
                      >
                        {filtered.every((q: any) => selectedIds.has(String(q.id))) && filtered.length > 0
                          ? <CheckSquare size={15} className="text-blue-600" />
                          : <Square size={15} />}
                        {filtered.every((q: any) => selectedIds.has(String(q.id))) && filtered.length > 0
                          ? 'Deselect All'
                          : `Select All${filter.class || filter.course || filter.session || filter.term || filter.search ? ' Filtered' : ''} (${filtered.length})`}
                      </button>
                      {selectedIds.size > 0 && (
                        <button
                          onClick={() => handleBulkDelete(Array.from(selectedIds))}
                          disabled={bulkDeleting}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
                        >
                          <Trash2 size={13} />
                          {bulkDeleting ? 'Deleting…' : `Delete Selected (${selectedIds.size})`}
                        </button>
                      )}
                    </div>

                    {/* ── Grouped by subject + class ──────────────────────── */}
                    {(() => {
                      // Build ordered list of unique "subject — class" groups
                      const groupOrder: string[] = [];
                      const byGroup: Record<string, any[]> = {};
                      for (const q of filtered) {
                        const subject = q.course ?? 'General';
                        const cls = (q as any).class ?? 'All Classes';
                        const key = `${subject}||${cls}`;
                        if (!byGroup[key]) { byGroup[key] = []; groupOrder.push(key); }
                        byGroup[key].push(q);
                      }
                      return groupOrder.map((key) => {
                        const [subject, cls] = key.split('||');
                        const groupQs = byGroup[key];
                        return (
                          <div key={key} className="rounded-2xl border border-gray-200 overflow-hidden">
                            {/* Subject + class header */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-3 flex items-center justify-between">
                              <div>
                                <p className="text-white font-bold text-base tracking-wide uppercase">{subject}</p>
                                <p className="text-blue-100 text-xs mt-0.5">
                                  Class: <span className="font-semibold text-white">{cls}</span> &nbsp;·&nbsp;
                                  {groupQs.length} question{groupQs.length !== 1 ? 's' : ''} · Answer <span className="font-semibold">all</span> questions
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full block">
                                  {groupQs.length} Qs
                                </span>
                                <span className="text-blue-100 text-[10px] mt-1 block">{cls}</span>
                              </div>
                            </div>

                            {/* Instructions line */}
                            <div className="bg-blue-50 border-b border-blue-100 px-5 py-2">
                              <p className="text-xs text-blue-700 font-medium">
                                Instructions: Choose the most correct option for each question. Questions are numbered 1–{groupQs.length} for this subject.
                              </p>
                            </div>

                            {/* Questions for this group */}
                            <div className="divide-y divide-gray-100">
                              {groupQs.map((q: any, qIdx: number) => {
                                const qNum = qIdx + 1;
                                const prevQ = groupQs[qIdx - 1];
                                const sectionChanged = q.sectionLabel && (qIdx === 0 || (prevQ?.sectionOrder ?? -1) !== (q.sectionOrder ?? 0));
                                return (
                                  <div key={q.id}>
                                    {/* Section heading */}
                                    {sectionChanged && (
                                      <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5">
                                        <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wide mb-1">
                                          Section
                                        </p>
                                        <SectionLabel
                                          text={q.sectionLabel}
                                          className="text-sm font-semibold text-amber-900 leading-relaxed"
                                        />
                                      </div>
                                    )}

                                    {/* Inline edit form */}
                                    {editingId === String(q.id) ? (
                                      <form onSubmit={handleEditSubmit} className="border border-blue-200 rounded-xl m-3 p-4 bg-blue-50/30 space-y-3">
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="text-sm font-semibold text-gray-700">Editing Question {qNum}</span>
                                          <button type="button" onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
                                        </div>
                                        <div>
                                          <label className="block text-xs font-medium text-gray-500 mb-1">Section / Passage Heading <span className="text-gray-400 font-normal">(optional)</span></label>
                                          <RichTextEditor
                                            value={(editForm as any).sectionLabel ?? ''}
                                            onChange={val => setEditForm(p => ({ ...p, sectionLabel: val } as any))}
                                            placeholder="e.g. Read the passage below and answer questions…"
                                            imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                                          />
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <label className="text-sm font-medium text-gray-700 shrink-0">Section Order:</label>
                                          <input
                                            type="number" min="0" max="999"
                                            value={(editForm as any).sectionOrder ?? 0}
                                            onChange={e => setEditForm(p => ({ ...p, sectionOrder: parseInt(e.target.value) || 0 } as any))}
                                            className={`w-24 ${SEL_CLS}`}
                                          />
                                          <span className="text-xs text-gray-400">Same number = same group</span>
                                        </div>
                                        <RichTextEditor
                                          value={editForm.question}
                                          onChange={val => setEditForm(p => ({ ...p, question: val }))}
                                          placeholder="Question text…"
                                          imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                                        />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                          {(['option_a', 'option_b', 'option_c', 'option_d'] as const).map((opt) => (
                                            <RichTextEditor
                                              key={opt}
                                              value={editForm[opt]}
                                              onChange={val => setEditForm(p => ({ ...p, [opt]: val }))}
                                              placeholder={`Option ${opt.split('_')[1].toUpperCase()}`}
                                              imageUploadUrl={CBT_IMAGE_UPLOAD_URL}
                                            />
                                          ))}
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <label className="text-sm font-medium text-gray-700 shrink-0">Correct Answer:</label>
                                          <select value={editForm.answer} onChange={e => setEditForm(p => ({ ...p, answer: e.target.value }))} className={SEL_CLS}>
                                            {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
                                          </select>
                                          <button type="submit" disabled={editSubmitting}
                                            className="ml-auto btn-brand text-white px-4 py-1.5 rounded-xl text-sm font-medium disabled:opacity-50">
                                            {editSubmitting ? 'Saving…' : 'Save'}
                                          </button>
                                        </div>
                                      </form>
                                    ) : (
                                      <div className={clsx(
                                        'flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition-colors',
                                        selectedIds.has(String(q.id)) ? 'bg-blue-50/40' : ''
                                      )}>
                                        {/* Checkbox */}
                                        <button
                                          onClick={() => toggleSelect(String(q.id))}
                                          className="mt-0.5 shrink-0 text-gray-400 hover:text-blue-600"
                                          aria-label="Select question"
                                        >
                                          {selectedIds.has(String(q.id))
                                            ? <CheckSquare size={16} className="text-blue-600" />
                                            : <Square size={16} />}
                                        </button>

                                        {/* Question number badge */}
                                        <span className="shrink-0 w-7 h-7 rounded-full bg-gray-100 text-gray-600 text-xs font-bold flex items-center justify-center mt-0.5">
                                          {qNum}
                                        </span>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium text-gray-800">
                                            <HtmlText html={q.question} className="[&_p]:inline [&_p]:m-0" />
                                          </p>
                                          <div className="grid grid-cols-2 gap-1 mt-2">
                                            {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                                              <p key={letter} className={`text-xs px-2 py-1 rounded-lg ${
                                                q.answer === letter ? 'bg-green-100 text-green-700 font-semibold' : 'text-gray-500'
                                              }`}>
                                                {letter}. <HtmlText html={(q as any)[`option${letter}`] ?? ''} className="[&_p]:inline [&_p]:m-0" />
                                              </p>
                                            ))}
                                          </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-1 shrink-0">
                                          <button onClick={() => openEdit(q)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil size={15} /></button>
                                          <button onClick={() => handleDelete(q.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={15} /></button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Group footer */}
                            <div className="bg-gray-50 border-t border-gray-200 px-5 py-2 flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                End of <span className="font-semibold">{subject}</span> — <span className="font-semibold">{cls}</span>
                              </span>
                              <span className="text-xs text-gray-400">{groupQs.length} question{groupQs.length !== 1 ? 's' : ''}</span>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </>
                );
              })()}
            </div>
          )
        ) : tab === 'results' ? (
          <div>
            {/* Filter row */}
            <div className="flex flex-wrap gap-3 mb-4 items-center">
              {/* Student search — client-side filter, triggered on Enter */}
              <div className="relative min-w-48 flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  value={studentInput}
                  onChange={(e) => setStudentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setResultsFilter(p => ({ ...p, student: studentInput.trim() }));
                    } else if (e.key === 'Escape') {
                      setStudentInput('');
                      setResultsFilter(p => ({ ...p, student: '' }));
                    }
                  }}
                  placeholder="Search student name or ID… (press Enter)"
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {(studentInput || resultsFilter.student) && (
                  <button
                    onClick={() => { setStudentInput(''); setResultsFilter(p => ({ ...p, student: '' })); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <select value={resultsFilter.class} onChange={(e) => setResultsFilter(p => ({ ...p, class: e.target.value }))} className={SEL_CLS}>
                <option value="">All Classes</option>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={resultsFilter.course} onChange={(e) => setResultsFilter(p => ({ ...p, course: e.target.value }))} className={SEL_CLS}>
                <option value="">All Subjects</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={resultsFilter.session} onChange={(e) => setResultsFilter(p => ({ ...p, session: e.target.value }))} className={SEL_CLS}>
                <option value="">All Sessions</option>
                {sessions.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={resultsFilter.term} onChange={(e) => setResultsFilter(p => ({ ...p, term: e.target.value }))} className={SEL_CLS}>
                <option value="">All Terms</option>
                {terms.map(t => <option key={t} value={t}>{t} Term</option>)}
              </select>
              <select value={resultsFilter.teacher} onChange={(e) => setResultsFilter(p => ({ ...p, teacher: e.target.value }))} className={SEL_CLS}>
                <option value="">All Teachers</option>
                {resultsTeachers.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <button
                onClick={handleExportResultsPDF}
                disabled={filteredResults.length === 0}
                className="btn-brand text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 ml-auto no-print disabled:opacity-50"
              >
                <Download size={16} /> Export to PDF
              </button>
            </div>

            {/* Summary bar */}
            {results.length > 0 && (
              <div className="no-print flex items-center gap-2 mb-3 px-1 text-sm text-gray-600">
                <span>
                  Showing <span className="font-semibold text-gray-900">{filteredResults.length}</span>
                  {filteredResults.length !== results.length && (
                    <span className="text-gray-400"> of {results.length}</span>
                  )} result{filteredResults.length !== 1 ? 's' : ''}
                </span>
                {resultsFilter.student && (
                  <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    Student: &quot;{resultsFilter.student}&quot;
                    <button onClick={() => { setStudentInput(''); setResultsFilter(p => ({ ...p, student: '' })); }} className="hover:text-blue-900"><X size={11} /></button>
                  </span>
                )}
                {resultsFilter.class && (
                  <span className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                    {resultsFilter.class}
                  </span>
                )}
                {resultsFilter.course && (
                  <span className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                    {resultsFilter.course}
                  </span>
                )}
              </div>
            )}

            {results.length === 0 ? (
              <EmptyState icon={BarChart2} message="No CBT results yet. Apply filters above to load results." card={false} />
            ) : filteredResults.length === 0 ? (
              <EmptyState icon={BarChart2} message={`No results match "${resultsFilter.student}".`} card={false} />
            ) : (
              <div className="overflow-x-auto" id="cbt-results-print-area">
                {/* Bulk action toolbar */}
                <div className="no-print flex items-center gap-3 mb-3">
                  <button
                    onClick={() => setSelectedResultIds(
                      selectedResultIds.size === filteredResults.length
                        ? new Set()
                        : new Set(filteredResults.map(r => r.id))
                    )}
                    className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 font-medium"
                  >
                    {selectedResultIds.size === filteredResults.length && filteredResults.length > 0
                      ? <CheckSquare size={15} className="text-red-500" />
                      : <Square size={15} />}
                    {selectedResultIds.size === filteredResults.length && filteredResults.length > 0
                      ? 'Deselect All'
                      : `Select All (${filteredResults.length})`}
                  </button>
                  {selectedResultIds.size > 0 && (
                    <button
                      onClick={handleBulkDeleteResults}
                      disabled={bulkDeletingResults}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium disabled:opacity-50 transition-colors"
                    >
                      <Trash2 size={13} />
                      {bulkDeletingResults ? 'Deleting…' : `Delete Selected (${selectedResultIds.size})`}
                    </button>
                  )}
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-3 font-medium no-print w-8"></th>
                      <th className="pb-3 font-medium">#</th>
                      <th className="pb-3 font-medium">Student</th>
                      <th className="pb-3 font-medium">Student ID</th>
                      <th className="pb-3 font-medium">Class</th>
                      <th className="pb-3 font-medium">Subject</th>
                      <th className="pb-3 font-medium">Session</th>
                      <th className="pb-3 font-medium">Term</th>
                      <th className="pb-3 font-medium">Teacher(s)</th>
                      <th className="pb-3 font-medium">Score</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium no-print"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredResults.map((r, i) => (
                      <tr key={r.id} className={`hover:bg-gray-50 ${selectedResultIds.has(r.id) ? 'bg-red-50/40' : ''}`}>
                        <td className="py-3 no-print">
                          <button
                            onClick={() => setSelectedResultIds(prev => {
                              const n = new Set(prev);
                              n.has(r.id) ? n.delete(r.id) : n.add(r.id);
                              return n;
                            })}
                            className="text-gray-400 hover:text-red-500"
                          >
                            {selectedResultIds.has(r.id)
                              ? <CheckSquare size={15} className="text-red-500" />
                              : <Square size={15} />}
                          </button>
                        </td>
                        <td className="py-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="py-3 font-medium text-gray-800">{r.firstname} {r.lastname}</td>
                        <td className="py-3 text-gray-500 font-mono text-xs">{r.student?.user?.uniqueId ?? '—'}</td>
                        <td className="py-3 text-gray-500">{r.class ?? '—'}</td>
                        <td className="py-3 text-gray-500">{r.subject ?? '—'}</td>
                        <td className="py-3 text-gray-500">{r.session ?? '—'}</td>
                        <td className="py-3 text-gray-500">{r.term ?? '—'}</td>
                        <td className="py-3 text-gray-500">{(r.teachers ?? []).join(', ') || '—'}</td>
                        <td className="py-3"><span className="font-semibold text-gray-800">{r.score}</span><span className="text-gray-400 text-xs ml-1">({r.percentage}%)</span></td>
                        <td className="py-3 text-gray-500">{new Date(r.submittedAt).toLocaleDateString()}</td>
                        <td className="py-3 no-print">
                          <button onClick={() => handleDeleteResult(r)} className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg">
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-gray-200">
                    <tr>
                      <td colSpan={8} className="pt-3 text-sm font-semibold text-gray-700">
                        Total: {filteredResults.length} student{filteredResults.length !== 1 ? 's' : ''}
                        {filteredResults.length !== results.length && <span className="text-gray-400 font-normal"> (filtered from {results.length})</span>}
                      </td>
                      <td colSpan={3} className="no-print" />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {tab === 'omr' && (
        <div className="space-y-6">
          <div className="no-print bg-white rounded-2xl card shadow-sm p-6 border border-gray-100">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Printable OMR Answer Sheet</h2>
                <p className="text-sm text-gray-500 mt-1">Use this sheet for objective and theory responses. It is optimized for printing or saving as PDF.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={!selectedOmrStudents.length}
                  onClick={() => handlePrintOmrSide('front')}
                  className="btn-brand text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  <Printer size={16} /> Print Front Page
                </button>
                <button
                  disabled={!selectedOmrStudents.length}
                  onClick={() => handlePrintOmrSide('back')}
                  className="btn-brand text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  <Printer size={16} /> Print Back Page
                </button>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" />
                  In the print dialog, set <strong>Orientation → Landscape</strong> so the sheet fits on A4.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select value={omrClass} onChange={handleOmrClassChange} className={SEL_CLS + ' w-full'}>
                    <option value="">Select class</option>
                    {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                    <select value={omrSubject} onChange={(e) => setOmrSubject(e.target.value)} className={`${SEL_CLS} w-full`}>
                      <option value="">Select subject</option>
                      {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Session</label>
                    <select value={omrSession} onChange={(e) => setOmrSession(e.target.value)} className={`${SEL_CLS} w-full`}>
                      <option value="">Select session</option>
                      {sessions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
                    <select value={omrTerm} onChange={(e) => setOmrTerm(e.target.value)} className={`${SEL_CLS} w-full`}>
                      <option value="">Select term</option>
                      {terms.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input type="date" value={omrDate} onChange={(e) => setOmrDate(e.target.value)} className={`${SEL_CLS} w-full`} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Students to print: {selectedOmrStudents.length}/{omrClassStudents.length}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={selectAllOmr} disabled={!omrClassStudents.length} className="text-xs font-medium text-blue-600 hover:underline disabled:opacity-40">Select all</button>
                    <button onClick={clearAllOmr} disabled={!omrClassStudents.length} className="text-xs font-medium text-gray-500 hover:underline disabled:opacity-40">Clear</button>
                  </div>
                </div>
                <div className="border rounded-xl max-h-64 overflow-y-auto divide-y divide-gray-100">
                  {!omrClass ? (
                    <p className="p-3 text-sm text-gray-400">Select a class to see its students.</p>
                  ) : omrClassStudents.length === 0 ? (
                    <p className="p-3 text-sm text-gray-400">No students found for this class.</p>
                  ) : (
                    omrClassStudents.map((s) => {
                      const id = String(s.student_id);
                      const checked = selectedOmrIds.has(id);
                      return (
                        <label key={id} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                          <input type="checkbox" checked={checked} onChange={() => toggleOmrStudent(id)} className="accent-blue-600" />
                          <span className="text-sm text-gray-800">{`${s.firstname ?? ''} ${s.lastname ?? ''}`.trim()}</span>
                          <span className="text-xs text-gray-400 ml-auto font-mono">{id}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="no-print text-xs text-gray-500">
            Preview shows the first selected student. Printing includes all {selectedOmrStudents.length} selected student(s).
          </div>

          {selectedOmrStudents.map((s, i) => (
            <div key={String(s.student_id)} className={i === 0 ? '' : 'screen-hide'}>
              {renderOmrSheet(s)}
            </div>
          ))}
        </div>
      )}

      {/* ── Tests tab ────────────────────────────────────────────────── */}
      {tab === 'tests' && (
        <div className="bg-white rounded-2xl card shadow-sm p-6">
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              All CBT tests created so far. Use this tab to review tests and change their subjects if needed.
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                  <div className="space-y-2 flex-1">
                    <div className="shimmer h-4 w-48" />
                    <div className="shimmer h-3 w-64" />
                  </div>
                  <div className="shimmer h-8 w-28 rounded-lg" />
                </div>
              ))}
            </div>
          ) : tests.length === 0 ? (
            <EmptyState icon={Calendar} message="No tests found. Add questions first to create a test." card={false} />
          ) : (
            <div className="space-y-3">
              {tests.map((test) => {
                const now = new Date();
                const start = test.startTime ? new Date(test.startTime) : null;
                const end = test.endTime ? new Date(test.endTime) : null;
                const isScheduled = !!(start && end);
                const isLive = isScheduled && now >= start! && now <= end!;
                const isUpcoming = isScheduled && now < start!;
                const isExpired = isScheduled && now > end!;

                return (
                  <div key={test.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-900 text-sm">{test.course}</p>
                        <span className="text-gray-400 text-xs">·</span>
                        <p className="text-sm text-gray-500">{test.class}</p>
                        <span className="text-gray-400 text-xs">·</span>
                        <p className="text-xs text-gray-400">{test.questionCount} question{test.questionCount !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                        {!isScheduled && (
                          <span className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                            <AlertCircle size={11} /> No schedule set
                          </span>
                        )}
                        {isLive && (
                          <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium animate-pulse">
                            <CheckCircle2 size={11} /> Live now
                          </span>
                        )}
                        {isUpcoming && (
                          <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                            <Clock size={11} /> Upcoming
                          </span>
                        )}
                        {isExpired && (
                          <span className="flex items-center gap-1 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                            <AlertCircle size={11} /> Expired
                          </span>
                        )}
                        {isScheduled && (
                          <span className="text-xs text-gray-500">
                            {new Date(test.startTime!).toLocaleString()} → {new Date(test.endTime!).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => openSubjectModal(test)}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 shrink-0"
                      >
                        <Pencil size={14} /> Change Subject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Schedules tab ────────────────────────────────────────────────── */}
      {tab === 'schedules' && (
        <div className="bg-white rounded-2xl card shadow-sm p-6">
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              Students can <strong>only access</strong> a subject's CBT within its scheduled window.
              Tests with no schedule set are <strong>blocked</strong> from students.
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                  <div className="space-y-2 flex-1">
                    <div className="shimmer h-4 w-48" />
                    <div className="shimmer h-3 w-64" />
                  </div>
                  <div className="shimmer h-8 w-28 rounded-lg" />
                </div>
              ))}
            </div>
          ) : tests.length === 0 ? (
            <EmptyState icon={Calendar} message="No tests found. Add questions first to create a test." card={false} />
          ) : (
            <div className="space-y-3">
              {tests.map((test) => {
                const now = new Date();
                const start = test.startTime ? new Date(test.startTime) : null;
                const end = test.endTime ? new Date(test.endTime) : null;
                const isScheduled = !!(start && end);
                const isLive = isScheduled && now >= start! && now <= end!;
                const isUpcoming = isScheduled && now < start!;
                const isExpired = isScheduled && now > end!;

                return (
                  <div key={test.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-900 text-sm">{test.course}</p>
                        <span className="text-gray-400 text-xs">·</span>
                        <p className="text-sm text-gray-500">{test.class}</p>
                        <span className="text-gray-400 text-xs">·</span>
                        <p className="text-xs text-gray-400">{test.questionCount} question{test.questionCount !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                        {!isScheduled && (
                          <span className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                            <AlertCircle size={11} /> No schedule — blocked
                          </span>
                        )}
                        {isLive && (
                          <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium animate-pulse">
                            <CheckCircle2 size={11} /> Live now
                          </span>
                        )}
                        {isUpcoming && (
                          <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                            <Clock size={11} /> Upcoming
                          </span>
                        )}
                        {isExpired && (
                          <span className="flex items-center gap-1 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                            <AlertCircle size={11} /> Expired
                          </span>
                        )}
                        {isScheduled && (
                          <span className="text-xs text-gray-500">
                            {new Date(test.startTime!).toLocaleString()} → {new Date(test.endTime!).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => openScheduleModal(test)}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 shrink-0"
                      >
                        <Clock size={14} /> {isScheduled ? 'Edit Schedule' : 'Set Schedule'}
                      </button>
                      <button
                        onClick={() => openSubjectModal(test)}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 shrink-0"
                      >
                        <Pencil size={14} /> Change Subject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Schedule Modal ──────────────────────────────────────────────── */}
      {scheduleModal.open && scheduleModal.test && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="font-semibold text-gray-900">Set CBT Schedule</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {scheduleModal.test.course} · {scheduleModal.test.class}
                </p>
              </div>
              <button onClick={() => setScheduleModal({ open: false })}><X size={20} className="text-gray-400" /></button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                Students can only access this CBT between the start and end times you set.
                Outside this window the test is <strong>invisible</strong> to students.
              </p>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Start Date &amp; Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={scheduleForm.startTime}
                  onChange={(e) => setScheduleForm(p => ({ ...p, startTime: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  End Date &amp; Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={scheduleForm.endTime}
                  onChange={(e) => setScheduleForm(p => ({ ...p, endTime: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              {scheduleForm.startTime && scheduleForm.endTime && new Date(scheduleForm.startTime) < new Date(scheduleForm.endTime) && (
                <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <CheckCircle2 size={13} />
                  Window: {new Date(scheduleForm.endTime).getTime() - new Date(scheduleForm.startTime).getTime() > 0
                    ? (() => {
                        const diffMs = new Date(scheduleForm.endTime).getTime() - new Date(scheduleForm.startTime).getTime();
                        const diffMins = Math.round(diffMs / 60000);
                        const h = Math.floor(diffMins / 60);
                        const m = diffMins % 60;
                        return h > 0 ? `${h}h ${m}m` : `${m}m`;
                      })()
                    : '—'
                  }
                </div>
              )}
            </div>

            <div className="flex gap-2 p-6 border-t border-gray-100">
              {scheduleModal.test.startTime && (
                <button
                  onClick={handleClearSchedule}
                  disabled={scheduleSaving}
                  className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                >
                  Clear Schedule
                </button>
              )}
              <button
                onClick={() => setScheduleModal({ open: false })}
                className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSchedule}
                disabled={scheduleSaving}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {subjectModal.open && subjectModal.test && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="font-semibold text-gray-900">Change CBT Subject</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Update the subject for this test and all its existing questions.
                </p>
              </div>
              <button onClick={() => setSubjectModal({ open: false })}><X size={20} className="text-gray-400" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <select
                  value={subjectForm.course}
                  onChange={(e) => setSubjectForm({ course: e.target.value })}
                  className={`w-full ${SEL_CLS}`}
                >
                  <option value="">Select subject</option>
                  {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                <p className="font-semibold text-gray-900">Current test:</p>
                <p>{subjectModal.test.course} · {subjectModal.test.class}</p>
              </div>
            </div>

            <div className="flex gap-2 p-6 border-t border-gray-100">
              <button
                onClick={() => setSubjectModal({ open: false })}
                className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSubject}
                disabled={subjectSaving}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                Save Subject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Manual Results Tab ──────────────────────────────────────────── */}
      {tab === 'manual' && (
        <div className="space-y-4">
          {/* Header info */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 flex items-start gap-3 no-print">
            <AlertCircle size={16} className="text-blue-600 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-800">
              Enter scores manually for students who took the test on paper or offline.
              Progress is <strong>automatically saved</strong> to your browser — you can close this page and return later without losing scores.
            </p>
          </div>

          {/* Meta filters */}
          <div className="bg-white rounded-2xl card shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Test Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="col-span-2 sm:col-span-1 lg:col-span-1">
                <label className="block text-xs font-medium text-gray-600 mb-1">Class <span className="text-red-500">*</span></label>
                <select
                  value={manualResultsMeta.class}
                  onChange={e => {
                    const val = e.target.value;
                    setManualResultsMeta(p => ({ ...p, class: val }));
                    loadManualStudents({ ...manualResultsMeta, class: val });
                  }}
                  className={`w-full ${SEL_CLS}`}
                >
                  <option value="">Select class</option>
                  {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subject <span className="text-red-500">*</span></label>
                <select
                  value={manualResultsMeta.course}
                  onChange={e => setManualResultsMeta(p => ({ ...p, course: e.target.value }))}
                  className={`w-full ${SEL_CLS}`}
                >
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Session <span className="text-red-500">*</span></label>
                <select
                  value={manualResultsMeta.session}
                  onChange={e => setManualResultsMeta(p => ({ ...p, session: e.target.value }))}
                  className={`w-full ${SEL_CLS}`}
                >
                  <option value="">Select session</option>
                  {sessions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Term <span className="text-red-500">*</span></label>
                <select
                  value={manualResultsMeta.term}
                  onChange={e => setManualResultsMeta(p => ({ ...p, term: e.target.value }))}
                  className={`w-full ${SEL_CLS}`}
                >
                  <option value="">Select term</option>
                  {terms.map(t => <option key={t} value={t}>{t} Term</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Total Questions</label>
                <input
                  type="number" min="1" max="200"
                  value={manualResultsMeta.totalQuestions}
                  onChange={e => setManualResultsMeta(p => ({ ...p, totalQuestions: e.target.value }))}
                  className={`w-full ${SEL_CLS}`}
                  placeholder="e.g. 40"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => loadManualStudents(manualResultsMeta)}
                  disabled={!manualResultsMeta.class || manualResultsLoading}
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  {manualResultsLoading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Search size={14} />}
                  Load Students
                </button>
              </div>
            </div>
          </div>

          {/* Autosave indicator */}
          {manualResultsStudents.length > 0 && (
            <div className="flex items-center justify-between px-1">
              <p className="text-xs text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-green-500" />
                Progress auto-saved — {manualResultsStudents.filter(s => s.score !== '').length} of {manualResultsStudents.length} scored
              </p>
              <button
                onClick={() => {
                  try { localStorage.removeItem('cbt_manual_results_draft'); } catch {}
                  setManualResultsStudents(prev => prev.map(s => ({ ...s, score: '' })));
                  toast.success('Scores cleared');
                }}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Clear all scores
              </button>
            </div>
          )}

          {/* Student score table */}
          {manualResultsStudents.length > 0 && (
            <div className="bg-white rounded-2xl card shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase w-10">#</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase">Student</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase w-28">Student ID</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase w-36">
                        Score {manualResultsMeta.totalQuestions ? `(out of ${manualResultsMeta.totalQuestions})` : ''}
                      </th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase w-24">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {manualResultsStudents.map((s, i) => {
                      const total = Number(manualResultsMeta.totalQuestions) || 0;
                      const score = Number(s.score);
                      const pct = s.score !== '' && total > 0 ? ((score / total) * 100).toFixed(1) : s.score !== '' ? s.score : '';
                      const pctNum = Number(pct);
                      const pctColor = pct === '' ? '' : pctNum >= 70 ? 'text-green-600' : pctNum >= 50 ? 'text-amber-600' : 'text-red-500';
                      return (
                        <tr key={s.studentUniqueId} className="hover:bg-gray-50">
                          <td className="p-3 text-gray-400 text-xs">{i + 1}</td>
                          <td className="p-3">
                            <p className="font-medium text-gray-900">{s.firstname} {s.lastname}</p>
                          </td>
                          <td className="p-3 text-gray-500 font-mono text-xs">{s.studentUniqueId}</td>
                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              max={manualResultsMeta.totalQuestions || undefined}
                              value={s.score}
                              onChange={e => {
                                const val = e.target.value;
                                setManualResultsStudents(prev =>
                                  prev.map((st, idx) => idx === i ? { ...st, score: val } : st)
                                );
                              }}
                              placeholder="—"
                              className="w-24 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className={`p-3 font-semibold text-sm ${pctColor}`}>
                            {pct !== '' ? `${pct}%` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Save footer */}
              <div className="p-4 border-t border-gray-100 flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500">
                  {manualResultsStudents.filter(s => s.score !== '').length} score{manualResultsStudents.filter(s => s.score !== '').length !== 1 ? 's' : ''} entered
                  {' '}· {manualResultsStudents.filter(s => s.score === '').length} blank (will be skipped)
                </p>
                <button
                  onClick={handleManualResultsSave}
                  disabled={manualResultsSaving || manualResultsStudents.filter(s => s.score !== '').length === 0}
                  className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {manualResultsSaving
                    ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
                    : <><CheckCircle2 size={15} /> Save Results</>
                  }
                </button>
              </div>
            </div>
          )}

          {!manualResultsStudents.length && !manualResultsLoading && manualResultsMeta.class && (
            <div className="bg-white rounded-2xl card shadow-sm p-8">
              <EmptyState icon={UserCircle2} message="No students found for the selected class." card={false} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
